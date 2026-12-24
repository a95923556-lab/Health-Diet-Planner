-- Avoid per-row auth.uid() evaluation in policy predicates.
do $$
declare
  p record;
  new_qual text;
  new_check text;
  statement text;
begin
  for p in
    select schemaname, tablename, policyname, qual, with_check
    from pg_policies
    where schemaname = 'public'
  loop
    new_qual := replace(p.qual, 'auth.uid()', '(select auth.uid())');
    new_check := replace(p.with_check, 'auth.uid()', '(select auth.uid())');
    statement := format('alter policy %I on %I.%I', p.policyname, p.schemaname, p.tablename);
    if p.qual is not null then statement := statement || format(' using (%s)', new_qual); end if;
    if p.with_check is not null then statement := statement || format(' with check (%s)', new_check); end if;
    execute statement;
  end loop;
end;
$$;

-- Consolidate overlapping SELECT policies while keeping explicit write permissions.
drop policy if exists consultation_user_read on public.consultation_requests;
drop policy if exists consultation_target_nutritionist_read on public.consultation_requests;
create policy consultation_read on public.consultation_requests
for select to authenticated
using (
  user_id = (select auth.uid())
  or (nutritionist_id = (select auth.uid()) and private.current_app_role() = 'nutritionist')
  or exists (
    select 1 from public.nutritionist_client_assignments a
    where a.client_user_id = consultation_requests.user_id
      and a.nutritionist_id = (select auth.uid())
  )
  or private.is_admin()
);

drop policy if exists diet_plans_owner_all on public.diet_plans;
drop policy if exists diet_plans_assigned_nutritionist_read on public.diet_plans;
create policy diet_plans_read on public.diet_plans
for select to authenticated
using (
  user_id = (select auth.uid())
  or exists (
    select 1 from public.nutritionist_client_assignments a
    where a.client_user_id = diet_plans.user_id
      and a.nutritionist_id = (select auth.uid())
  )
);
create policy diet_plans_owner_insert on public.diet_plans
for insert to authenticated with check (user_id = (select auth.uid()));
create policy diet_plans_owner_update on public.diet_plans
for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));
create policy diet_plans_owner_delete on public.diet_plans
for delete to authenticated using (user_id = (select auth.uid()));

drop policy if exists foods_admin_manage on public.food_items;
create policy foods_admin_insert on public.food_items
for insert to authenticated with check (private.is_admin());
create policy foods_admin_update on public.food_items
for update to authenticated using (private.is_admin()) with check (private.is_admin());
create policy foods_admin_delete on public.food_items
for delete to authenticated using (private.is_admin());

drop policy if exists recipes_admin_manage on public.recipes;
create policy recipes_admin_insert on public.recipes
for insert to authenticated with check (private.is_admin());
create policy recipes_admin_update on public.recipes
for update to authenticated using (private.is_admin()) with check (private.is_admin());
create policy recipes_admin_delete on public.recipes
for delete to authenticated using (private.is_admin());

drop policy if exists nutritionist_availability_owner_manage on public.nutritionist_availability;
create policy nutritionist_availability_owner_insert on public.nutritionist_availability
for insert to authenticated
with check (nutritionist_id = (select auth.uid()) and private.current_app_role() = 'nutritionist');
create policy nutritionist_availability_owner_update on public.nutritionist_availability
for update to authenticated
using (nutritionist_id = (select auth.uid()) and private.current_app_role() = 'nutritionist')
with check (nutritionist_id = (select auth.uid()) and private.current_app_role() = 'nutritionist');
create policy nutritionist_availability_owner_delete on public.nutritionist_availability
for delete to authenticated
using (nutritionist_id = (select auth.uid()) and private.current_app_role() = 'nutritionist');

drop policy if exists nutritionist_profiles_admin_manage on public.nutritionist_profiles;
drop policy if exists nutritionist_profile_owner_update on public.nutritionist_profiles;
create policy nutritionist_profiles_admin_insert on public.nutritionist_profiles
for insert to authenticated with check (private.is_admin());
create policy nutritionist_profiles_update on public.nutritionist_profiles
for update to authenticated
using (private.is_admin() or (id = (select auth.uid()) and private.current_app_role() = 'nutritionist'))
with check (private.is_admin() or (id = (select auth.uid()) and private.current_app_role() = 'nutritionist'));
create policy nutritionist_profiles_admin_delete on public.nutritionist_profiles
for delete to authenticated using (private.is_admin());

drop policy if exists profiles_admin_manage on public.profiles;
create policy profiles_admin_insert on public.profiles
for insert to authenticated with check (private.is_admin());
create policy profiles_admin_update on public.profiles
for update to authenticated using (private.is_admin()) with check (private.is_admin());
create policy profiles_admin_delete on public.profiles
for delete to authenticated using (private.is_admin());
