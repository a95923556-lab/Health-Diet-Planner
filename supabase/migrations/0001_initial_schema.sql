-- Health Diet Planner: Supabase-ready relational schema matching 05_Backend_Schema.md
-- Uses link tables (food_allergen_links, recipe_allergen_links) rather than array columns.
-- No Supabase Storage is used; media metadata references external Cloudflare R2 object keys.

create extension if not exists "pgcrypto";

create type app_role as enum ('user', 'nutritionist', 'admin');
create type publication_status as enum ('draft', 'published', 'archived');
create type allergen_presence as enum ('contains', 'may_contain');

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  role app_role not null default 'user',
  avatar_asset_id uuid,
  status text not null default 'active' check (status in ('active', 'pending', 'suspended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists health_profiles (
  user_id uuid primary key references profiles(id) on delete cascade,
  birth_year integer not null,
  sex_for_calc text not null check (sex_for_calc in ('female', 'male', 'prefer_not_to_say')),
  height_cm numeric(5,2) not null,
  current_weight_kg numeric(5,2) not null,
  target_weight_kg numeric(5,2),
  activity_level text not null,
  goal_type text not null,
  target_pace_kg_per_week numeric(3,2),
  region_code text not null default 'US',
  cuisine_preferences text[] not null default '{}',
  cooking_time_limit_min integer not null default 30,
  budget_level text not null default 'moderate',
  meals_per_day integer not null default 3,
  onboarding_completed boolean not null default false,
  is_adult_confirmed boolean not null default false,
  safety_flagged boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists user_preferences (
  user_id uuid primary key references profiles(id) on delete cascade,
  language text not null default 'en' check (language in ('en', 'ur')),
  unit_system text not null default 'metric' check (unit_system in ('metric', 'imperial')),
  energy_unit text not null default 'kcal' check (energy_unit in ('kcal', 'kj')),
  hide_calorie_numbers boolean not null default false,
  hide_weight_tracking boolean not null default false,
  hydration_target_ml integer not null default 2200,
  week_start_day text not null default 'monday',
  notifications_enabled boolean not null default true,
  meal_reminders_enabled boolean not null default true,
  hydration_reminders_enabled boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists allergens (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  label_en text not null,
  label_ur text not null,
  is_custom boolean not null default false
);

create table if not exists user_allergens (
  user_id uuid not null references profiles(id) on delete cascade,
  allergen_id uuid not null references allergens(id) on delete cascade,
  severity text not null default 'allergy' check (severity in ('allergy', 'intolerance', 'avoid')),
  custom_label text,
  primary key (user_id, allergen_id)
);

create table if not exists dietary_restrictions (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  label_en text not null,
  label_ur text not null
);

create table if not exists user_dietary_restrictions (
  user_id uuid not null references profiles(id) on delete cascade,
  restriction_id uuid not null references dietary_restrictions(id) on delete cascade,
  primary key (user_id, restriction_id)
);

create table if not exists safety_disclosures (
  user_id uuid primary key references profiles(id) on delete cascade,
  is_pregnant_or_nursing boolean not null default false,
  has_eating_disorder_history boolean not null default false,
  has_severe_chronic_condition boolean not null default false,
  takes_blood_sugar_or_bp_meds boolean not null default false,
  notes text not null default '',
  acknowledged_at timestamptz not null default now()
);

create table if not exists nutrition_sources (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  source_type text not null check (source_type in ('verified_db', 'packaged_label', 'internal_recipe', 'ai_estimate')),
  license_note text not null default '',
  url text
);

create table if not exists food_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  name_ur text,
  brand text,
  barcode text,
  category text not null,
  source_id uuid references nutrition_sources(id),
  calories_per_100g numeric(7,2) not null,
  protein_g_per_100g numeric(6,2) not null,
  carbs_g_per_100g numeric(6,2) not null,
  fat_g_per_100g numeric(6,2) not null,
  fiber_g_per_100g numeric(6,2) not null default 0,
  sodium_mg_per_100g numeric(7,2) not null default 0,
  sugar_g_per_100g numeric(6,2) not null default 0,
  potassium_mg_per_100g numeric(7,2),
  status publication_status not null default 'draft',
  updated_at timestamptz not null default now()
);

create table if not exists food_allergen_links (
  food_item_id uuid not null references food_items(id) on delete cascade,
  allergen_id uuid not null references allergens(id) on delete cascade,
  presence_type allergen_presence not null default 'contains',
  primary key (food_item_id, allergen_id)
);

create table if not exists food_portions (
  id uuid primary key default gen_random_uuid(),
  food_item_id uuid not null references food_items(id) on delete cascade,
  label text not null,
  grams numeric(7,2) not null
);

create table if not exists food_aliases (
  id uuid primary key default gen_random_uuid(),
  food_item_id uuid not null references food_items(id) on delete cascade,
  alias text not null,
  language text not null default 'en'
);

create table if not exists media_assets (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid references profiles(id) on delete set null,
  bucket_tier text not null check (bucket_tier in ('public', 'private', 'ai_temp')),
  object_key text not null unique,
  mime_type text not null,
  size_bytes integer not null,
  created_at timestamptz not null default now()
);

create table if not exists recipes (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  title_ur text,
  slug text not null unique,
  cuisine text not null,
  region text not null default 'Global',
  summary text not null,
  prep_time_min integer not null default 15,
  cook_time_min integer not null default 15,
  servings integer not null default 2,
  difficulty text not null default 'easy',
  image_asset_id uuid references media_assets(id),
  status publication_status not null default 'draft',
  is_ai_generated boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists recipe_ingredients (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references recipes(id) on delete cascade,
  food_item_id uuid references food_items(id),
  name text not null,
  quantity numeric(7,2) not null,
  unit text not null,
  grams numeric(7,2) not null
);

create table if not exists recipe_steps (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references recipes(id) on delete cascade,
  step_number integer not null,
  instruction_en text not null,
  instruction_ur text
);

create table if not exists recipe_allergen_links (
  recipe_id uuid not null references recipes(id) on delete cascade,
  allergen_id uuid not null references allergens(id) on delete cascade,
  presence_type allergen_presence not null default 'contains',
  primary key (recipe_id, allergen_id)
);

create table if not exists recipe_tags (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  label text not null
);

create table if not exists recipe_tag_links (
  recipe_id uuid not null references recipes(id) on delete cascade,
  tag_id uuid not null references recipe_tags(id) on delete cascade,
  primary key (recipe_id, tag_id)
);

create table if not exists recipe_nutrition_snapshots (
  recipe_id uuid primary key references recipes(id) on delete cascade,
  calories_per_serving numeric(7,2) not null,
  protein_g numeric(6,2) not null,
  carbs_g numeric(6,2) not null,
  fat_g numeric(6,2) not null,
  fiber_g numeric(6,2) not null,
  sodium_mg numeric(7,2) not null,
  is_estimate boolean not null default true
);

create table if not exists diet_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  title text not null,
  goal_type text not null,
  target_calories_kcal integer not null,
  target_protein_g integer not null,
  target_carbs_g integer not null,
  target_fat_g integer not null,
  target_fiber_g integer not null,
  formula_version text not null,
  is_ai_draft boolean not null default false,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists diet_plan_days (
  id uuid primary key default gen_random_uuid(),
  diet_plan_id uuid not null references diet_plans(id) on delete cascade,
  day_index integer not null,
  date_iso date not null
);

create table if not exists plan_meals (
  id uuid primary key default gen_random_uuid(),
  diet_plan_day_id uuid not null references diet_plan_days(id) on delete cascade,
  slot text not null check (slot in ('breakfast', 'lunch', 'dinner', 'snack')),
  recipe_id uuid references recipes(id),
  title text not null,
  calories_est integer not null,
  protein_g numeric(6,2) not null,
  carbs_g numeric(6,2) not null,
  fat_g numeric(6,2) not null,
  fiber_g numeric(6,2) not null default 0,
  is_completed boolean not null default false
);

create table if not exists food_diary_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  date_iso date not null,
  slot text not null check (slot in ('breakfast', 'lunch', 'dinner', 'snack')),
  food_item_id uuid references food_items(id),
  recipe_id uuid references recipes(id),
  name text not null,
  servings numeric(5,2) not null default 1,
  grams numeric(7,2) not null default 100,
  calories_kcal numeric(7,2) not null,
  protein_g numeric(6,2) not null,
  carbs_g numeric(6,2) not null,
  fat_g numeric(6,2) not null,
  fiber_g numeric(6,2) not null default 0,
  logged_at timestamptz not null default now()
);

create table if not exists food_scan_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  image_asset_id uuid references media_assets(id),
  detected_items_json jsonb not null default '[]'::jsonb,
  status text not null default 'draft',
  created_at timestamptz not null default now()
);

create table if not exists weight_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  date_iso date not null,
  weight_kg numeric(5,2) not null,
  note text
);

