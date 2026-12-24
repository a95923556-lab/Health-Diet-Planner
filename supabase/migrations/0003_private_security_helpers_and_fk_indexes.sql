-- Keep SECURITY DEFINER helpers outside the PostgREST-exposed public schema.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function private.current_app_role()
returns public.app_role
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function private.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(nullif(new.raw_user_meta_data ->> 'full_name', ''), split_part(coalesce(new.email, ''), '@', 1)),
    'user'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function private.is_admin() from public;
revoke all on function private.current_app_role() from public;
revoke all on function private.handle_new_auth_user() from public;
grant execute on function private.is_admin() to anon, authenticated;
grant execute on function private.current_app_role() to authenticated;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
after insert on auth.users
for each row execute procedure private.handle_new_auth_user();

-- Repoint all RLS policies to the non-exposed helper schema.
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
    new_qual := replace(replace(p.qual, 'private.is_admin()', 'private.is_admin()'), 'private.current_app_role()', 'private.current_app_role()');
    new_check := replace(replace(p.with_check, 'private.is_admin()', 'private.is_admin()'), 'private.current_app_role()', 'private.current_app_role()');
    statement := format('alter policy %I on %I.%I', p.policyname, p.schemaname, p.tablename);
    if p.qual is not null then
      statement := statement || format(' using (%s)', new_qual);
    end if;
    if p.with_check is not null then
      statement := statement || format(' with check (%s)', new_check);
    end if;
    execute statement;
  end loop;
end;
$$;

drop function public.handle_new_auth_user();
drop function public.current_app_role();
drop function public.is_admin();

-- Add indexes to all foreign-key columns to keep joins and RLS checks efficient.
do $$
declare
  fk record;
begin
  for fk in
    select
      ns.nspname as schema_name,
      tbl.relname as table_name,
      con.conname as constraint_name,
      string_agg(quote_ident(att.attname), ', ' order by key_col.ordinality) as column_list
    from pg_constraint con
    join pg_class tbl on tbl.oid = con.conrelid
    join pg_namespace ns on ns.oid = tbl.relnamespace
    cross join lateral unnest(con.conkey) with ordinality as key_col(attnum, ordinality)
    join pg_attribute att on att.attrelid = tbl.oid and att.attnum = key_col.attnum
    where con.contype = 'f' and ns.nspname = 'public'
    group by ns.nspname, tbl.relname, con.conname
  loop
    execute format(
      'create index if not exists %I on %I.%I (%s)',
      left('idx_' || fk.table_name || '_' || fk.constraint_name, 63),
      fk.schema_name,
      fk.table_name,
      fk.column_list
    );
  end loop;
end;
$$;
