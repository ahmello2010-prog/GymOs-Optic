-- Flexible per-staff permissions, custom job titles, sensitive actions, and dynamic RLS.
-- Run after 001_core_schema.sql, 003_operational_data.sql, 004_existing_subscription_payments.sql,
-- 008_single_gym_enhancements.sql, and 010_reception_delete_and_notifications.sql.

-- 1. Extend public.gym_memberships with flexible custom job titles and per-employee JSONB permissions.
do $$
declare
    chk_name text;
begin
    for chk_name in
        select conname
        from pg_constraint
        where conrelid = 'public.gym_memberships'::regclass
          and contype = 'c'
          and pg_get_constraintdef(oid) ilike '%role%'
    loop
        execute format('alter table public.gym_memberships drop constraint %I', chk_name);
    end loop;
end;
$$;

alter table public.gym_memberships
    add column if not exists staff_name text,
    add column if not exists job_title text,
    add column if not exists permissions jsonb not null default '[]'::jsonb,
    add column if not exists sensitive_actions jsonb not null default '[]'::jsonb,
    add column if not exists permissions_configured boolean not null default false;

alter table public.gym_memberships
    drop constraint if exists gym_memberships_role_check;

alter table public.gym_memberships
    add constraint gym_memberships_role_check
    check (role in ('owner', 'manager', 'reception', 'accountant', 'trainer', 'staff', 'custom'));

-- Backfill existing unconfigured accounts once so legacy staff keep their expected access cleanly,
-- while any subsequent owner changes overwrite these arrays directly per employee.
update public.gym_memberships
set
    job_title = coalesce(nullif(trim(job_title), ''), case role
        when 'owner' then 'Owner'
        when 'manager' then 'Manager'
        when 'reception' then 'Receptionist'
        when 'accountant' then 'Accountant'
        when 'trainer' then 'Trainer'
        else 'Staff'
    end),
    permissions = case role
        when 'owner' then '["Everything"]'::jsonb
        when 'manager' then '["Members","Leads","Subscriptions","Payments","Check-in","Attendance","Renewals","Reports","Expenses","Withdrawals","Salaries","Staff & access"]'::jsonb
        when 'reception' then '["Members","Subscriptions","Payments","Check-in","Renewals"]'::jsonb
        when 'accountant' then '["Payments","Reports","Expenses","Withdrawals","Salaries"]'::jsonb
        when 'trainer' then '["My classes","Members","Check-in"]'::jsonb
        else '[]'::jsonb
    end,
    sensitive_actions = case role
        when 'owner' then '["Delete a member","Give a discount","Refund a payment"]'::jsonb
        when 'manager' then '["Delete a member","Give a discount","Refund a payment"]'::jsonb
        when 'reception' then '["Delete a member"]'::jsonb
        else '[]'::jsonb
    end,
    permissions_configured = true
where permissions_configured = false;

-- 2. Dynamic permission & sensitive-action helpers used across all RLS policies and RPCs.
create or replace function public.has_gym_permission(target_gym_id uuid, required_perms text[])
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
    m_role text;
    m_perms jsonb;
    m_configured boolean;
    legacy_perms text[];
begin
    if auth.uid() is null then
        return false;
    end if;

    select gm.role, gm.permissions, gm.permissions_configured
      into m_role, m_perms, m_configured
      from public.gym_memberships gm
     where gm.gym_id = target_gym_id
       and gm.user_id = auth.uid()
       and gm.status = 'active'
     order by gm.created_at asc
     limit 1;

    if m_role is null then
        return false;
    end if;

    if m_role = 'owner' then
        return true;
    end if;

    if m_configured then
        if coalesce(m_perms, '[]'::jsonb) ? 'Everything' then
            return true;
        end if;
        return coalesce(m_perms, '[]'::jsonb) ?| required_perms;
    end if;

    legacy_perms := case m_role
        when 'manager' then array['Members','Leads','Subscriptions','Payments','Check-in','Attendance','Renewals','Reports','Expenses','Withdrawals','Salaries','Staff & access']::text[]
        when 'reception' then array['Members','Subscriptions','Payments','Check-in','Renewals']::text[]
        when 'accountant' then array['Payments','Reports','Expenses','Withdrawals','Salaries']::text[]
        when 'trainer' then array['My classes','Members','Check-in']::text[]
        else array[]::text[]
    end;

    return legacy_perms && required_perms;
