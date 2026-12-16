-- Real operational records for each gym workspace.
-- Run after 001_core_schema.sql and 002_owner_workspace_onboarding.sql.

-- Composite foreign keys need a matching unique key on the referenced table.
do $$
begin
    if not exists (
        select 1 from pg_constraint
        where conrelid = 'public.members'::regclass
          and conname = 'members_id_gym_id_unique'
    ) then
        alter table public.members
            add constraint members_id_gym_id_unique unique (id, gym_id);
    end if;
end;
$$;

create table if not exists public.gym_plans (
    id uuid primary key default gen_random_uuid(),
    gym_id uuid not null references public.gyms(id) on delete cascade,
    name text not null check (length(trim(name)) between 1 and 120),
    duration_days integer not null check (duration_days > 0),
    price numeric(12,2) not null default 0 check (price >= 0),
    freeze_days integer not null default 0 check (freeze_days >= 0),
    note text not null default '',
    is_active boolean not null default true,
    created_at timestamptz not null default now(),
    unique(id, gym_id),
    unique(gym_id, name)
);

create table if not exists public.member_subscriptions (
    id uuid primary key default gen_random_uuid(),
    gym_id uuid not null references public.gyms(id) on delete cascade,
    branch_id uuid not null,
    member_id uuid not null,
    plan_id uuid not null,
    starts_on date not null,
    ends_on date not null,
    status text not null default 'active' check (status in ('active','expired','frozen','cancelled')),
    price numeric(12,2) not null check (price >= 0),
    amount_paid numeric(12,2) not null default 0 check (amount_paid >= 0),
    balance_due numeric(12,2) not null default 0 check (balance_due >= 0),
    created_at timestamptz not null default now(),
    unique(id, gym_id),
    foreign key(branch_id,gym_id) references public.branches(id,gym_id) on delete restrict,
    foreign key(member_id,gym_id) references public.members(id,gym_id) on delete cascade,
    foreign key(plan_id,gym_id) references public.gym_plans(id,gym_id) on delete restrict
);

create table if not exists public.gym_payments (
    id uuid primary key default gen_random_uuid(),
    gym_id uuid not null references public.gyms(id) on delete cascade,
    branch_id uuid not null,
    member_id uuid,
    subscription_id uuid,
    amount numeric(12,2) not null check (amount > 0),
    method text not null default 'cash' check (method in ('cash','card','bank_transfer','wallet','other')),
    status text not null default 'paid' check (status in ('paid','partial','pending','refunded','cancelled')),
    note text not null default '',
    paid_at timestamptz not null default now(),
    created_at timestamptz not null default now(),
    foreign key(branch_id,gym_id) references public.branches(id,gym_id) on delete restrict,
    foreign key(member_id,gym_id) references public.members(id,gym_id) on delete restrict,
    foreign key(subscription_id,gym_id) references public.member_subscriptions(id,gym_id) on delete restrict
);

create table if not exists public.gym_attendance (
    id uuid primary key default gen_random_uuid(),
    gym_id uuid not null references public.gyms(id) on delete cascade,
    branch_id uuid not null,
    member_id uuid not null,
    checked_in_at timestamptz not null default now(),
    method text not null default 'manual' check (method in ('manual','qr')),
    is_exception boolean not null default false,
    exception_reason text not null default '',
    exception_note text not null default '',
    created_at timestamptz not null default now(),
    foreign key(branch_id,gym_id) references public.branches(id,gym_id) on delete restrict,
    foreign key(member_id,gym_id) references public.members(id,gym_id) on delete cascade
);

create table if not exists public.gym_expenses (
    id uuid primary key default gen_random_uuid(),
    gym_id uuid not null references public.gyms(id) on delete cascade,
    branch_id uuid not null,
    category text not null,
    description text not null default '',
    paid_by text not null default '',
    staff_name text not null default '',
    staff_role text not null default '',
    period_label text not null default '',
    amount numeric(12,2) not null check (amount > 0),
    spent_on date not null default current_date,
    method text not null default 'cash' check (method in ('cash','card','bank_transfer','wallet','other')),
    created_at timestamptz not null default now(),
    foreign key(branch_id,gym_id) references public.branches(id,gym_id) on delete restrict
);

create table if not exists public.gym_leads (
    id uuid primary key default gen_random_uuid(),
    gym_id uuid not null references public.gyms(id) on delete cascade,
    branch_id uuid not null,
    full_name text not null check (length(trim(full_name)) between 2 and 160),
    phone text not null,
    source text not null default '',
    status text not null default 'new' check (status in ('new','contacted','converted','closed')),
    notes text not null default '',
    created_at timestamptz not null default now(),
    foreign key(branch_id,gym_id) references public.branches(id,gym_id) on delete restrict
);

