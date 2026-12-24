-- Server-side daily AI quota. Subscription entitlements are read from trusted database rows only.
create or replace function private.consume_ai_quota(p_endpoint text, p_model text)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user_id uuid := auth.uid();
  v_daily_limit integer;
  v_used integer;
  v_day_start timestamptz := date_trunc('day', now() at time zone 'UTC') at time zone 'UTC';
begin
  if v_user_id is null then
    return false;
  end if;

  select case
    when exists (
      select 1 from public.subscriptions s
      where s.user_id = v_user_id
        and s.plan_id = 'premium'
        and s.status = 'active'
        and (s.current_period_end is null or s.current_period_end > now())
    ) then 50
    else 5
  end into v_daily_limit;

  select count(*)::integer into v_used
  from public.ai_usage_events e
  where e.user_id = v_user_id
    and e.created_at >= v_day_start;

  if v_used >= v_daily_limit then
    return false;
  end if;

  insert into public.ai_usage_events (user_id, endpoint, model_used, status)
  values (v_user_id, left(coalesce(p_endpoint, 'unknown'), 80), left(coalesce(p_model, 'unknown'), 120), 'requested');

  return true;
end;
$$;

revoke all on function private.consume_ai_quota(text, text) from public;
grant execute on function private.consume_ai_quota(text, text) to authenticated;

create or replace function public.consume_ai_quota(p_endpoint text, p_model text)
returns boolean
language sql
security invoker
set search_path = public, private, pg_temp
as $$
  select private.consume_ai_quota(p_endpoint, p_model);
$$;

revoke all on function public.consume_ai_quota(text, text) from public;
grant execute on function public.consume_ai_quota(text, text) to authenticated;
