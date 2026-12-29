-- Admin-managed recipe catalog fields and atomic save RPC.
alter table public.recipes
  add column if not exists image_url text,
  add column if not exists visual_theme text not null default 'bowl'
    check (visual_theme in ('bowl','salmon','dal','oatmeal','salad','wrap','soup','stirfry','yogurt','rice'));

alter table public.recipes
  add constraint recipes_image_url_http_check
  check (image_url is null or image_url ~* '^https?://')
  not valid;
alter table public.recipes validate constraint recipes_image_url_http_check;

create policy recipe_ingredients_admin_insert on public.recipe_ingredients for insert to authenticated
  with check (exists (select 1 from public.recipes r where r.id = recipe_id and private.is_admin()));
create policy recipe_ingredients_admin_update on public.recipe_ingredients for update to authenticated
  using (exists (select 1 from public.recipes r where r.id = recipe_id and private.is_admin()))
  with check (exists (select 1 from public.recipes r where r.id = recipe_id and private.is_admin()));
create policy recipe_ingredients_admin_delete on public.recipe_ingredients for delete to authenticated
  using (exists (select 1 from public.recipes r where r.id = recipe_id and private.is_admin()));

create policy recipe_steps_admin_insert on public.recipe_steps for insert to authenticated
  with check (exists (select 1 from public.recipes r where r.id = recipe_id and private.is_admin()));
create policy recipe_steps_admin_update on public.recipe_steps for update to authenticated
  using (exists (select 1 from public.recipes r where r.id = recipe_id and private.is_admin()))
  with check (exists (select 1 from public.recipes r where r.id = recipe_id and private.is_admin()));
create policy recipe_steps_admin_delete on public.recipe_steps for delete to authenticated
  using (exists (select 1 from public.recipes r where r.id = recipe_id and private.is_admin()));

create policy recipe_nutrition_admin_insert on public.recipe_nutrition_snapshots for insert to authenticated
  with check (exists (select 1 from public.recipes r where r.id = recipe_id and private.is_admin()));
create policy recipe_nutrition_admin_update on public.recipe_nutrition_snapshots for update to authenticated
  using (exists (select 1 from public.recipes r where r.id = recipe_id and private.is_admin()))
  with check (exists (select 1 from public.recipes r where r.id = recipe_id and private.is_admin()));
create policy recipe_nutrition_admin_delete on public.recipe_nutrition_snapshots for delete to authenticated
  using (exists (select 1 from public.recipes r where r.id = recipe_id and private.is_admin()));

create policy recipe_tag_links_admin_insert on public.recipe_tag_links for insert to authenticated
  with check (exists (select 1 from public.recipes r where r.id = recipe_id and private.is_admin()));
create policy recipe_tag_links_admin_delete on public.recipe_tag_links for delete to authenticated
  using (exists (select 1 from public.recipes r where r.id = recipe_id and private.is_admin()));

create policy recipe_allergen_links_admin_insert on public.recipe_allergen_links for insert to authenticated
  with check (exists (select 1 from public.recipes r where r.id = recipe_id and private.is_admin()));
create policy recipe_allergen_links_admin_delete on public.recipe_allergen_links for delete to authenticated
  using (exists (select 1 from public.recipes r where r.id = recipe_id and private.is_admin()));

create policy recipe_tags_admin_insert on public.recipe_tags for insert to authenticated with check (private.is_admin());
create policy recipe_tags_admin_update on public.recipe_tags for update to authenticated using (private.is_admin()) with check (private.is_admin());

create or replace function public.admin_save_recipe(p_recipe jsonb)
returns uuid language plpgsql security invoker set search_path = ''
as $$
declare
  v_recipe_id uuid;
  v_tag text;
  v_tag_code text;
  v_tag_id uuid;
  v_allergen_code text;
  v_allergen_id uuid;
  v_item jsonb;
  v_step jsonb;
  v_nutrition jsonb;
