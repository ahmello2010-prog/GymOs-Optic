-- Allow deleting members cleanly while keeping payment revenue history intact.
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