create table if not exists public.gym_withdrawals (
    id uuid primary key default gen_random_uuid(),
    gym_id uuid not null references public.gyms(id) on delete cascade,
    branch_id uuid not null,
    withdrawn_by text not null,
    reason text not null default '',
    approved_by text not null default '',
    amount numeric(12,2) not null check (amount > 0),
    withdrawn_on date not null default current_date,
    created_at timestamptz not null default now(),
    foreign key(branch_id,gym_id) references public.branches(id,gym_id) on delete restrict
);

create index if not exists gym_plans_gym_idx on public.gym_plans(gym_id);
create index if not exists subscriptions_gym_member_idx on public.member_subscriptions(gym_id, member_id, ends_on desc);
create index if not exists payments_gym_date_idx on public.gym_payments(gym_id, paid_at desc);
create index if not exists attendance_gym_date_idx on public.gym_attendance(gym_id, checked_in_at desc);
create index if not exists expenses_gym_date_idx on public.gym_expenses(gym_id, spent_on desc);
create index if not exists leads_gym_date_idx on public.gym_leads(gym_id, created_at desc);
create index if not exists withdrawals_gym_date_idx on public.gym_withdrawals(gym_id, withdrawn_on desc);

alter table public.gym_plans enable row level security;
alter table public.member_subscriptions enable row level security;
alter table public.gym_payments enable row level security;
alter table public.gym_attendance enable row level security;
alter table public.gym_expenses enable row level security;
alter table public.gym_leads enable row level security;
alter table public.gym_withdrawals enable row level security;

grant select, insert, update, delete on public.gym_plans, public.member_subscriptions,
    public.gym_payments, public.gym_attendance, public.gym_expenses, public.gym_leads, public.gym_withdrawals to authenticated;

drop policy if exists "gym members read plans" on public.gym_plans;
create policy "gym members read plans" on public.gym_plans for select to authenticated
using (public.is_gym_member(gym_id));
drop policy if exists "managers manage plans" on public.gym_plans;
create policy "managers manage plans" on public.gym_plans for all to authenticated
using (public.has_gym_role(gym_id, array['owner','manager']::text[]))
with check (public.has_gym_role(gym_id, array['owner','manager']::text[]));

drop policy if exists "gym staff read subscriptions" on public.member_subscriptions;
create policy "gym staff read subscriptions" on public.member_subscriptions for select to authenticated
using (public.has_gym_role(gym_id, array['owner','manager','reception','accountant']::text[]) and public.can_access_gym_branch(gym_id, branch_id));
drop policy if exists "authorized staff manage subscriptions" on public.member_subscriptions;
create policy "authorized staff manage subscriptions" on public.member_subscriptions for all to authenticated
using (public.has_gym_role(gym_id, array['owner','manager','reception']::text[]) and public.can_access_gym_branch(gym_id, branch_id))
with check (public.has_gym_role(gym_id, array['owner','manager','reception']::text[]) and public.can_access_gym_branch(gym_id, branch_id));

drop policy if exists "gym staff read payments" on public.gym_payments;
create policy "gym staff read payments" on public.gym_payments for select to authenticated
using (public.has_gym_role(gym_id, array['owner','manager','reception','accountant']::text[]) and public.can_access_gym_branch(gym_id, branch_id));
drop policy if exists "authorized staff manage payments" on public.gym_payments;
create policy "authorized staff manage payments" on public.gym_payments for all to authenticated
using (public.has_gym_role(gym_id, array['owner','manager','reception','accountant']::text[]) and public.can_access_gym_branch(gym_id, branch_id))
with check (public.has_gym_role(gym_id, array['owner','manager','reception','accountant']::text[]) and public.can_access_gym_branch(gym_id, branch_id));

drop policy if exists "gym staff read attendance" on public.gym_attendance;
create policy "gym staff read attendance" on public.gym_attendance for select to authenticated
using (public.has_gym_role(gym_id, array['owner','manager','reception','trainer']::text[]) and public.can_access_gym_branch(gym_id, branch_id));
drop policy if exists "authorized staff manage attendance" on public.gym_attendance;
create policy "authorized staff manage attendance" on public.gym_attendance for all to authenticated
using (public.has_gym_role(gym_id, array['owner','manager','reception','trainer']::text[]) and public.can_access_gym_branch(gym_id, branch_id))
with check (public.has_gym_role(gym_id, array['owner','manager','reception','trainer']::text[]) and public.can_access_gym_branch(gym_id, branch_id));

drop policy if exists "gym staff read expenses" on public.gym_expenses;
create policy "gym staff read expenses" on public.gym_expenses for select to authenticated
using (public.has_gym_role(gym_id, array['owner','manager','accountant']::text[]) and public.can_access_gym_branch(gym_id, branch_id));
drop policy if exists "managers manage expenses" on public.gym_expenses;
create policy "managers manage expenses" on public.gym_expenses for all to authenticated
using (public.has_gym_role(gym_id, array['owner','manager','accountant']::text[]) and public.can_access_gym_branch(gym_id, branch_id))
with check (public.has_gym_role(gym_id, array['owner','manager','accountant']::text[]) and public.can_access_gym_branch(gym_id, branch_id));