end;
$$;

create or replace function public.has_gym_sensitive_action(target_gym_id uuid, required_action text)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
    m_role text;
    m_actions jsonb;
    m_configured boolean;
begin
    if auth.uid() is null then
        return false;
    end if;

    select gm.role, gm.sensitive_actions, gm.permissions_configured
      into m_role, m_actions, m_configured
      from public.gym_memberships gm
     where gm.gym_id = target_gym_id
       and gm.user_id = auth.uid()
       and gm.status = 'active'
     order by gm.created_at asc
     limit 1;

    if m_role is null then
        return false;
    end if;

    if m_role = 'owner' then
        return true;
    end if;

    if m_configured then
        return coalesce(m_actions, '[]'::jsonb) ? required_action;
    end if;

    if m_role = 'manager' then
        return true;
    end if;
    if m_role = 'reception' and required_action = 'Delete a member' then
        return true;
    end if;

    return false;
end;
$$;

revoke all on function public.has_gym_permission(uuid, text[]) from public, anon;
grant execute on function public.has_gym_permission(uuid, text[]) to authenticated;
revoke all on function public.has_gym_sensitive_action(uuid, text) from public, anon;
grant execute on function public.has_gym_sensitive_action(uuid, text) to authenticated;

-- 3. Update RLS policies to enforce the owner's custom per-staff permissions rather than rigid role names.
drop policy if exists "gym owner can update gym details" on public.gyms;
create policy "gym owner can update gym details"
on public.gyms for update to authenticated
using (public.has_gym_permission(id, array['Settings']::text[]))
with check (public.has_gym_permission(id, array['Settings']::text[]));

drop policy if exists "owners and managers can add branches" on public.branches;
create policy "owners and managers can add branches"
on public.branches for insert to authenticated
with check (public.has_gym_permission(gym_id, array['Settings','Staff & access']::text[]));

drop policy if exists "owners and managers can update branches" on public.branches;
create policy "owners and managers can update branches"
on public.branches for update to authenticated
using (public.has_gym_permission(gym_id, array['Settings','Staff & access']::text[]))
with check (public.has_gym_permission(gym_id, array['Settings','Staff & access']::text[]));

drop policy if exists "users and managers can read memberships" on public.gym_memberships;
create policy "users and managers can read memberships"
on public.gym_memberships for select to authenticated
using (
    user_id = (select auth.uid())
    or public.has_gym_role(gym_id, array['owner','manager']::text[])
    or public.has_gym_permission(gym_id, array['Staff & access','Salaries']::text[])
);

drop policy if exists "owner can add staff and creator can add first owner" on public.gym_memberships;
create policy "owner can add staff and creator can add first owner"
on public.gym_memberships for insert to authenticated
with check (
    (
        user_id = (select auth.uid())
        and role = 'owner'
        and exists (
            select 1 from public.gyms g
            where g.id = gym_id and g.created_by = (select auth.uid())
        )
    )
    or (
        role <> 'owner'
        and (
            public.has_gym_role(gym_id, array['owner']::text[])
            or public.has_gym_permission(gym_id, array['Staff & access']::text[])
        )
    )
);

drop policy if exists "owners and managers can update non-owner memberships" on public.gym_memberships;
create policy "owners and managers can update non-owner memberships"
on public.gym_memberships for update to authenticated
using (
    role <> 'owner'
    and (
        public.has_gym_role(gym_id, array['owner']::text[])
        or public.has_gym_permission(gym_id, array['Staff & access']::text[])
    )
)
with check (
    role <> 'owner'
    and (
        public.has_gym_role(gym_id, array['owner']::text[])
        or public.has_gym_permission(gym_id, array['Staff & access']::text[])
    )
);

