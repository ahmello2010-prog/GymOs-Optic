-- Permanently delete the signed-in gym owner's workspace and Supabase user.
-- Run after 001_core_schema.sql and the other workspace migrations.

create or replace function public.delete_current_gym_account()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
    actor_id uuid := auth.uid();
    deleted_users integer;
begin
    if actor_id is null then
        raise exception 'Sign in is required to delete this account';
    end if;

    if not exists (
        select 1
          from public.gyms g
         where g.created_by = actor_id
           and public.has_gym_role(g.id, array['owner']::text[])
    ) then
        raise exception 'Only the gym owner can permanently delete this account';
    end if;

    -- Remove records in dependency order because several operational foreign keys
    -- intentionally use RESTRICT to protect day-to-day financial history.
    delete from public.gym_payments where gym_id in (
        select id from public.gyms where created_by = actor_id
    );
    delete from public.gym_attendance where gym_id in (
        select id from public.gyms where created_by = actor_id
    );
    delete from public.gym_expenses where gym_id in (
        select id from public.gyms where created_by = actor_id
    );
    delete from public.gym_leads where gym_id in (
        select id from public.gyms where created_by = actor_id
    );
    delete from public.gym_withdrawals where gym_id in (
        select id from public.gyms where created_by = actor_id
    );
    delete from public.member_subscriptions where gym_id in (
        select id from public.gyms where created_by = actor_id
    );
    delete from public.gym_memberships where gym_id in (
        select id from public.gyms where created_by = actor_id
    );
    delete from public.members where gym_id in (
        select id from public.gyms where created_by = actor_id
    );
    delete from public.gym_plans where gym_id in (
        select id from public.gyms where created_by = actor_id
    );
    delete from public.branches where gym_id in (
        select id from public.gyms where created_by = actor_id
    );

    -- gyms.created_by intentionally prevents deleting an owner while their gym exists.
    delete from public.gyms where created_by = actor_id;
    delete from auth.users where id = actor_id;
    get diagnostics deleted_users = row_count;

    if deleted_users <> 1 then
        raise exception 'Could not delete the signed-in Supabase account';
    end if;

    return jsonb_build_object('deleted', true);
end;
$$;

revoke all on function public.delete_current_gym_account() from public, anon;
grant execute on function public.delete_current_gym_account() to authenticated;
