-- Single-gym multi-branch & staff profile enhancements.
-- Optional enhancement migration: run in Supabase SQL Editor.

alter table public.gyms
    add column if not exists currency text not null default 'EGP',
    add column if not exists timezone text not null default 'Africa/Cairo',
    add column if not exists logo_url text,
    add column if not exists receipt_footer text not null default '',
    add column if not exists working_hours jsonb not null default '{}'::jsonb;

alter table public.gym_memberships
    add column if not exists staff_name text;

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
      and public.has_gym_role(p_gym_id, array['owner', 'manager']::text[]);
$$;

revoke all on function public.get_gym_staff_profiles(uuid) from public, anon;
grant execute on function public.get_gym_staff_profiles(uuid) to authenticated;