drop policy if exists "owners and managers can remove non-owner memberships" on public.gym_memberships;
create policy "owners and managers can remove non-owner memberships"
on public.gym_memberships for delete to authenticated
using (
    role <> 'owner'
    and (
        public.has_gym_role(gym_id, array['owner']::text[])
        or public.has_gym_permission(gym_id, array['Staff & access']::text[])
    )
);

drop policy if exists "owners managers and reception can add members" on public.members;
create policy "owners managers and reception can add members"
on public.members for insert to authenticated
with check (
    public.has_gym_permission(gym_id, array['Members','Leads']::text[])
    and public.can_access_gym_branch(gym_id, branch_id)
);

drop policy if exists "owners managers and reception can update members" on public.members;
create policy "owners managers and reception can update members"
on public.members for update to authenticated
using (
    public.has_gym_permission(gym_id, array['Members','Leads','Subscriptions','Renewals','Check-in']::text[])
    and public.can_access_gym_branch(gym_id, branch_id)
)
with check (
    public.has_gym_permission(gym_id, array['Members','Leads','Subscriptions','Renewals','Check-in']::text[])
    and public.can_access_gym_branch(gym_id, branch_id)
);

drop policy if exists "owners and managers can delete members" on public.members;
drop policy if exists "owners managers and reception can delete members" on public.members;
create policy "owners managers and reception can delete members"
on public.members for delete to authenticated
using (
    public.has_gym_permission(gym_id, array['Members']::text[])
    and public.has_gym_sensitive_action(gym_id, 'Delete a member')
    and public.can_access_gym_branch(gym_id, branch_id)
);

drop policy if exists "managers manage plans" on public.gym_plans;
create policy "managers manage plans"
on public.gym_plans for all to authenticated
using (public.has_gym_permission(gym_id, array['Subscriptions','Settings']::text[]))
with check (public.has_gym_permission(gym_id, array['Subscriptions','Settings']::text[]));

drop policy if exists "gym staff read subscriptions" on public.member_subscriptions;
create policy "gym staff read subscriptions"
on public.member_subscriptions for select to authenticated
using (
    public.has_gym_permission(gym_id, array['Members','Subscriptions','Payments','Check-in','Attendance','Renewals','Reports','My classes','Classes & trainers']::text[])
    and public.can_access_gym_branch(gym_id, branch_id)
);

drop policy if exists "authorized staff manage subscriptions" on public.member_subscriptions;
create policy "authorized staff manage subscriptions"
on public.member_subscriptions for all to authenticated
using (
    public.has_gym_permission(gym_id, array['Subscriptions','Renewals','Payments','Members']::text[])
    and public.can_access_gym_branch(gym_id, branch_id)
)
with check (
    public.has_gym_permission(gym_id, array['Subscriptions','Renewals','Payments','Members']::text[])
    and public.can_access_gym_branch(gym_id, branch_id)
);

drop policy if exists "gym staff read payments" on public.gym_payments;
create policy "gym staff read payments"
on public.gym_payments for select to authenticated
using (
    public.has_gym_permission(gym_id, array['Payments','Subscriptions','Renewals','Reports','Members']::text[])
    and public.can_access_gym_branch(gym_id, branch_id)
);

drop policy if exists "authorized staff manage payments" on public.gym_payments;
create policy "authorized staff manage payments"
on public.gym_payments for all to authenticated
using (
    public.has_gym_permission(gym_id, array['Payments','Subscriptions','Renewals']::text[])
    and public.can_access_gym_branch(gym_id, branch_id)
)
with check (
    public.has_gym_permission(gym_id, array['Payments','Subscriptions','Renewals']::text[])
    and public.can_access_gym_branch(gym_id, branch_id)
);