create table if not exists progress_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  title text not null,
  metric_type text not null,
  target_value numeric(8,2) not null,
  current_value numeric(8,2) not null default 0,
  unit text not null
);

create table if not exists water_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  date_iso date not null,
  amount_ml integer not null check (amount_ml > 0 and amount_ml <= 5000),
  logged_at timestamptz not null default now()
);

create table if not exists habit_definitions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  title text not null,
  category text not null,
  target_days_per_week integer not null default 5
);

create table if not exists habit_logs (
  id uuid primary key default gen_random_uuid(),
  habit_id uuid not null references habit_definitions(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  date_iso date not null,
  completed boolean not null default true
);

create table if not exists grocery_lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  title text not null,
  created_at timestamptz not null default now()
);

create table if not exists grocery_list_items (
  id uuid primary key default gen_random_uuid(),
  grocery_list_id uuid not null references grocery_lists(id) on delete cascade,
  name text not null,
  category text not null,
  quantity_label text not null,
  is_checked boolean not null default false
);

create table if not exists pantry_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  name text not null,
  category text not null,
  quantity_label text not null,
  status text not null check (status in ('stocked', 'low', 'out'))
);

create table if not exists nutritionist_profiles (
  id uuid primary key references profiles(id) on delete cascade,
  credentials text not null,
  verification_status text not null default 'pending' check (verification_status in ('verified', 'pending')),
  specialties text[] not null default '{}',
  languages text[] not null default '{}',
  region text not null,
  bio text not null
);

