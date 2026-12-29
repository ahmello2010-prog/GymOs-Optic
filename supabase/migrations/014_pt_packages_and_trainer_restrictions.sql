-- Standalone Personal Training (PT) packages, member PT balances, 2-hour active sessions,
-- automatic commission calculation, and strict Trainer security restrictions.
-- Run after 013_flexible_staff_permissions.sql.

-- 1. Helper to identify active Trainer memberships securely.
create or replace function public.is_gym_trainer(target_gym_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
    select exists (
        select 1
        from public.gym_memberships gm
        where gm.gym_id = target_gym_id
          and gm.user_id = auth.uid()
          and gm.status = 'active'
          and (
              gm.role = 'trainer'
              or lower(coalesce(gm.job_title, '')) in ('trainer', 'coach', 'مدرب', 'المدرب')
          )
    );
$$;

revoke all on function public.is_gym_trainer(uuid) from public, anon;
grant execute on function public.is_gym_trainer(uuid) to authenticated;

-- Helper returning the current user's active membership id in a gym.
create or replace function public.current_gym_membership_id(target_gym_id uuid)
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
    select gm.id
    from public.gym_memberships gm
    where gm.gym_id = target_gym_id
      and gm.user_id = auth.uid()
      and gm.status = 'active'
    order by gm.created_at asc
    limit 1;
$$;

revoke all on function public.current_gym_membership_id(uuid) from public, anon;
grant execute on function public.current_gym_membership_id(uuid) to authenticated;

-- 2. Harden existing core Gym RLS policies so Trainers can NEVER edit/delete members or core gym subscriptions/plans.
drop policy if exists "owners managers and reception can add members" on public.members;
create policy "owners managers and reception can add members"
on public.members for insert to authenticated
with check (
    not public.is_gym_trainer(gym_id)
    and public.has_gym_permission(gym_id, array['Members','Leads']::text[])
    and public.can_access_gym_branch(gym_id, branch_id)
);

drop policy if exists "owners managers and reception can update members" on public.members;
create policy "owners managers and reception can update members"
on public.members for update to authenticated
using (
    not public.is_gym_trainer(gym_id)
    and public.has_gym_permission(gym_id, array['Members','Leads','Subscriptions','Renewals','Check-in']::text[])
    and public.can_access_gym_branch(gym_id, branch_id)
)
with check (
    not public.is_gym_trainer(gym_id)
    and public.has_gym_permission(gym_id, array['Members','Leads','Subscriptions','Renewals','Check-in']::text[])
    and public.can_access_gym_branch(gym_id, branch_id)
);

drop policy if exists "owners managers and reception can delete members" on public.members;
create policy "owners managers and reception can delete members"
on public.members for delete to authenticated
using (
    not public.is_gym_trainer(gym_id)
    and public.has_gym_permission(gym_id, array['Members']::text[])
    and public.has_gym_sensitive_action(gym_id, 'Delete a member')
    and public.can_access_gym_branch(gym_id, branch_id)
);

drop policy if exists "managers manage plans" on public.gym_plans;
create policy "managers manage plans"
on public.gym_plans for all to authenticated
using (
    not public.is_gym_trainer(gym_id)
    and public.has_gym_permission(gym_id, array['Subscriptions','Settings']::text[])
)
with check (
    not public.is_gym_trainer(gym_id)
    and public.has_gym_permission(gym_id, array['Subscriptions','Settings']::text[])
);

drop policy if exists "authorized staff manage subscriptions" on public.member_subscriptions;
create policy "authorized staff manage subscriptions"
on public.member_subscriptions for all to authenticated
using (
    not public.is_gym_trainer(gym_id)
    and public.has_gym_permission(gym_id, array['Subscriptions','Renewals','Payments','Members']::text[])
    and public.can_access_gym_branch(gym_id, branch_id)
)
with check (
    not public.is_gym_trainer(gym_id)
    and public.has_gym_permission(gym_id, array['Subscriptions','Renewals','Payments','Members']::text[])
    and public.can_access_gym_branch(gym_id, branch_id)
);

drop policy if exists "authorized staff manage payments" on public.gym_payments;
create policy "authorized staff manage payments"
on public.gym_payments for all to authenticated
using (
    not public.is_gym_trainer(gym_id)
    and public.has_gym_permission(gym_id, array['Payments','Subscriptions','Renewals']::text[])
    and public.can_access_gym_branch(gym_id, branch_id)
)
with check (
    not public.is_gym_trainer(gym_id)
    and public.has_gym_permission(gym_id, array['Payments','Subscriptions','Renewals']::text[])
    and public.can_access_gym_branch(gym_id, branch_id)
);

-- 3. Standalone PT Packages table (managed by Owner/Manager, read-only for Trainers).
create table if not exists public.pt_packages (
    id uuid primary key default gen_random_uuid(),
    gym_id uuid not null references public.gyms(id) on delete cascade,
    name text not null,
    sessions_count integer not null check (sessions_count >= 1),
    price numeric(12,2) not null check (price >= 0),
    commission_type text not null default 'percent' check (commission_type in ('percent', 'fixed_session', 'fixed_package')),
    commission_value numeric(12,2) not null default 0 check (commission_value >= 0),
    note text not null default '',
    is_active boolean not null default true,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create index if not exists idx_pt_packages_gym on public.pt_packages(gym_id, is_active);

alter table public.pt_packages enable row level security;

drop policy if exists "gym staff read pt packages" on public.pt_packages;
create policy "gym staff read pt packages"
on public.pt_packages for select to authenticated
using (
    public.has_gym_permission(gym_id, array['Subscriptions','Settings','Members','My classes','Classes & trainers','Check-in','Reports']::text[])
);

drop policy if exists "owners and managers manage pt packages" on public.pt_packages;
create policy "owners and managers manage pt packages"
on public.pt_packages for all to authenticated
using (
    not public.is_gym_trainer(gym_id)
    and (
        public.has_gym_role(gym_id, array['owner','manager']::text[])
        or public.has_gym_permission(gym_id, array['Subscriptions','Settings']::text[])
    )
)
with check (
    not public.is_gym_trainer(gym_id)
    and (
        public.has_gym_role(gym_id, array['owner','manager']::text[])
        or public.has_gym_permission(gym_id, array['Subscriptions','Settings']::text[])
    )
);

-- 4. Member PT Packages (tracks per-member remaining sessions bound to a specific Trainer).
create table if not exists public.member_pt_packages (
    id uuid primary key default gen_random_uuid(),
    gym_id uuid not null references public.gyms(id) on delete cascade,
    branch_id uuid not null references public.branches(id) on delete cascade,
    member_id uuid not null references public.members(id) on delete cascade,
    pt_package_id uuid references public.pt_packages(id) on delete set null,
    trainer_membership_id uuid references public.gym_memberships(id) on delete set null,
    trainer_staff_code text not null default '',
    trainer_name text not null default '',
    plan_name text not null,
    sessions_total integer not null check (sessions_total >= 1),
    sessions_remaining integer not null check (sessions_remaining >= 0),
    price numeric(12,2) not null check (price >= 0),
    paid_amount numeric(12,2) not null default 0 check (paid_amount >= 0),
    commission_type text not null default 'percent' check (commission_type in ('percent', 'fixed_session', 'fixed_package')),
    commission_value numeric(12,2) not null default 0 check (commission_value >= 0),
    payment_method text not null default 'cash',
    status text not null default 'active' check (status in ('active', 'completed', 'cancelled')),
    created_by uuid default auth.uid(),
    created_at timestamptz not null default now()
);

create index if not exists idx_member_pt_packages_member on public.member_pt_packages(gym_id, member_id, status);
create index if not exists idx_member_pt_packages_trainer on public.member_pt_packages(gym_id, trainer_membership_id, status);

alter table public.member_pt_packages enable row level security;

drop policy if exists "gym staff read member pt packages" on public.member_pt_packages;
create policy "gym staff read member pt packages"
on public.member_pt_packages for select to authenticated
using (
    public.can_access_gym_branch(gym_id, branch_id)
    and (
        (public.is_gym_trainer(gym_id) and trainer_membership_id = public.current_gym_membership_id(gym_id))
        or (not public.is_gym_trainer(gym_id) and public.has_gym_permission(gym_id, array['Members','Subscriptions','Payments','Renewals','Reports','Classes & trainers']::text[]))
    )
);

drop policy if exists "staff sell member pt packages" on public.member_pt_packages;
create policy "staff sell member pt packages"
on public.member_pt_packages for insert to authenticated
with check (
    public.can_access_gym_branch(gym_id, branch_id)
    and (
        (public.is_gym_trainer(gym_id) and trainer_membership_id = public.current_gym_membership_id(gym_id))
        or (not public.is_gym_trainer(gym_id) and public.has_gym_permission(gym_id, array['Members','Subscriptions','Payments']::text[]))
    )
);

drop policy if exists "owners update member pt packages" on public.member_pt_packages;
create policy "owners update member pt packages"
on public.member_pt_packages for update to authenticated
using (
    not public.is_gym_trainer(gym_id)
    and public.can_access_gym_branch(gym_id, branch_id)
    and (
        public.has_gym_role(gym_id, array['owner','manager']::text[])
        or public.has_gym_permission(gym_id, array['Subscriptions','Members']::text[])
    )
);

-- 5. Active & Completed PT Sessions (2-hour live countdown, commission credited on completion/expiry).
create table if not exists public.pt_sessions (
    id uuid primary key default gen_random_uuid(),
    gym_id uuid not null references public.gyms(id) on delete cascade,
    branch_id uuid not null references public.branches(id) on delete cascade,
    member_id uuid not null references public.members(id) on delete cascade,
    member_pt_package_id uuid not null references public.member_pt_packages(id) on delete cascade,
    trainer_membership_id uuid references public.gym_memberships(id) on delete set null,
    trainer_staff_code text not null default '',
    trainer_name text not null default '',
    plan_name text not null default '',
    sessions_remaining_at_start integer not null default 0,
    commission_amount numeric(12,2) not null default 0 check (commission_amount >= 0),
    started_at timestamptz not null default now(),
    expires_at timestamptz not null default (now() + interval '2 hours'),
    completed_at timestamptz,
    completion_mode text not null default 'manual' check (completion_mode in ('manual', 'auto_timeout')),
    status text not null default 'active' check (status in ('active', 'completed')),
    created_at timestamptz not null default now()
);

create index if not exists idx_pt_sessions_active on public.pt_sessions(gym_id, trainer_membership_id, status);
create index if not exists idx_pt_sessions_member on public.pt_sessions(gym_id, member_id, status);

alter table public.pt_sessions enable row level security;

drop policy if exists "staff read pt sessions" on public.pt_sessions;
create policy "staff read pt sessions"
on public.pt_sessions for select to authenticated
using (
    public.can_access_gym_branch(gym_id, branch_id)
    and (
        (public.is_gym_trainer(gym_id) and trainer_membership_id = public.current_gym_membership_id(gym_id))
        or (not public.is_gym_trainer(gym_id) and public.has_gym_permission(gym_id, array['Members','Attendance','Check-in','Reports','Salaries','Classes & trainers']::text[]))
    )
);

drop policy if exists "staff start pt sessions" on public.pt_sessions;
create policy "staff start pt sessions"
on public.pt_sessions for insert to authenticated
with check (
    public.can_access_gym_branch(gym_id, branch_id)
    and (
        (public.is_gym_trainer(gym_id) and trainer_membership_id = public.current_gym_membership_id(gym_id))
        or (not public.is_gym_trainer(gym_id) and public.has_gym_permission(gym_id, array['Members','Check-in','Attendance']::text[]))
    )
);

-- 6. Atomic RPC to purchase a PT package for a member (Trainers can only buy for themselves).
create or replace function public.buy_member_pt_package(
    p_member_id uuid,
    p_pt_package_id uuid,
    p_trainer_membership_id uuid default null,
    p_amount numeric default null,
    p_method text default 'cash'
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_gym_id uuid;
    v_branch_id uuid;
    v_pkg public.pt_packages%rowtype;
    v_caller_membership_id uuid;
    v_is_trainer boolean;
    v_target_trainer_id uuid;
    v_trainer_code text;
    v_trainer_name text;
    v_paid numeric;
    v_record_id uuid;
begin
    if auth.uid() is null then
        raise exception 'Authentication required';
    end if;

    select m.gym_id, m.branch_id
      into v_gym_id, v_branch_id
      from public.members m
     where m.id = p_member_id;

    if v_gym_id is null or not public.can_access_gym_branch(v_gym_id, v_branch_id) then
        raise exception 'Member is not available in your gym or branch';
    end if;

    v_is_trainer := public.is_gym_trainer(v_gym_id);
    v_caller_membership_id := public.current_gym_membership_id(v_gym_id);

    if not v_is_trainer and not public.has_gym_permission(v_gym_id, array['Members','Subscriptions','Payments']::text[]) then
        raise exception 'You do not have permission to sell PT packages';
    end if;

    select *
      into v_pkg
      from public.pt_packages p
     where p.id = p_pt_package_id
       and p.gym_id = v_gym_id
       and p.is_active = true;

    if v_pkg.id is null then
        raise exception 'Active PT package not found';
    end if;

    if v_is_trainer then
        v_target_trainer_id := v_caller_membership_id;
    else
        v_target_trainer_id := coalesce(p_trainer_membership_id, v_caller_membership_id);
    end if;

    select coalesce(gm.staff_code, ''), coalesce(nullif(trim(gm.staff_name), ''), 'Trainer')
      into v_trainer_code, v_trainer_name
      from public.gym_memberships gm
     where gm.id = v_target_trainer_id
       and gm.gym_id = v_gym_id
       and gm.status = 'active';

    if v_trainer_code is null then
        raise exception 'Selected trainer was not found in this gym';
    end if;

    v_paid := coalesce(p_amount, v_pkg.price);
    if v_paid < 0 then
        raise exception 'Payment amount cannot be negative';
    end if;

    insert into public.member_pt_packages(
        gym_id, branch_id, member_id, pt_package_id,
        trainer_membership_id, trainer_staff_code, trainer_name,
        plan_name, sessions_total, sessions_remaining,
        price, paid_amount, commission_type, commission_value,
        payment_method, status
    )
    values (
        v_gym_id, v_branch_id, p_member_id, v_pkg.id,
        v_target_trainer_id, v_trainer_code, v_trainer_name,
        v_pkg.name, v_pkg.sessions_count, v_pkg.sessions_count,
        v_pkg.price, v_paid, v_pkg.commission_type, v_pkg.commission_value,
        coalesce(nullif(trim(p_method), ''), 'cash'), 'active'
    )
    returning id into v_record_id;

    return jsonb_build_object(
        'id', v_record_id,
        'member_id', p_member_id,
        'pt_package_id', v_pkg.id,
        'trainer_membership_id', v_target_trainer_id,
        'sessions_remaining', v_pkg.sessions_count
    );
end;
$$;

revoke all on function public.buy_member_pt_package(uuid, uuid, uuid, numeric, text) from public, anon;
grant execute on function public.buy_member_pt_package(uuid, uuid, uuid, numeric, text) to authenticated;

-- 7. Atomic RPC to complete an active PT session (deducts 1 session & credits exact commission once).
create or replace function public.complete_pt_session(
    p_session_id uuid,
    p_mode text default 'manual'
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_session public.pt_sessions%rowtype;
    v_pkg public.member_pt_packages%rowtype;
    v_commission numeric(12,2);
    v_new_remaining integer;
    v_mode text;
begin
    if auth.uid() is null then
        raise exception 'Authentication required';
    end if;

    select *
      into v_session
      from public.pt_sessions s
     where s.id = p_session_id
     for update;

    if v_session.id is null then
        raise exception 'PT session not found';
    end if;

    if not public.can_access_gym_branch(v_session.gym_id, v_session.branch_id) then
        raise exception 'Branch access denied';
    end if;

    if public.is_gym_trainer(v_session.gym_id) then
        if v_session.trainer_membership_id <> public.current_gym_membership_id(v_session.gym_id) then
            raise exception 'Trainers can only complete their own active PT sessions';
        end if;
    elsif not public.has_gym_permission(v_session.gym_id, array['Members','Check-in','Attendance','Reports']::text[]) then
        raise exception 'Permission denied';
    end if;

    if v_session.status <> 'active' then
        return jsonb_build_object(
            'id', v_session.id,
            'already_completed', true,
            'commission_amount', v_session.commission_amount
        );
    end if;

    select *
      into v_pkg
      from public.member_pt_packages mp
     where mp.id = v_session.member_pt_package_id
     for update;

    if v_pkg.id is null then
        raise exception 'Linked member PT package was not found';
    end if;

    v_commission := case v_pkg.commission_type
        when 'fixed_session' then round(coalesce(v_pkg.commission_value, 0), 2)
        when 'fixed_package' then round(coalesce(v_pkg.commission_value, 0) / greatest(1, v_pkg.sessions_total), 2)
        else round((coalesce(v_pkg.price, 0) / greatest(1, v_pkg.sessions_total)) * (least(100, greatest(0, coalesce(v_pkg.commission_value, 0))) / 100.0), 2)
    end;

    v_new_remaining := greatest(0, v_pkg.sessions_remaining - 1);
    update public.member_pt_packages
       set sessions_remaining = v_new_remaining,
           status = case when v_new_remaining <= 0 then 'completed' else 'active' end
     where id = v_pkg.id;

    v_mode := case when lower(coalesce(p_mode, 'manual')) = 'auto_timeout' then 'auto_timeout' else 'manual' end;

    update public.pt_sessions
       set status = 'completed',
           completed_at = now(),
           completion_mode = v_mode,
           commission_amount = v_commission
     where id = v_session.id;

    return jsonb_build_object(
        'id', v_session.id,
        'already_completed', false,
        'sessions_remaining', v_new_remaining,
        'commission_amount', v_commission,
        'completion_mode', v_mode
    );
end;
$$;

revoke all on function public.complete_pt_session(uuid, text) from public, anon;
grant execute on function public.complete_pt_session(uuid, text) to authenticated;