begin
  if not private.is_admin() then
    raise exception 'Admin access required' using errcode = '42501';
  end if;
  v_recipe_id := coalesce(nullif(p_recipe->>'id','')::uuid, gen_random_uuid());

  insert into public.recipes (
    id, title, title_ur, slug, cuisine, region, summary, prep_time_min, cook_time_min,
    servings, difficulty, image_url, visual_theme, status, is_ai_generated, updated_at
  ) values (
    v_recipe_id, trim(p_recipe->>'title'), nullif(trim(coalesce(p_recipe->>'title_ur','')),''),
    trim(p_recipe->>'slug'), trim(p_recipe->>'cuisine'),
    coalesce(nullif(trim(p_recipe->>'region'),''),'Global'), trim(p_recipe->>'summary'),
    greatest(0,coalesce((p_recipe->>'prep_time_min')::integer,15)),
    greatest(0,coalesce((p_recipe->>'cook_time_min')::integer,15)),
    greatest(1,coalesce((p_recipe->>'servings')::integer,2)),
    coalesce(nullif(p_recipe->>'difficulty',''),'easy'),
    nullif(trim(coalesce(p_recipe->>'image_url','')),''),
    coalesce(nullif(p_recipe->>'visual_theme',''),'bowl'),
    coalesce(nullif(p_recipe->>'status',''),'draft')::public.publication_status,
    false, now()
  )
  on conflict (id) do update set
    title=excluded.title, title_ur=excluded.title_ur, slug=excluded.slug, cuisine=excluded.cuisine,
    region=excluded.region, summary=excluded.summary, prep_time_min=excluded.prep_time_min,
    cook_time_min=excluded.cook_time_min, servings=excluded.servings, difficulty=excluded.difficulty,
    image_url=excluded.image_url, visual_theme=excluded.visual_theme, status=excluded.status, updated_at=now();

  delete from public.recipe_ingredients where recipe_id=v_recipe_id;
  delete from public.recipe_steps where recipe_id=v_recipe_id;
  delete from public.recipe_nutrition_snapshots where recipe_id=v_recipe_id;
  delete from public.recipe_tag_links where recipe_id=v_recipe_id;
  delete from public.recipe_allergen_links where recipe_id=v_recipe_id;

  for v_item in select value from jsonb_array_elements(coalesce(p_recipe->'ingredients','[]'::jsonb)) loop
    insert into public.recipe_ingredients (recipe_id,name,quantity,unit,grams)
    values (v_recipe_id,trim(v_item->>'name'),greatest(0,coalesce((v_item->>'quantity')::numeric,1)),
      coalesce(nullif(trim(v_item->>'unit'),''),'serving'),greatest(0,coalesce((v_item->>'grams')::numeric,0)));
  end loop;

  for v_step in select value from jsonb_array_elements(coalesce(p_recipe->'steps','[]'::jsonb)) loop
    insert into public.recipe_steps (recipe_id,step_number,instruction_en,instruction_ur)
    values (v_recipe_id,(v_step->>'step_number')::integer,trim(v_step->>'instruction_en'),
      nullif(trim(coalesce(v_step->>'instruction_ur','')),''));
  end loop;

  v_nutrition := coalesce(p_recipe->'nutrition','{}'::jsonb);
  insert into public.recipe_nutrition_snapshots (
    recipe_id,calories_per_serving,protein_g,carbs_g,fat_g,fiber_g,sodium_mg,is_estimate
  ) values (
    v_recipe_id,greatest(0,coalesce((v_nutrition->>'calories_per_serving')::numeric,0)),
    greatest(0,coalesce((v_nutrition->>'protein_g')::numeric,0)),
    greatest(0,coalesce((v_nutrition->>'carbs_g')::numeric,0)),
    greatest(0,coalesce((v_nutrition->>'fat_g')::numeric,0)),
    greatest(0,coalesce((v_nutrition->>'fiber_g')::numeric,0)),
    greatest(0,coalesce((v_nutrition->>'sodium_mg')::numeric,0)),true
  );

  for v_tag in select jsonb_array_elements_text(coalesce(p_recipe->'tags','[]'::jsonb)) loop
    v_tag_code := trim(both '-' from regexp_replace(lower(trim(v_tag)),'[^a-z0-9]+','-','g'));
    if v_tag_code <> '' then
      insert into public.recipe_tags (code,label) values (v_tag_code,trim(v_tag))
      on conflict (code) do update set label=excluded.label returning id into v_tag_id;
      insert into public.recipe_tag_links (recipe_id,tag_id) values (v_recipe_id,v_tag_id) on conflict do nothing;
    end if;
  end loop;

  for v_allergen_code in select jsonb_array_elements_text(coalesce(p_recipe->'allergens','[]'::jsonb)) loop
    select id into v_allergen_id from public.allergens where code=lower(trim(v_allergen_code));
    if v_allergen_id is null then raise exception 'Unknown allergen code: %',v_allergen_code; end if;
    insert into public.recipe_allergen_links (recipe_id,allergen_id,presence_type)
    values (v_recipe_id,v_allergen_id,'contains') on conflict do nothing;
  end loop;
  return v_recipe_id;
end;
$$;

revoke all on function public.admin_save_recipe(jsonb) from public, anon;
grant execute on function public.admin_save_recipe(jsonb) to authenticated;