create table if not exists nutritionist_availability (
  id uuid primary key default gen_random_uuid(),
  nutritionist_id uuid not null references nutritionist_profiles(id) on delete cascade,
  day_of_week integer not null,
  start_time time not null,
  end_time time not null
);

create table if not exists consultation_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  nutritionist_id uuid not null references nutritionist_profiles(id) on delete cascade,
  goal_summary text not null,
  share_diet_plan boolean not null default true,
  share_allergens boolean not null default true,
  share_diary_summary boolean not null default false,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

create table if not exists nutritionist_client_assignments (
  nutritionist_id uuid not null references nutritionist_profiles(id) on delete cascade,
  client_user_id uuid not null references profiles(id) on delete cascade,
  granted_at timestamptz not null default now(),
  primary key (nutritionist_id, client_user_id)
);

create table if not exists plan_reviews (
  id uuid primary key default gen_random_uuid(),
  diet_plan_id uuid not null references diet_plans(id) on delete cascade,
  nutritionist_id uuid not null references nutritionist_profiles(id) on delete cascade,
  status text not null default 'awaiting_review',
  comments text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists subscription_plans (
  id text primary key,
  name text not null,
  monthly_price_usd numeric(8,2) not null,
  annual_price_usd numeric(8,2) not null,
  ai_daily_limit integer not null
);

create table if not exists subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  plan_id text not null references subscription_plans(id),
  provider_customer_id text,
  provider_subscription_id text,
  status text not null default 'active',
  current_period_end timestamptz
);

create table if not exists billing_events (
  id uuid primary key default gen_random_uuid(),
  provider_event_id text not null unique,
  event_type text not null,
  payload jsonb not null,
  processed_at timestamptz not null default now()
);

create table if not exists ai_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  title text not null,
  created_at timestamptz not null default now()
);

create table if not exists ai_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references ai_conversations(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  model_used text,
  created_at timestamptz not null default now()
);

create table if not exists ai_usage_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  endpoint text not null,
  model_used text not null,
  status text not null,
  created_at timestamptz not null default now()
);

create table if not exists ai_safety_events (
  id uuid primary key default gen_random_uuid(),
  case_code text not null,
  category text not null,
  masked_summary text not null,
  status text not null default 'open',
  created_at timestamptz not null default now()
);

create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  title text not null,
  body text not null,
  category text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete set null,
  subject text not null,
  category text not null,
  message text not null,
  status text not null default 'open',
  created_at timestamptz not null default now()
);

create table if not exists admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid references profiles(id) on delete set null,
  action text not null,
  target text not null,
  status text not null,
  reason text not null,
  created_at timestamptz not null default now()
);

