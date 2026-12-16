-- GymOS initial multi-gym schema.
-- Apply only to the new GymOS Supabase project after reviewing the file.

create table public.gyms (
    id uuid primary key default gen_random_uuid(),
    name text not null check (length(trim(name)) between 2 and 120),
    gym_code text not null unique check (gym_code ~ '^[A-Z0-9]{2,8}$'),
    created_by uuid not null references auth.users (id) on delete restrict,
    created_at timestamptz not null default now()
);

create table public.branches (
    id uuid primary key default gen_random_uuid(),
    gym_id uuid not null references public.gyms (id) on delete cascade,
    name text not null check (length(trim(name)) between 1 and 120),
    address text,
    is_active boolean not null default true,
    created_at timestamptz not null default now(),
    unique (id, gym_id),
    unique (gym_id, name)
);

create table public.gym_memberships (
    id uuid primary key default gen_random_uuid(),
    gym_id uuid not null references public.gyms (id) on delete cascade,
    user_id uuid not null references auth.users (id) on delete cascade,
    branch_id uuid,
    staff_code text unique,
    role text not null check (role in ('owner', 'manager', 'reception', 'accountant', 'trainer')),
    status text not null default 'active' check (status in ('invited', 'active', 'suspended')),
    created_at timestamptz not null default now(),
    unique (gym_id, user_id),
    foreign key (branch_id, gym_id) references public.branches (id, gym_id) on delete restrict
);