drop policy if exists "gym staff read leads" on public.gym_leads;
create policy "gym staff read leads" on public.gym_leads for select to authenticated
using (public.has_gym_role(gym_id, array['owner','manager','reception']::text[]) and public.can_access_gym_branch(gym_id, branch_id));
drop policy if exists "authorized staff manage leads" on public.gym_leads;
create policy "authorized staff manage leads" on public.gym_leads for all to authenticated
using (public.has_gym_role(gym_id, array['owner','manager','reception']::text[]) and public.can_access_gym_branch(gym_id, branch_id))
with check (public.has_gym_role(gym_id, array['owner','manager','reception']::text[]) and public.can_access_gym_branch(gym_id, branch_id));

drop policy if exists "finance staff read withdrawals" on public.gym_withdrawals;
create policy "finance staff read withdrawals" on public.gym_withdrawals for select to authenticated
using (public.can_access_gym_branch(gym_id, branch_id) and public.has_gym_role(gym_id, array['owner','manager','accountant']::text[]));
drop policy if exists "finance staff manage withdrawals" on public.gym_withdrawals;
create policy "finance staff manage withdrawals" on public.gym_withdrawals for all to authenticated
using (public.can_access_gym_branch(gym_id, branch_id) and public.has_gym_role(gym_id, array['owner','manager','accountant']::text[]))
with check (public.can_access_gym_branch(gym_id, branch_id) and public.has_gym_role(gym_id, array['owner','manager','accountant']::text[]));

-- Create a subscription and its payment as one database transaction.
create or replace function public.record_gym_subscription_sale(
    p_member_id uuid,
    p_plan_id uuid,
    p_amount numeric,
    p_method text default 'cash'
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
    target_gym_id uuid;
    target_branch_id uuid;
    plan_duration integer;
    plan_price numeric;
    subscription_id uuid;
    payment_id uuid;
    current_due numeric;
    payment_method text;
begin
    select m.gym_id, m.branch_id into target_gym_id, target_branch_id
    from public.members m where m.id = p_member_id;
    if target_gym_id is null or not public.has_gym_role(target_gym_id, array['owner','manager','reception']::text[])
       or not public.can_access_gym_branch(target_gym_id, target_branch_id) then
        raise exception 'Member is not available in your gym or branch';
    end if;

    select p.duration_days, p.price into plan_duration, plan_price
    from public.gym_plans p where p.id = p_plan_id and p.gym_id = target_gym_id and p.is_active;
    if plan_duration is null then raise exception 'Active plan was not found for this gym'; end if;
    if p_amount is null or p_amount <= 0 or p_amount > plan_price then raise exception 'Payment amount is invalid'; end if;

    payment_method := case lower(trim(coalesce(p_method, 'cash')))
        when 'bank transfer' then 'bank_transfer'
        when 'transfer' then 'bank_transfer'
        when 'vodafone cash' then 'wallet'
        when 'cash' then 'cash'
        when 'card' then 'card'
        when 'bank_transfer' then 'bank_transfer'
        when 'wallet' then 'wallet'
        else 'other'
    end;

    select s.id, s.balance_due into subscription_id, current_due
    from public.member_subscriptions s
    where s.gym_id = target_gym_id and s.member_id = p_member_id and s.plan_id = p_plan_id
      and s.status = 'active' and s.balance_due > 0
    order by s.created_at desc limit 1 for update;

    if subscription_id is not null then
        if p_amount > current_due then raise exception 'Payment exceeds the outstanding balance'; end if;
        update public.member_subscriptions
        set amount_paid = amount_paid + p_amount, balance_due = balance_due - p_amount
        where id = subscription_id;
    else
        if p_amount > plan_price then raise exception 'Payment amount is invalid'; end if;
        insert into public.member_subscriptions(gym_id, branch_id, member_id, plan_id, starts_on, ends_on, status, price, amount_paid, balance_due)
        values (target_gym_id, target_branch_id, p_member_id, p_plan_id, current_date, current_date + plan_duration - 1, 'active', plan_price, p_amount, plan_price - p_amount)
        returning id into subscription_id;
    end if;

    insert into public.gym_payments(gym_id, branch_id, member_id, subscription_id, amount, method, status)
    values (target_gym_id, target_branch_id, p_member_id, subscription_id, p_amount, payment_method, case when current_due is not null and p_amount < current_due or current_due is null and p_amount < plan_price then 'partial' else 'paid' end)
    returning id into payment_id;

    return jsonb_build_object('subscription_id', subscription_id, 'payment_id', payment_id);
end;
$$;

revoke all on function public.record_gym_subscription_sale(uuid, uuid, numeric, text) from public, anon;
grant execute on function public.record_gym_subscription_sale(uuid, uuid, numeric, text) to authenticated;