create table if not exists platform_feature_flags (
  key text primary key,
  label text not null,
  scope text not null,
  enabled boolean not null default true,
  updated_at timestamptz not null default now()
);

-- Enable RLS on every application table. Unmatched tables default-deny.
alter table profiles enable row level security;
alter table health_profiles enable row level security;
alter table user_preferences enable row level security;
alter table allergens enable row level security;
alter table user_allergens enable row level security;
alter table dietary_restrictions enable row level security;
alter table user_dietary_restrictions enable row level security;
alter table safety_disclosures enable row level security;
alter table nutrition_sources enable row level security;
alter table food_items enable row level security;
alter table food_allergen_links enable row level security;
alter table food_portions enable row level security;
alter table food_aliases enable row level security;
alter table media_assets enable row level security;
alter table recipes enable row level security;
alter table recipe_ingredients enable row level security;
alter table recipe_steps enable row level security;
alter table recipe_allergen_links enable row level security;
alter table recipe_tags enable row level security;
alter table recipe_tag_links enable row level security;
alter table recipe_nutrition_snapshots enable row level security;
alter table diet_plans enable row level security;
alter table diet_plan_days enable row level security;
alter table plan_meals enable row level security;
alter table food_diary_entries enable row level security;
alter table food_scan_sessions enable row level security;
alter table weight_entries enable row level security;
alter table progress_goals enable row level security;
alter table water_logs enable row level security;
alter table habit_definitions enable row level security;
alter table habit_logs enable row level security;
alter table grocery_lists enable row level security;
alter table grocery_list_items enable row level security;
alter table pantry_items enable row level security;
alter table nutritionist_profiles enable row level security;
alter table nutritionist_availability enable row level security;
alter table consultation_requests enable row level security;
alter table nutritionist_client_assignments enable row level security;
alter table plan_reviews enable row level security;
alter table subscription_plans enable row level security;
alter table subscriptions enable row level security;
alter table billing_events enable row level security;
alter table ai_conversations enable row level security;
alter table ai_messages enable row level security;
alter table ai_usage_events enable row level security;
alter table ai_safety_events enable row level security;
alter table notifications enable row level security;
alter table support_tickets enable row level security;
alter table admin_audit_logs enable row level security;
alter table platform_feature_flags enable row level security;

-- RLS helper functions use a fixed search_path and run as their owner.
create or replace function public.is_admin()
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

create or replace function public.current_app_role()
returns app_role
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- A profile is created by a trusted Auth trigger. Role is never copied from user metadata.
create or replace function public.handle_new_auth_user()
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

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
after insert on auth.users
for each row execute procedure public.handle_new_auth_user();

-- Profiles: users may read their own row and edit only safe display fields.
create policy profiles_owner_select on profiles for select to authenticated
using (id = auth.uid() or public.is_admin());
create policy profiles_admin_manage on profiles for all to authenticated
using (public.is_admin()) with check (public.is_admin());

-- Public reference/catalog data.
create policy allergens_public_read on allergens for select to anon, authenticated using (true);
create policy dietary_restrictions_public_read on dietary_restrictions for select to anon, authenticated using (true);
create policy nutrition_sources_public_read on nutrition_sources for select to anon, authenticated using (true);
create policy foods_public_read on food_items for select to anon, authenticated
using (status = 'published' or public.is_admin());
create policy foods_admin_manage on food_items for all to authenticated
using (public.is_admin()) with check (public.is_admin());
create policy food_allergen_links_public_read on food_allergen_links for select to anon, authenticated
using (exists (select 1 from food_items f where f.id = food_item_id and (f.status = 'published' or public.is_admin())));
create policy food_portions_public_read on food_portions for select to anon, authenticated
using (exists (select 1 from food_items f where f.id = food_item_id and (f.status = 'published' or public.is_admin())));
create policy food_aliases_public_read on food_aliases for select to anon, authenticated
using (exists (select 1 from food_items f where f.id = food_item_id and (f.status = 'published' or public.is_admin())));
create policy recipes_public_read on recipes for select to anon, authenticated
using (status = 'published' or public.is_admin());
create policy recipes_admin_manage on recipes for all to authenticated
using (public.is_admin()) with check (public.is_admin());
create policy recipe_ingredients_public_read on recipe_ingredients for select to anon, authenticated
using (exists (select 1 from recipes r where r.id = recipe_id and (r.status = 'published' or public.is_admin())));
create policy recipe_steps_public_read on recipe_steps for select to anon, authenticated
using (exists (select 1 from recipes r where r.id = recipe_id and (r.status = 'published' or public.is_admin())));
create policy recipe_allergen_links_public_read on recipe_allergen_links for select to anon, authenticated
using (exists (select 1 from recipes r where r.id = recipe_id and (r.status = 'published' or public.is_admin())));
create policy recipe_tags_public_read on recipe_tags for select to anon, authenticated using (true);
create policy recipe_tag_links_public_read on recipe_tag_links for select to anon, authenticated
using (exists (select 1 from recipes r where r.id = recipe_id and (r.status = 'published' or public.is_admin())));
create policy recipe_nutrition_public_read on recipe_nutrition_snapshots for select to anon, authenticated
using (exists (select 1 from recipes r where r.id = recipe_id and (r.status = 'published' or public.is_admin())));
create policy nutritionists_public_read on nutritionist_profiles for select to anon, authenticated
using (verification_status = 'verified' or id = auth.uid() or public.is_admin());
create policy nutritionist_availability_public_read on nutritionist_availability for select to anon, authenticated
using (exists (select 1 from nutritionist_profiles n where n.id = nutritionist_id and (n.verification_status = 'verified' or n.id = auth.uid() or public.is_admin())));
create policy subscription_plans_public_read on subscription_plans for select to anon, authenticated using (true);