drop policy if exists "gym staff read attendance" on public.gym_attendance;
create policy "gym staff read attendance"
on public.gym_attendance for select to authenticated
using (
    public.has_gym_permission(gym_id, array['Check-in','Attendance','Members','My classes','Classes & trainers','Reports']::text[])
    and public.can_access_gym_branch(gym_id, branch_id)
);

drop policy if exists "authorized staff manage attendance" on public.gym_attendance;
create policy "authorized staff manage attendance"
on public.gym_attendance for all to authenticated
using (
    public.has_gym_permission(gym_id, array['Check-in','Attendance','My classes','Classes & trainers']::text[])
    and public.can_access_gym_branch(gym_id, branch_id)
)
with check (
    public.has_gym_permission(gym_id, array['Check-in','Attendance','My classes','Classes & trainers']::text[])
    and public.can_access_gym_branch(gym_id, branch_id)
);

drop policy if exists "gym staff read expenses" on public.gym_expenses;
create policy "gym staff read expenses"
on public.gym_expenses for select to authenticated
using (
    public.has_gym_permission(gym_id, array['Expenses','Salaries','Reports']::text[])
    and public.can_access_gym_branch(gym_id, branch_id)
);

drop policy if exists "managers manage expenses" on public.gym_expenses;
create policy "managers manage expenses"
on public.gym_expenses for all to authenticated
using (
    public.has_gym_permission(gym_id, array['Expenses','Salaries']::text[])
    and public.can_access_gym_branch(gym_id, branch_id)
)
with check (
    public.has_gym_permission(gym_id, array['Expenses','Salaries']::text[])
    and public.can_access_gym_branch(gym_id, branch_id)
);

drop policy if exists "gym staff read leads" on public.gym_leads;
create policy "gym staff read leads"
on public.gym_leads for select to authenticated
using (
    public.has_gym_permission(gym_id, array['Leads','Members','Reports','Staff & access']::text[])
    and public.can_access_gym_branch(gym_id, branch_id)
);

drop policy if exists "authorized staff manage leads" on public.gym_leads;
create policy "authorized staff manage leads"
on public.gym_leads for all to authenticated
using (
    public.has_gym_permission(gym_id, array['Leads','Members','Staff & access']::text[])
    and public.can_access_gym_branch(gym_id, branch_id)
)
with check (
    public.has_gym_permission(gym_id, array['Leads','Members','Staff & access']::text[])
    and public.can_access_gym_branch(gym_id, branch_id)
);

drop policy if exists "finance staff read withdrawals" on public.gym_withdrawals;
create policy "finance staff read withdrawals"
on public.gym_withdrawals for select to authenticated
using (
    public.can_access_gym_branch(gym_id, branch_id)
    and public.has_gym_permission(gym_id, array['Withdrawals','Reports']::text[])
);

drop policy if exists "finance staff manage withdrawals" on public.gym_withdrawals;
create policy "finance staff manage withdrawals"
on public.gym_withdrawals for all to authenticated
using (
    public.can_access_gym_branch(gym_id, branch_id)
    and public.has_gym_permission(gym_id, array['Withdrawals']::text[])
)
with check (
    public.can_access_gym_branch(gym_id, branch_id)
    and public.has_gym_permission(gym_id, array['Withdrawals']::text[])
);

do $$
begin
    if to_regclass('public.gym_notifications') is not null then
        drop policy if exists "owners and managers read notifications" on public.gym_notifications;
        create policy "owners and managers read notifications"
        on public.gym_notifications for select to authenticated
        using (
            public.has_gym_role(gym_id, array['owner','manager']::text[])
            or public.has_gym_permission(gym_id, array['Staff & access']::text[])
        );

        drop policy if exists "owners and managers update notifications" on public.gym_notifications;
        create policy "owners and managers update notifications"
        on public.gym_notifications for update to authenticated
        using (
            public.has_gym_role(gym_id, array['owner','manager']::text[])
            or public.has_gym_permission(gym_id, array['Staff & access']::text[])
        )
        with check (
            public.has_gym_role(gym_id, array['owner','manager']::text[])
            or public.has_gym_permission(gym_id, array['Staff & access']::text[])
        );

        drop policy if exists "owners and managers delete notifications" on public.gym_notifications;
        create policy "owners and managers delete notifications"
        on public.gym_notifications for delete to authenticated
        using (
            public.has_gym_role(gym_id, array['owner','manager']::text[])
            or public.has_gym_permission(gym_id, array['Staff & access']::text[])
        );
    end if;
