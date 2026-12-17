-- Record collections against an existing subscription balance.
-- Run after 003_operational_data.sql.

create or replace function public.record_existing_subscription_payment(
    p_subscription_id uuid,
    p_amount numeric,
    p_method text default 'cash',
    p_note text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
    target_gym_id uuid;
    target_branch_id uuid;
    target_member_id uuid;
    current_due numeric;
    new_due numeric;
    payment_method text;
    payment_id uuid;
begin
    if auth.uid() is null then
        raise exception 'Sign in is required to record a payment';
    end if;

    select s.gym_id, s.branch_id, s.member_id, s.balance_due
      into target_gym_id, target_branch_id, target_member_id, current_due
      from public.member_subscriptions s
     where s.id = p_subscription_id
       and s.status <> 'cancelled'
     for update;

    if target_gym_id is null
       or not public.has_gym_role(target_gym_id, array['owner','manager','reception','accountant']::text[])
       or not public.can_access_gym_branch(target_gym_id, target_branch_id) then
        raise exception 'Subscription is not available in your gym or branch';
    end if;
    if current_due <= 0 then
        raise exception 'This subscription has no outstanding balance';
    end if;
    if p_amount is null or p_amount <= 0 or p_amount > current_due then
        raise exception 'Payment must be greater than zero and no more than the outstanding balance';
    end if;

    payment_method := case lower(trim(coalesce(p_method, 'cash')))
        when 'bank transfer' then 'bank_transfer'
        when 'transfer' then 'bank_transfer'
        when 'vodafone cash' then 'wallet'
        when 'cash' then 'cash'
        when 'card' then 'card'
        when 'bank_transfer' then 'bank_transfer'
        when 'wallet' then 'wallet'
        else 'other'
    end;
    new_due := current_due - p_amount;

    update public.member_subscriptions
       set amount_paid = amount_paid + p_amount,
           balance_due = new_due
     where id = p_subscription_id;

    insert into public.gym_payments(gym_id, branch_id, member_id, subscription_id, amount, method, status, note)
    values (target_gym_id, target_branch_id, target_member_id, p_subscription_id, p_amount, payment_method,
            case when new_due = 0 then 'paid' else 'partial' end,
            left(trim(coalesce(p_note, '')), 1000))
    returning id into payment_id;

    return jsonb_build_object(
        'subscription_id', p_subscription_id,
        'payment_id', payment_id,
        'amount_paid', p_amount,
        'balance_due', new_due
    );
end;
$$;

revoke all on function public.record_existing_subscription_payment(uuid, numeric, text, text) from public, anon;
grant execute on function public.record_existing_subscription_payment(uuid, numeric, text, text) to authenticated;