-- Per-user private data.
create policy health_profiles_owner_all on health_profiles for all to authenticated
using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy user_preferences_owner_all on user_preferences for all to authenticated
using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy user_allergens_owner_all on user_allergens for all to authenticated
using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy user_dietary_restrictions_owner_all on user_dietary_restrictions for all to authenticated
using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy safety_disclosures_owner_all on safety_disclosures for all to authenticated
using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy media_assets_owner_read on media_assets for select to authenticated
using ((bucket_tier = 'public') or owner_user_id = auth.uid());
create policy media_assets_owner_insert on media_assets for insert to authenticated
with check (owner_user_id = auth.uid() and bucket_tier in ('private', 'ai_temp'));
create policy media_assets_owner_delete on media_assets for delete to authenticated
using (owner_user_id = auth.uid() and bucket_tier in ('private', 'ai_temp'));
create policy diet_plans_owner_all on diet_plans for all to authenticated
using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy diet_plans_assigned_nutritionist_read on diet_plans for select to authenticated
using (exists (
  select 1 from nutritionist_client_assignments a
  where a.client_user_id = diet_plans.user_id and a.nutritionist_id = auth.uid()
));
create policy diet_plan_days_owner_all on diet_plan_days for all to authenticated
using (exists (select 1 from diet_plans d where d.id = diet_plan_id and d.user_id = auth.uid()))
with check (exists (select 1 from diet_plans d where d.id = diet_plan_id and d.user_id = auth.uid()));
create policy plan_meals_owner_all on plan_meals for all to authenticated
using (exists (
  select 1 from diet_plan_days dd join diet_plans d on d.id = dd.diet_plan_id
  where dd.id = diet_plan_day_id and d.user_id = auth.uid()
))
with check (exists (
  select 1 from diet_plan_days dd join diet_plans d on d.id = dd.diet_plan_id
  where dd.id = diet_plan_day_id and d.user_id = auth.uid()
));
create policy diary_owner_all on food_diary_entries for all to authenticated
using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy food_scan_owner_all on food_scan_sessions for all to authenticated
using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy weight_entries_owner_all on weight_entries for all to authenticated
using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy progress_goals_owner_all on progress_goals for all to authenticated
using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy water_owner_all on water_logs for all to authenticated
using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy habits_owner_all on habit_definitions for all to authenticated
using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy habit_logs_owner_all on habit_logs for all to authenticated
using (user_id = auth.uid() and exists (
  select 1 from habit_definitions h where h.id = habit_id and h.user_id = auth.uid()
))
with check (user_id = auth.uid() and exists (
  select 1 from habit_definitions h where h.id = habit_id and h.user_id = auth.uid()
));
create policy grocery_lists_owner_all on grocery_lists for all to authenticated
using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy grocery_items_owner_all on grocery_list_items for all to authenticated
using (exists (select 1 from grocery_lists g where g.id = grocery_list_id and g.user_id = auth.uid()))
with check (exists (select 1 from grocery_lists g where g.id = grocery_list_id and g.user_id = auth.uid()));
create policy pantry_owner_all on pantry_items for all to authenticated
using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy ai_conversations_owner_all on ai_conversations for all to authenticated
using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy ai_messages_owner_all on ai_messages for all to authenticated
using (exists (select 1 from ai_conversations c where c.id = conversation_id and c.user_id = auth.uid()))
with check (exists (select 1 from ai_conversations c where c.id = conversation_id and c.user_id = auth.uid()));
create policy ai_usage_owner_read on ai_usage_events for select to authenticated
using (user_id = auth.uid());
create policy notifications_owner_all on notifications for all to authenticated
using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy support_ticket_owner_read on support_tickets for select to authenticated
using (user_id = auth.uid() or public.is_admin());
create policy support_ticket_owner_insert on support_tickets for insert to authenticated
with check (user_id = auth.uid());
create policy consultation_user_read on consultation_requests for select to authenticated
using (user_id = auth.uid() or exists (
  select 1 from nutritionist_client_assignments a
  where a.client_user_id = consultation_requests.user_id and a.nutritionist_id = auth.uid()
) or public.is_admin());
create policy consultation_user_insert on consultation_requests for insert to authenticated
with check (user_id = auth.uid());
create policy nutritionist_assignments_read on nutritionist_client_assignments for select to authenticated
using (nutritionist_id = auth.uid() or client_user_id = auth.uid() or public.is_admin());
create policy plan_reviews_user_or_assigned_read on plan_reviews for select to authenticated
using (
  exists (select 1 from diet_plans d where d.id = diet_plan_id and d.user_id = auth.uid())
  or exists (select 1 from nutritionist_client_assignments a
    join diet_plans d on d.user_id = a.client_user_id
    where d.id = plan_reviews.diet_plan_id and a.nutritionist_id = auth.uid())
  or public.is_admin()
);
create policy plan_reviews_assigned_nutritionist_write on plan_reviews for insert to authenticated
with check (exists (select 1 from nutritionist_client_assignments a
  join diet_plans d on d.user_id = a.client_user_id
  where d.id = plan_reviews.diet_plan_id and a.nutritionist_id = auth.uid()));
