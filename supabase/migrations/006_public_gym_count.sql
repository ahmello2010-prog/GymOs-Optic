-- Expose only the total number of completed GymOS workspaces to the public landing page.
-- A workspace is created only after the owner confirms their email and completes first sign-in.

create or replace function public.get_public_gym_count()
returns bigint
language sql
stable
security definer
set search_path = ''
as $$
    select count(*)::bigint
    from public.gyms g
    where exists (
        select 1
        from public.gym_memberships gm
        where gm.gym_id = g.id
          and gm.role = 'owner'
          and gm.status = 'active'
    );
$$;

revoke all on function public.get_public_gym_count() from public, anon, authenticated;
grant execute on function public.get_public_gym_count() to anon, authenticated;
