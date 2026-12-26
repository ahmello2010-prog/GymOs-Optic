-- Allow receptionists to delete members and store staff activity notifications for owners & managers.
-- Run after 001_core_schema.sql and 003_operational_data.sql.

-- 1. Ensure historical payment records remain intact (SET NULL) when a member or subscription is deleted.
do $$
declare
    fk_name text;
begin
    for fk_name in
        select conname
        from pg_constraint
        where conrelid = 'public.gym_payments'::regclass
          and contype = 'f'
          and confrelid in ('public.members'::regclass, 'public.member_subscriptions'::regclass)
    loop
        execute format('alter table public.gym_payments drop constraint %I', fk_name);
    end loop;

    alter table public.gym_payments
        add constraint gym_payments_member_fk
            foreign key (member_id, gym_id)
            references public.members (id, gym_id)
            on delete set null (member_id);

    alter table public.gym_payments
        add constraint gym_payments_subscription_fk
            foreign key (subscription_id, gym_id)
            references public.member_subscriptions (id, gym_id)
            on delete set null (subscription_id);
end;
$$;

-- 2. Allow receptionists (in addition to owners & managers) to delete members in their assigned branch.
drop policy if exists "owners and managers can delete members" on public.members;
drop policy if exists "owners managers and reception can delete members" on public.members;

create policy "owners managers and reception can delete members"
on public.members for delete to authenticated
using (
    public.has_gym_role(gym_id, array['owner', 'manager', 'reception']::text[])
    and public.can_access_gym_branch(gym_id, branch_id)
);

-- 3. Staff action notifications for owners & managers (bell icon + dashboard feed).
create table if not exists public.gym_notifications (
    id uuid primary key default gen_random_uuid(),
    gym_id uuid not null references public.gyms(id) on delete cascade,
    branch_id uuid,
    actor_user_id uuid references auth.users(id) on delete set null,
    actor_name text not null default '',
    actor_code text not null default '',
    actor_role text not null default '',
    action_type text not null default 'activity',
    target_name text not null default '',
    title_ar text not null default '',
    title_en text not null default '',
    message_ar text not null default '',
    message_en text not null default '',
    is_read boolean not null default false,
    created_at timestamptz not null default now(),
    foreign key (branch_id, gym_id) references public.branches(id, gym_id) on delete set null
);

create index if not exists gym_notifications_gym_created_idx
    on public.gym_notifications(gym_id, created_at desc);

alter table public.gym_notifications enable row level security;

grant select, insert, update, delete on public.gym_notifications to authenticated;

drop policy if exists "gym staff insert notifications" on public.gym_notifications;
create policy "gym staff insert notifications"
on public.gym_notifications for insert to authenticated
with check (public.is_gym_member(gym_id));

drop policy if exists "owners and managers read notifications" on public.gym_notifications;
create policy "owners and managers read notifications"
on public.gym_notifications for select to authenticated
using (public.has_gym_role(gym_id, array['owner', 'manager']::text[]));

drop policy if exists "owners and managers update notifications" on public.gym_notifications;
create policy "owners and managers update notifications"
on public.gym_notifications for update to authenticated
using (public.has_gym_role(gym_id, array['owner', 'manager']::text[]))
with check (public.has_gym_role(gym_id, array['owner', 'manager']::text[]));

drop policy if exists "owners and managers delete notifications" on public.gym_notifications;
create policy "owners and managers delete notifications"
on public.gym_notifications for delete to authenticated
using (public.has_gym_role(gym_id, array['owner', 'manager']::text[]));
