-- Staff daily shift hours & staff check-in / check-out attendance log.
-- Works cleanly with or without 013_flexible_staff_permissions.sql.

alter table public.gym_memberships
    add column if not exists shift_hours numeric(5,2) not null default 8
    check (shift_hours > 0 and shift_hours <= 24);

create table if not exists public.staff_attendance (
    id uuid primary key default gen_random_uuid(),
    gym_id uuid not null references public.gyms(id) on delete cascade,
    branch_id uuid references public.branches(id) on delete set null,
    membership_id uuid references public.gym_memberships(id) on delete set null,
    user_id uuid not null,
    staff_code text not null default '',
    staff_name text not null default '',
    job_title text not null default '',
    shift_hours numeric(5,2) not null default 8 check (shift_hours > 0 and shift_hours <= 24),
    started_at timestamptz not null default now(),
    expected_end_at timestamptz not null,
    ended_at timestamptz,
    status text not null default 'active' check (status in ('active', 'completed')),
    created_at timestamptz not null default now()
);

create index if not exists idx_staff_attendance_gym_status
    on public.staff_attendance(gym_id, status, started_at desc);

create index if not exists idx_staff_attendance_user_status
    on public.staff_attendance(gym_id, user_id, status);

alter table public.staff_attendance enable row level security;

do $$
begin
    drop policy if exists "staff read own or authorized read gym staff attendance" on public.staff_attendance;
    if to_regprocedure('public.has_gym_permission(uuid,text[])') is not null then
        execute $pol$
            create policy "staff read own or authorized read gym staff attendance"
            on public.staff_attendance for select to authenticated
            using (
                user_id = auth.uid()
                or public.has_gym_role(gym_id, array['owner','manager']::text[])
                or public.has_gym_permission(gym_id, array['Attendance','Staff & access','Salaries','Reports']::text[])
            )
        $pol$;
    else
        execute $pol$
            create policy "staff read own or authorized read gym staff attendance"
            on public.staff_attendance for select to authenticated
            using (
                user_id = auth.uid()
                or exists (
                    select 1
                    from public.gym_memberships gm
                    where gm.gym_id = staff_attendance.gym_id
                      and gm.user_id = auth.uid()
                      and gm.status = 'active'
                      and gm.role in ('owner', 'manager')
                )
            )
        $pol$;
    end if;
end;
$$;

drop policy if exists "staff insert own shift attendance" on public.staff_attendance;
create policy "staff insert own shift attendance"
on public.staff_attendance for insert to authenticated
with check (
    user_id = auth.uid()
    and exists (
        select 1
        from public.gym_memberships gm
        where gm.gym_id = staff_attendance.gym_id
          and gm.user_id = auth.uid()
          and gm.status = 'active'
    )
);

drop policy if exists "staff update own or owner update shift attendance" on public.staff_attendance;
create policy "staff update own or owner update shift attendance"
on public.staff_attendance for update to authenticated
using (
    user_id = auth.uid()
    or exists (
        select 1
        from public.gym_memberships gm
        where gm.gym_id = staff_attendance.gym_id
          and gm.user_id = auth.uid()
          and gm.status = 'active'
          and gm.role in ('owner', 'manager')
    )
)
with check (
    user_id = auth.uid()
    or exists (
        select 1
        from public.gym_memberships gm
        where gm.gym_id = staff_attendance.gym_id
          and gm.user_id = auth.uid()
          and gm.status = 'active'
          and gm.role in ('owner', 'manager')
    )
);
