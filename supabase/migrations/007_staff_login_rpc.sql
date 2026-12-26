-- Helper RPC function for Staff ID sign-in
-- Allows looking up staff email by staff_code securely for authentication.

create or replace function public.get_staff_email_by_code(p_staff_code text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_email text;
begin
    select u.email into v_email
    from public.gym_memberships gm
    join auth.users u on u.id = gm.user_id
    where upper(trim(gm.staff_code)) = upper(trim(p_staff_code))
      and gm.status = 'active'
    limit 1;

    return v_email;
end;
$$;

revoke all on function public.get_staff_email_by_code(text) from public, anon;
grant execute on function public.get_staff_email_by_code(text) to authenticated, anon;
