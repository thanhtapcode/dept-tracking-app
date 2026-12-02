create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  locale text not null default 'en' check (locale in ('en','vi')),
  currency text not null default 'VND',
  hide_balances boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.friends (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  linked_user_id uuid references public.profiles(id),
  created_at timestamptz not null default now()
);
create index on public.friends (owner_id);

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  friend_id uuid not null references public.friends(id) on delete cascade,
  type text not null check (type in ('lent','borrowed','repayment_received','repayment_sent')),
  amount bigint not null check (amount > 0),
  note text,
  occurred_on date not null default current_date,
  status text check (status in ('pending','confirmed','disputed')),
  idempotency_key text,
  created_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (owner_id, idempotency_key)
);
create index on public.transactions (owner_id, friend_id, occurred_on desc);

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', ''));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.friends enable row level security;
alter table public.transactions enable row level security;

revoke all on public.profiles, public.friends, public.transactions from anon;
grant select, insert, update, delete on public.profiles, public.friends, public.transactions to authenticated;

create policy "own profile" on public.profiles for all
  using (id = auth.uid()) with check (id = auth.uid());
create policy "own friends" on public.friends for all
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "own transactions" on public.transactions for all
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid() and exists (
    select 1 from public.friends f where f.id = friend_id and f.owner_id = auth.uid()));

create view public.friend_balances with (security_invoker = true) as
select f.id as friend_id, f.owner_id,
  coalesce(sum(case when t.type in ('lent','repayment_sent') then t.amount else -t.amount end), 0)::bigint as balance
from public.friends f
left join public.transactions t on t.friend_id = f.id and t.deleted_at is null
group by f.id, f.owner_id;
-- balance > 0 means the friend owes you; balance < 0 means you owe the friend.

revoke all on public.friend_balances from anon;
grant select on public.friend_balances to authenticated;

-- Records a repayment atomically. Direction, ownership and limits are decided here, never by the client.
create function public.record_repayment(
  p_friend_id uuid,
  p_amount bigint,
  p_note text,
  p_occurred_on date,
  p_idempotency_key text
) returns uuid
language plpgsql security invoker set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_balance bigint;
  v_id uuid;
  v_type text;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;
  if p_amount is null or p_amount <= 0 then
    raise exception 'invalid_amount' using errcode = '22023';
  end if;

  perform 1 from public.friends where id = p_friend_id and owner_id = v_uid for update;
  if not found then
    raise exception 'friend_not_found' using errcode = 'P0002';
  end if;

  if p_idempotency_key is not null then
    select id into v_id from public.transactions
      where owner_id = v_uid and idempotency_key = p_idempotency_key;
    if found then
      return v_id;
    end if;
  end if;

  select coalesce(sum(case when type in ('lent','repayment_sent') then amount else -amount end), 0)
    into v_balance
    from public.transactions
    where owner_id = v_uid and friend_id = p_friend_id and deleted_at is null;

  if v_balance = 0 then
    raise exception 'nothing_owed' using errcode = '22023';
  end if;
  if p_amount > abs(v_balance) then
    raise exception 'exceeds_balance' using errcode = '22023';
  end if;

  v_type := case when v_balance > 0 then 'repayment_received' else 'repayment_sent' end;

  insert into public.transactions (owner_id, friend_id, type, amount, note, occurred_on, idempotency_key)
  values (v_uid, p_friend_id, v_type, p_amount, nullif(btrim(p_note), ''), coalesce(p_occurred_on, current_date), p_idempotency_key)
  returning id into v_id;

  return v_id;
end $$;

revoke all on function public.record_repayment(uuid, bigint, text, date, text) from public, anon;
grant execute on function public.record_repayment(uuid, bigint, text, date, text) to authenticated;