end;
$$;

-- 4. Update staff profile & transaction RPCs to respect dynamic permissions.
create or replace function public.get_gym_staff_profiles(p_gym_id uuid)
returns table (
    membership_id uuid,
    email text,
    full_name text
)
language sql
stable
security definer
set search_path = ''
as $$
    select
        gm.id as membership_id,
        u.email::text,
        coalesce(nullif(trim(gm.staff_name), ''), nullif(trim(u.raw_user_meta_data->>'full_name'), ''), u.email::text) as full_name
    from public.gym_memberships gm
    join auth.users u on u.id = gm.user_id
    where gm.gym_id = p_gym_id
      and (
          public.has_gym_role(p_gym_id, array['owner', 'manager']::text[])
          or public.has_gym_permission(p_gym_id, array['Staff & access', 'Salaries']::text[])
      );
$$;

revoke all on function public.get_gym_staff_profiles(uuid) from public, anon;
grant execute on function public.get_gym_staff_profiles(uuid) to authenticated;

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
    if target_gym_id is null
       or not public.has_gym_permission(target_gym_id, array['Subscriptions','Payments','Renewals']::text[])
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

create or replace function public.record_existing_subscription_payment(
    p_subscription_id uuid,
    p_amount numeric,
    p_method text default 'cash',
    p_note text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
    target_gym_id uuid;
    target_branch_id uuid;
    target_member_id uuid;
    current_due numeric;
    new_due numeric;
    payment_method text;
    payment_id uuid;
begin
    if auth.uid() is null then
        raise exception 'Sign in is required to record a payment';
    end if;

    select s.gym_id, s.branch_id, s.member_id, s.balance_due
      into target_gym_id, target_branch_id, target_member_id, current_due
      from public.member_subscriptions s
     where s.id = p_subscription_id
       and s.status <> 'cancelled'
     for update;

    if target_gym_id is null
       or not public.has_gym_permission(target_gym_id, array['Payments','Subscriptions','Renewals']::text[])
       or not public.can_access_gym_branch(target_gym_id, target_branch_id) then
        raise exception 'Subscription is not available in your gym or branch';
    end if;
    if current_due <= 0 then
        raise exception 'This subscription has no outstanding balance';
    end if;
    if p_amount is null or p_amount <= 0 or p_amount > current_due then
        raise exception 'Payment must be greater than zero and no more than the outstanding balance';
    end if;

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
    new_due := current_due - p_amount;

    update public.member_subscriptions
       set amount_paid = amount_paid + p_amount,
           balance_due = new_due
     where id = p_subscription_id;

    insert into public.gym_payments(gym_id, branch_id, member_id, subscription_id, amount, method, status, note)
    values (target_gym_id, target_branch_id, target_member_id, p_subscription_id, p_amount, payment_method,
            case when new_due = 0 then 'paid' else 'partial' end,
            left(trim(coalesce(p_note, '')), 1000))
    returning id into payment_id;

    return jsonb_build_object(
        'subscription_id', p_subscription_id,
        'payment_id', payment_id,
        'amount_paid', p_amount,
        'balance_due', new_due
    );
end;
$$;

revoke all on function public.record_existing_subscription_payment(uuid, numeric, text, text) from public, anon;
grant execute on function public.record_existing_subscription_payment(uuid, numeric, text, text) to authenticated;