create table public.members (
    id uuid primary key default gen_random_uuid(),
    gym_id uuid not null references public.gyms (id) on delete cascade,
    branch_id uuid not null,
    member_code text not null default ('M-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))),
    qr_token uuid not null default gen_random_uuid(),
    full_name text not null check (length(trim(full_name)) between 2 and 160),
    phone text not null check (length(trim(phone)) between 5 and 40),
    email text,
    date_of_birth date,
    gender text,
    emergency_contact_name text,
    emergency_contact_phone text,
    notes text not null default '',
    status text not null default 'active' check (status in ('active', 'inactive')),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    unique (gym_id, member_code),
    unique (qr_token),
    foreign key (branch_id, gym_id) references public.branches (id, gym_id) on delete restrict
);

create index branches_gym_id_idx on public.branches (gym_id);
create index gym_memberships_user_id_idx on public.gym_memberships (user_id);
create index gym_memberships_staff_code_idx on public.gym_memberships (staff_code);
create index members_gym_branch_idx on public.members (gym_id, branch_id);
create index members_name_idx on public.members (gym_id, full_name);

create or replace function public.is_gym_member(target_gym_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
    select exists (
        select 1 from public.gym_memberships gm
        where gm.gym_id = target_gym_id
          and gm.user_id = (select auth.uid())
          and gm.status = 'active'
    );
$$;

create or replace function public.has_gym_role(target_gym_id uuid, allowed_roles text[])
returns boolean language sql stable security definer set search_path = '' as $$
    select exists (
        select 1 from public.gym_memberships gm
        where gm.gym_id = target_gym_id
          and gm.user_id = (select auth.uid())
          and gm.status = 'active'
          and gm.role = any (allowed_roles)
    );
$$;

create or replace function public.can_access_gym_branch(target_gym_id uuid, target_branch_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
    select exists (
        select 1 from public.gym_memberships gm
        where gm.gym_id = target_gym_id
          and gm.user_id = (select auth.uid())
          and gm.status = 'active'
          and (gm.branch_id is null or gm.branch_id = target_branch_id)
    );
$$;

-- Counter storage is kept outside the API-exposed public schema.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table private.gym_staff_counters (
    gym_id uuid primary key references public.gyms (id) on delete cascade,
    next_number bigint not null default 1 check (next_number > 0)
);

create or replace function private.assign_staff_code()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
    next_staff_number bigint;
    gym_prefix text;
begin
    if new.role = 'owner' then
        new.staff_code := null;
        return new;
    end if;

    select g.gym_code into gym_prefix
    from public.gyms g
    where g.id = new.gym_id;

    if gym_prefix is null then
        raise exception 'Gym code was not found for this staff membership';
    end if;

    insert into private.gym_staff_counters as counter (gym_id, next_number)
    values (new.gym_id, 2)
    on conflict (gym_id) do update
        set next_number = counter.next_number + 1
    returning next_number - 1 into next_staff_number;

    new.staff_code := gym_prefix || '-ST' || next_staff_number::text;
    return new;
end;
$$;

revoke all on function private.assign_staff_code() from public, anon, authenticated;

create trigger assign_gym_staff_code
before insert on public.gym_memberships
for each row execute function private.assign_staff_code();

revoke all on function public.is_gym_member(uuid) from public, anon;
revoke all on function public.has_gym_role(uuid, text[]) from public, anon;
revoke all on function public.can_access_gym_branch(uuid, uuid) from public, anon;
grant execute on function public.is_gym_member(uuid) to authenticated;
grant execute on function public.has_gym_role(uuid, text[]) to authenticated;
grant execute on function public.can_access_gym_branch(uuid, uuid) to authenticated;

alter table public.gyms enable row level security;
alter table public.branches enable row level security;
alter table public.gym_memberships enable row level security;
alter table public.members enable row level security;

create policy "gym members can read their gym"
on public.gyms for select to authenticated
using (created_by = (select auth.uid()) or public.is_gym_member(id));

create policy "signed-in user can create a gym for themselves"
on public.gyms for insert to authenticated
with check (created_by = (select auth.uid()));

create policy "gym owner can update gym details"
on public.gyms for update to authenticated
using (public.has_gym_role(id, array['owner']::text[]))
with check (public.has_gym_role(id, array['owner']::text[]));

create policy "gym members can read their branches"
on public.branches for select to authenticated
using (public.can_access_gym_branch(gym_id, id));

create policy "owners and managers can add branches"
on public.branches for insert to authenticated
with check (public.has_gym_role(gym_id, array['owner', 'manager']::text[]));

create policy "owners and managers can update branches"
on public.branches for update to authenticated
using (public.has_gym_role(gym_id, array['owner', 'manager']::text[]))
with check (public.has_gym_role(gym_id, array['owner', 'manager']::text[]));

create policy "users and managers can read memberships"
on public.gym_memberships for select to authenticated
using (
    user_id = (select auth.uid())
    or public.has_gym_role(gym_id, array['owner', 'manager']::text[])
);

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
        and public.has_gym_role(gym_id, array['owner']::text[])
    )
    or (
        role in ('reception', 'accountant', 'trainer')
        and public.has_gym_role(gym_id, array['manager']::text[])
    )
);

create policy "owners and managers can update non-owner memberships"
on public.gym_memberships for update to authenticated
using (
    role <> 'owner'
    and public.has_gym_role(gym_id, array['owner', 'manager']::text[])
)
with check (
    role <> 'owner'
    and (
        public.has_gym_role(gym_id, array['owner']::text[])
        or (
            role in ('reception', 'accountant', 'trainer')
            and public.has_gym_role(gym_id, array['manager']::text[])
        )
    )
);

create policy "owners and managers can remove non-owner memberships"
on public.gym_memberships for delete to authenticated
using (
    role <> 'owner'
    and public.has_gym_role(gym_id, array['owner', 'manager']::text[])
);

create policy "staff can read members in assigned branches"
on public.members for select to authenticated
using (public.can_access_gym_branch(gym_id, branch_id));

create policy "owners managers and reception can add members"
on public.members for insert to authenticated
with check (
    public.has_gym_role(gym_id, array['owner', 'manager', 'reception']::text[])
    and public.can_access_gym_branch(gym_id, branch_id)
);

create policy "owners managers and reception can update members"
on public.members for update to authenticated
using (
    public.has_gym_role(gym_id, array['owner', 'manager', 'reception']::text[])
    and public.can_access_gym_branch(gym_id, branch_id)
)
with check (
    public.has_gym_role(gym_id, array['owner', 'manager', 'reception']::text[])
    and public.can_access_gym_branch(gym_id, branch_id)
);

create policy "owners and managers can delete members"
on public.members for delete to authenticated
using (
    public.has_gym_role(gym_id, array['owner', 'manager']::text[])
    and public.can_access_gym_branch(gym_id, branch_id)
);