create policy plan_reviews_assigned_nutritionist_update on plan_reviews for update to authenticated
using (exists (select 1 from nutritionist_client_assignments a
  join diet_plans d on d.user_id = a.client_user_id
  where d.id = plan_reviews.diet_plan_id and a.nutritionist_id = auth.uid()))
with check (exists (select 1 from nutritionist_client_assignments a
  join diet_plans d on d.user_id = a.client_user_id
  where d.id = plan_reviews.diet_plan_id and a.nutritionist_id = auth.uid()));

-- Privileged/system tables intentionally have no client write policy.
create policy admin_audit_admin_read on admin_audit_logs for select to authenticated
using (public.is_admin());
create policy admin_audit_admin_insert on admin_audit_logs for insert to authenticated
with check (public.is_admin());
create policy ai_safety_admin_read on ai_safety_events for select to authenticated
using (public.is_admin());
create policy platform_flags_admin_all on platform_feature_flags for all to authenticated
using (public.is_admin()) with check (public.is_admin());
create policy billing_events_admin_read on billing_events for select to authenticated
using (public.is_admin());
create policy subscriptions_owner_read on subscriptions for select to authenticated
using (user_id = auth.uid() or public.is_admin());
create policy nutritionist_profile_owner_update on nutritionist_profiles for update to authenticated
using (id = auth.uid() and public.current_app_role() = 'nutritionist')
with check (id = auth.uid() and public.current_app_role() = 'nutritionist');
create policy nutritionist_availability_owner_manage on nutritionist_availability for all to authenticated
using (nutritionist_id = auth.uid() and public.current_app_role() = 'nutritionist')
with check (nutritionist_id = auth.uid() and public.current_app_role() = 'nutritionist');

-- Keep client privileges narrow; RLS is the row-level boundary.
revoke all on all tables in schema public from anon, authenticated;
grant select on allergens, dietary_restrictions, nutrition_sources, food_items,
  food_allergen_links, food_portions, food_aliases, recipes, recipe_ingredients,
  recipe_steps, recipe_allergen_links, recipe_tags, recipe_tag_links,
  recipe_nutrition_snapshots, nutritionist_profiles, nutritionist_availability,
  subscription_plans to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
revoke insert, update, delete on profiles from authenticated;
grant update (full_name, avatar_asset_id) on profiles to authenticated;
