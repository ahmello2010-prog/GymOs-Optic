-- Allow the authenticated browser client to call the tables protected by RLS.
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.gyms, public.branches, public.gym_memberships, public.members to authenticated;

alter table public.gyms
    add column if not exists manager_name text,
    add column if not exists phone text,
    add column if not exists contact_numbers jsonb not null default '[]'::jsonb;

create or replace function public.create_gym_workspace(
    p_name text,
    p_gym_code text,
    p_manager_name text,
    p_phone text,
    p_contact_numbers jsonb,
    p_branch_name text,
    p_branch_address text
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
    actor_id uuid := auth.uid();
    new_gym_id uuid;
    new_branch_id uuid;
begin
    if actor_id is null then
        raise exception 'Sign in is required to create a gym workspace';
    end if;

    if length(trim(coalesce(p_name, ''))) not between 2 and 120 then
        raise exception 'Gym name must contain between 2 and 120 characters';
    end if;

    if trim(coalesce(p_gym_code, '')) !~ '^[A-Z0-9]{2,8}$' then
        raise exception 'Gym code must contain 2 to 8 uppercase letters or numbers';
    end if;

    if jsonb_typeof(coalesce(p_contact_numbers, '[]'::jsonb)) <> 'array' then
        raise exception 'Contact numbers must be a list';
    end if;

    insert into public.gyms (name, gym_code, created_by, manager_name, phone, contact_numbers)
    values (
        trim(p_name),
        trim(p_gym_code),
        actor_id,
        nullif(trim(coalesce(p_manager_name, '')), ''),
        nullif(trim(coalesce(p_phone, '')), ''),
        coalesce(p_contact_numbers, '[]'::jsonb)
    )
    returning id into new_gym_id;

    insert into public.gym_memberships (gym_id, user_id, role, status)
    values (new_gym_id, actor_id, 'owner', 'active');

    insert into public.branches (gym_id, name, address)
    values (
        new_gym_id,
        coalesce(nullif(trim(coalesce(p_branch_name, '')), ''), 'Main Branch'),
        nullif(trim(coalesce(p_branch_address, '')), '')
    )
    returning id into new_branch_id;

    return jsonb_build_object(
        'gym_id', new_gym_id,
        'branch_id', new_branch_id,
        'gym_code', trim(p_gym_code)
    );
end;
$$;

revoke all on function public.create_gym_workspace(text, text, text, text, jsonb, text, text) from public, anon;
grant execute on function public.create_gym_workspace(text, text, text, text, jsonb, text, text) to authenticated;
