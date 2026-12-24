# Health Diet Planner — Backend Schema & Data Security Plan

**Document:** `05_Backend_Schema.md`  
**Product:** Health Diet Planner  
**Version:** 1.0  
**Database:** Supabase PostgreSQL  
**Media:** Cloudflare R2 only (never Supabase Storage)  
**Purpose:** Planning specification; this file does not create a live Supabase project or database.

---

## 1. Schema conventions

- Use PostgreSQL `uuid` primary keys with `gen_random_uuid()` unless a table is naturally keyed by an existing auth user ID or a stable external identifier.
- Use `timestamptz` for event timestamps and `date` for calendar dates.
- Use canonical metric units in stored records: height in cm, weight in kg, quantity in g/ml where a conversion is known, energy in kcal, macro nutrients in grams, sodium in mg. Convert only at UI/API boundaries.
- Use `numeric` for nutrition values and measurements where rounding matters; do not store floating point values for authoritative totals.
- Add `created_at` and `updated_at` where appropriate. Add `updated_at` triggers consistently.
- Use snake_case table and column names exactly as written here. Frontend service types, Worker payloads, migrations, and queries must use the same names.
- Avoid storing unnecessary health data. `safety_disclosures` and `health_profiles` are sensitive and require stricter access than ordinary profile metadata.
- Premium is represented by subscription entitlement, not `profiles.role`.

## 2. Identity, profile, preference, and safety tables

### 2.1 `profiles`

| Column | Type | Rules / purpose |
|---|---|---|
| `id` | uuid PK FK → `auth.users.id` | User identity; `ON DELETE CASCADE`. |
| `display_name` | text | Optional public display name. |
| `avatar_key` | text nullable | R2 object key/reference, not a Supabase Storage URL. |
| `role` | text | Check: `user`, `nutritionist`, `admin`; default `user`; only trusted admin/server changes this field. |
| `account_status` | text | Check: `active`, `pending`, `suspended`, `deleted`; default `active`. |
| `locale` | text | BCP-47 locale, default `en`. |
| `timezone` | text | IANA timezone, default supplied by client and validated. |
| `measurement_system` | text | `metric` or `imperial`; default `metric`. |
| `energy_unit` | text | `kcal` or `kJ`; default `kcal`. |
| `currency` | char(3) nullable | ISO 4217 preference; display preference only, provider controls actual charge currency. |
| `onboarding_completed_at` | timestamptz nullable | Set after confirmation of step 8. |
| `created_at`, `updated_at` | timestamptz | Audit timestamps. |

Email remains in Supabase Auth; do not create a second writable email field in `profiles` unless an explicitly synchronized read-only projection is required.

### 2.2 `health_profiles`

| Column | Type | Rules / purpose |
|---|---|---|
| `user_id` | uuid PK FK → `profiles.id` | One row per user. |
| `age_years` | smallint | Must be 18–120 for active personalized planning; validate at onboarding. |
| `sex_for_energy_estimate` | text nullable | Optional controlled value used only if an approved calculation requires it; allow `prefer_not_to_say`. Explain why it is requested. |
| `height_cm` | numeric(6,2) nullable | Canonical height. |
| `current_weight_kg` | numeric(6,2) nullable | Canonical current weight. |
| `target_weight_kg` | numeric(6,2) nullable | Optional goal input; not a medical recommendation. |
| `activity_level` | text nullable | Controlled application value. |
| `goal_type` | text nullable | `balanced`, `weight_loss`, `weight_gain`, `muscle_building`, `maintenance`, `performance`, or approved value. |
| `calculation_method_version` | text nullable | Version of deterministic target calculation used. |
| `updated_at` | timestamptz | Timestamp. |

### 2.3 `user_preferences`

| Column | Type | Rules / purpose |
|---|---|---|
| `user_id` | uuid PK FK → `profiles.id` | Owner. |
| `dietary_pattern` | text nullable | Omnivore, vegetarian, vegan, etc.; controlled values. |
| `preferred_cuisines` | text[] | Cuisine identifiers/labels. |
| `meals_per_day` | smallint nullable | Validated supported range. |
| `budget_level` | text nullable | Controlled level; no forced currency interpretation. |
| `preferred_languages` | text[] | Initial UI locales include `en`, `ur`. |
| `nutrition_display_preferences` | jsonb | Display-only preferences; schema validated server-side. |
| `reminder_preferences` | jsonb | Opt-in reminder configuration; schema validated. |
| `updated_at` | timestamptz | Timestamp. |

### 2.4 `allergens`

| Column | Type | Rules / purpose |
|---|---|---|
| `id` | uuid PK | Identifier. |
| `name` | text unique | Canonical allergen label. |
| `slug` | text unique | Stable application key. |
| `is_major` | boolean | Catalog metadata. |
| `is_active` | boolean | Catalog status. |

### 2.5 `user_allergens`

| Column | Type | Rules / purpose |
|---|---|---|
| `id` | uuid PK | Identifier. |
| `user_id` | uuid FK → `profiles.id` | Owner. |
| `allergen_id` | uuid nullable FK → `allergens.id` | For catalog allergen. |
| `custom_name` | text nullable | For user-defined allergen; required when `allergen_id` is null. |
| `severity` | text nullable | Optional user-supplied severity, not a diagnosis. |
| `created_at` | timestamptz | Timestamp. |

Constraint: exactly one of `allergen_id` or `custom_name` must be supplied. Unique owner/catalog allergen and case-insensitive owner/custom name.

### 2.6 `dietary_restrictions`

| Column | Type | Rules / purpose |
|---|---|---|
| `id` | uuid PK | Identifier. |
| `name` | text unique | Restriction label. |
| `slug` | text unique | Stable key. |
| `restriction_type` | text | Preference, ethical, religious, intolerance, or other defined category. |

### 2.7 `user_dietary_restrictions`

Composite PK (`user_id`, `restriction_id`); `user_id` FK → `profiles.id`, `restriction_id` FK → `dietary_restrictions.id`; `notes` text nullable; `created_at` timestamptz. User-scoped only.

### 2.8 `safety_disclosures`

| Column | Type | Rules / purpose |
|---|---|---|
| `id` | uuid PK | Identifier. |
| `user_id` | uuid FK → `profiles.id` | Owner. |
| `flag_code` | text | Controlled values such as `under_18`, `pregnancy_or_breastfeeding`, `medical_condition`, `eating_disorder_concern`, `other_high_risk`. |
| `acknowledged_at` | timestamptz | Timestamp. |
| `status` | text | `active`, `resolved`, `review_required`. |

Do not collect unrestricted medical narratives in this table. Keep it private and minimize retention. Under-18 flag blocks personalized planning; other high-risk flags trigger safe limitations/referral.

## 3. Food catalog and recipe tables

### 3.1 `nutrition_sources`

| Column | Type | Rules / purpose |
|---|---|---|
| `id` | uuid PK | Identifier. |
| `provider_name` | text | Source/database name. |
| `source_url` | text nullable | Attribution or source reference. |
| `license_notes` | text nullable | Usage/redistribution terms. |
| `retrieved_at` | timestamptz nullable | Last retrieval timestamp. |
| `is_approved` | boolean | Admin-approved data source. |

### 3.2 `food_items`

| Column | Type | Rules / purpose |
|---|---|---|
| `id` | uuid PK | Identifier. |
| `source_id` | uuid nullable FK → `nutrition_sources.id` | Provenance. |
| `external_id` | text nullable | External catalog ID. |
| `name` | text | Canonical name. |
| `localized_names` | jsonb | Locale-to-label map, validated. |
| `brand_name` | text nullable | Brand where applicable. |
| `barcode` | text nullable | Indexed, not globally unique unless source confirms. |
| `category` | text nullable | Food category. |
| `serving_description` | text nullable | Display serving. |
| `energy_kcal_per_100g` | numeric(10,3) nullable | Per 100 g. |
| `protein_g_per_100g` | numeric(10,3) nullable | Per 100 g. |
| `carbohydrate_g_per_100g` | numeric(10,3) nullable | Per 100 g. |
| `fat_g_per_100g` | numeric(10,3) nullable | Per 100 g. |
| `fiber_g_per_100g` | numeric(10,3) nullable | Per 100 g. |
| `sugar_g_per_100g` | numeric(10,3) nullable | Per 100 g. |
| `saturated_fat_g_per_100g` | numeric(10,3) nullable | Per 100 g. |
| `sodium_mg_per_100g` | numeric(10,3) nullable | Per 100 g. |
| `micronutrients` | jsonb | Optional source-backed nutrients with unit metadata. |
| `allergen_ids` | — | Do not store allergen IDs as an unvalidated array; use `food_allergen_links` below. |
| `data_quality` | text | `verified`, `estimated`, `user_submitted`, `unverified`. |
| `status` | text | `draft`, `published`, `archived`. |
| `created_at`, `updated_at` | timestamptz | Timestamps. |

### 3.3 `food_allergen_links`

Composite PK (`food_id`, `allergen_id`); `food_id` FK → `food_items.id` on delete cascade; `allergen_id` FK → `allergens.id`; `source_note` text nullable. This normalized relation records known catalog allergens.

### 3.4 `food_portions`

Columns: `id` uuid PK; `food_id` FK → `food_items.id`; `label` text; `grams` numeric(10,3); `is_default` boolean; `created_at`. Index by `food_id`.

### 3.5 `food_aliases`

Columns: `id` uuid PK; `food_id` FK → `food_items.id`; `alias` text; `locale` text default `en`; unique (`food_id`, `alias`, `locale`). Used for international/local food search aliases.

### 3.6 `recipes`

| Column | Type | Rules / purpose |
|---|---|---|
| `id` | uuid PK | Identifier. |
| `slug` | text unique | Public route key. |
| `author_user_id` | uuid nullable FK → `profiles.id` | Creator/admin/nutritionist. |
| `title` | text | Recipe title. |
| `description` | text nullable | Short description. |
| `locale` | text | Primary content locale. |
| `cuisine` | text nullable | International cuisine identifier. |
| `meal_type` | text | Breakfast/lunch/dinner/snack or supported value. |
| `prep_minutes` | integer nullable | Non-negative. |
| `cook_minutes` | integer nullable | Non-negative. |
| `servings` | numeric(6,2) | Positive number. |
| `image_key` | text nullable | R2 object key. |
| `dietary_tags` | text[] | Tags such as vegan, vegetarian, gluten-free; must be source-checked. |
| `allergen_ids` | — | Do not store allergen IDs as an unvalidated array; use `recipe_allergen_links` below. |
| `nutrition_quality` | text | `verified`, `estimated`, `incomplete`. |
| `status` | text | `draft`, `review`, `published`, `archived`. |
| `is_public` | boolean | Public visibility. |
| `created_at`, `updated_at` | timestamptz | Timestamps. |

### 3.7 `recipe_ingredients`

Columns: `id` uuid PK; `recipe_id` FK → `recipes.id` on delete cascade; `food_id` uuid nullable FK → `food_items.id`; `ingredient_name_snapshot` text; `quantity` numeric(10,3); `unit` text; `grams` numeric(10,3) nullable; `sort_order` integer; `notes` text nullable. Keep snapshot name/quantity so a recipe remains readable if catalog data changes.

### 3.8 `recipe_steps`

Columns: `id` uuid PK; `recipe_id` FK → `recipes.id` on delete cascade; `step_number` integer; `instruction` text; `image_key` text nullable (R2); unique (`recipe_id`, `step_number`).

### 3.9 `recipe_allergen_links`

Composite PK (`recipe_id`, `allergen_id`); `recipe_id` FK → `recipes.id` on delete cascade; `allergen_id` FK → `allergens.id`; `source_note` text nullable. Keep cross-contact/handling cautions separate from ingredient presence; this relation must not be interpreted as a guarantee of allergen-free preparation.

### 3.10 `recipe_tags` and `recipe_tag_links`

`recipe_tags`: `id` uuid PK, `slug` text unique, `label` text, `tag_type` text.  
`recipe_tag_links`: composite PK (`recipe_id`, `tag_id`), FKs to `recipes` and `recipe_tags`.

### 3.11 `recipe_nutrition_snapshots`

Columns: `id` uuid PK; `recipe_id` FK → `recipes.id`; `serving_count` numeric(6,2); `energy_kcal` numeric(10,3) nullable; `protein_g`, `carbohydrate_g`, `fat_g`, `fiber_g` numeric(10,3) nullable; `calculation_method` text; `source_quality` text; `calculated_at` timestamptz. Each snapshot records the method/source state used for display.

## 4. Diet plans, meals, and diary

### 4.1 `diet_plans`

| Column | Type | Rules / purpose |
|---|---|---|
| `id` | uuid PK | Plan identifier used by `/app/diet-plans/:planId`. |
| `user_id` | uuid FK → `profiles.id` | Owner. |
| `title` | text | Plan display name. |
| `goal_type` | text | Matches approved goal values. |
| `status` | text | `draft`, `active`, `archived`. |
| `start_date`, `end_date` | date nullable | Plan range. |
| `daily_energy_target_kcal` | numeric(10,2) nullable | Estimate; versioned calculation. |
| `protein_target_g`, `carbohydrate_target_g`, `fat_target_g` | numeric(10,2) nullable | Estimated targets. |
| `preference_snapshot` | jsonb | Non-authoritative request snapshot for reproducibility. |
| `calculation_method_version` | text nullable | Deterministic calculation version. |
| `ai_model_id` | text nullable | Model provenance; not a secret. |
| `created_at`, `updated_at` | timestamptz | Timestamps. |

### 4.2 `diet_plan_days`

Columns: `id` uuid PK; `plan_id` FK → `diet_plans.id` on delete cascade; `day_date` date nullable; `day_index` smallint; `day_summary` text nullable; unique (`plan_id`, `day_index`).

### 4.3 `plan_meals`

Columns: `id` uuid PK; `plan_day_id` FK → `diet_plan_days.id` on delete cascade; `meal_type` text; `scheduled_time` time nullable; `recipe_id` uuid nullable FK → `recipes.id`; `title_snapshot` text; `portion_multiplier` numeric(8,3) default 1; `nutrition_snapshot` jsonb; `status` text (`planned`, `logged`, `skipped`, `swapped`); `sort_order` integer; `created_at`, `updated_at` timestamptz. User edits are explicit and persisted.

### 4.4 `food_diary_entries`

Columns: `id` uuid PK; `user_id` FK → `profiles.id`; `logged_at` timestamptz; `local_log_date` date; `meal_type` text; `source_type` text (`food`, `recipe`, `plan`, `scanner`, `manual`); `food_id` uuid nullable FK → `food_items.id`; `recipe_id` uuid nullable FK → `recipes.id`; `title_snapshot` text; `quantity` numeric(10,3); `unit` text; `grams` numeric(10,3) nullable; `energy_kcal` numeric(10,3) nullable; `protein_g`, `carbohydrate_g`, `fat_g`, `fiber_g` numeric(10,3) nullable; `estimate_quality` text; `created_at`, `updated_at` timestamptz. Use snapshots so historical diary totals do not silently change when catalog entries change.

### 4.5 `food_scan_sessions`

Columns: `id` uuid PK; `user_id` FK → `profiles.id`; `scan_type` text (`photo`, `barcode`); `temp_media_key` text nullable; `status` text (`uploaded`, `processing`, `review`, `confirmed`, `cancelled`, `failed`); `candidate_results` jsonb nullable; `model_id` text nullable; `expires_at` timestamptz nullable; `created_at` timestamptz. Do not store the photo long-term by default. The final confirmed item is recorded in `food_diary_entries`.

## 5. Progress, hydration, habits, grocery

### 5.1 `weight_entries`

Columns: `id` uuid PK; `user_id` FK → `profiles.id`; `recorded_at` timestamptz; `weight_kg` numeric(6,2); `note` text nullable; `created_at` timestamptz. Owner-only; optional and hideable.

### 5.2 `progress_goals`

Columns: `id` uuid PK; `user_id` FK → `profiles.id`; `goal_type` text; `title` text; `target_value` numeric nullable; `unit` text nullable; `start_date` date; `target_date` date nullable; `status` text (`active`, `completed`, `paused`, `archived`); `created_at`, `updated_at` timestamptz.

### 5.3 `water_logs`

Columns: `id` uuid PK; `user_id` FK → `profiles.id`; `logged_at` timestamptz; `amount_ml` numeric(10,2); `source` text nullable; `created_at` timestamptz.

### 5.4 `habit_definitions` and `habit_logs`

`habit_definitions`: `id` uuid PK; `code` text unique; `label` text; `description` text nullable; `is_active` boolean.  
`habit_logs`: `id` uuid PK; `user_id` FK → `profiles.id`; `habit_id` FK → `habit_definitions.id`; `log_date` date; `completed` boolean; `note` text nullable; unique (`user_id`, `habit_id`, `log_date`).

### 5.5 `grocery_lists`

Columns: `id` uuid PK; `user_id` FK → `profiles.id`; `diet_plan_id` uuid nullable FK → `diet_plans.id`; `name` text; `status` text (`active`, `completed`, `archived`); `created_at`, `updated_at` timestamptz.

### 5.6 `grocery_list_items`

Columns: `id` uuid PK; `list_id` FK → `grocery_lists.id` on delete cascade; `food_id` uuid nullable FK → `food_items.id`; `name_snapshot` text; `quantity` numeric nullable; `unit` text nullable; `category` text nullable; `is_checked` boolean default false; `source_recipe_id` uuid nullable FK → `recipes.id`; `sort_order` integer; `created_at`, `updated_at` timestamptz.

### 5.7 `pantry_items`

Columns: `id` uuid PK; `user_id` FK → `profiles.id`; `food_id` uuid nullable FK → `food_items.id`; `name_snapshot` text; `quantity` numeric nullable; `unit` text nullable; `expires_on` date nullable; `created_at`, `updated_at` timestamptz.

## 6. Nutritionist and consultation tables

### 6.1 `nutritionist_profiles`

`user_id` uuid PK FK → `profiles.id`; `public_name` text; `credentials` text; `license_identifier` text nullable (restricted); `license_region` text nullable; `verification_status` text (`pending`, `verified`, `rejected`, `suspended`); `bio` text nullable; `specialties` text[]; `languages` text[]; `avatar_key` text nullable (R2); `consultation_rate` numeric nullable; `rate_currency` char(3) nullable; `created_at`, `updated_at` timestamptz. Only approved public fields appear in the directory.

### 6.2 `nutritionist_availability`

Columns: `id` uuid PK; `nutritionist_user_id` FK → `profiles.id`; `starts_at`, `ends_at` timestamptz; `availability_status` text; `created_at`; constraint `ends_at > starts_at`.

### 6.3 `consultation_requests`

Columns: `id` uuid PK; `client_user_id` FK → `profiles.id`; `nutritionist_user_id` FK → `profiles.id`; `requested_at` timestamptz; `message` text nullable; `consent_scope` jsonb; `status` text (`pending`, `accepted`, `declined`, `cancelled`, `completed`); `created_at`, `updated_at` timestamptz.

### 6.4 `nutritionist_client_assignments`

Columns: `id` uuid PK; `client_user_id` FK → `profiles.id`; `nutritionist_user_id` FK → `profiles.id`; `consultation_request_id` uuid nullable FK → `consultation_requests.id`; `consent_scope` jsonb; `starts_at` timestamptz; `ends_at` timestamptz nullable; `status` text (`active`, `ended`, `revoked`); `created_at`. RLS checks current active assignment and approved consent scope.

### 6.5 `plan_reviews`

Columns: `id` uuid PK; `diet_plan_id` FK → `diet_plans.id`; `client_user_id` FK → `profiles.id`; `nutritionist_user_id` FK → `profiles.id`; `status` text (`requested`, `in_review`, `approved`, `changes_requested`); `review_notes` text nullable; `created_at`, `updated_at` timestamptz. Nutritionist access only while assignment and consent are active.

## 7. Membership and billing tables

### 7.1 `subscription_plans`

Columns: `id` uuid PK; `code` text unique (`free`, `premium_monthly`, `premium_annual`); `name` text; `billing_interval` text (`none`, `month`, `year`); `provider_price_id` text nullable; `entitlements` jsonb; `is_active` boolean; `created_at`, `updated_at` timestamptz. Prices and entitlements are server controlled.

### 7.2 `subscriptions`

Columns: `id` uuid PK; `user_id` FK → `profiles.id`; `plan_id` FK → `subscription_plans.id`; `provider` text; `provider_customer_id` text nullable; `provider_subscription_id` text nullable unique; `status` text (`trialing`, `active`, `past_due`, `cancelled`, `expired`, `incomplete`); `current_period_start`, `current_period_end` timestamptz nullable; `cancel_at_period_end` boolean; `created_at`, `updated_at` timestamptz. Only signed billing webhook/server operations change active entitlement.

### 7.3 `billing_events`

Columns: `id` uuid PK; `provider` text; `provider_event_id` text unique; `event_type` text; `received_at` timestamptz; `processed_at` timestamptz nullable; `processing_status` text; `safe_payload_summary` jsonb. Do not store full card/payment credentials or unnecessary raw payload.

## 8. AI, notifications, support, media, and administration

### 8.1 `ai_conversations`

Columns: `id` uuid PK; `user_id` FK → `profiles.id`; `title` text nullable; `locale` text; `created_at`, `updated_at` timestamptz; `deleted_at` timestamptz nullable. Owner-only.

### 8.2 `ai_messages`

Columns: `id` uuid PK; `conversation_id` FK → `ai_conversations.id` on delete cascade; `role` text (`user`, `assistant`, `system_summary`); `content` text; `model_id` text nullable; `safety_status` text; `created_at` timestamptz. Do not persist hidden system prompts or secrets. Apply retention/deletion policy and avoid retaining sensitive medical content where not required.

### 8.3 `ai_usage_events`

Columns: `id` uuid PK; `user_id` uuid nullable FK → `profiles.id`; `request_id` text unique; `endpoint` text; `model_id` text; `provider` text; `input_units` numeric nullable; `output_units` numeric nullable; `estimated_cost` numeric nullable; `latency_ms` integer nullable; `status` text; `gateway_request_id` text nullable; `created_at` timestamptz. Metadata only; no raw prompt by default.

### 8.4 `ai_safety_events`

Columns: `id` uuid PK; `user_id` uuid nullable FK → `profiles.id`; `event_type` text; `severity` text; `disposition` text; `redacted_summary` text nullable; `related_request_id` text nullable; `reviewed_by` uuid nullable FK → `profiles.id`; `reviewed_at` timestamptz nullable; `created_at` timestamptz. Strictly restricted access; redact personal information.

### 8.5 `notifications`

Columns: `id` uuid PK; `user_id` FK → `profiles.id`; `category` text; `title` text; `body` text; `action_url` text nullable; `read_at` timestamptz nullable; `created_at` timestamptz.

### 8.6 `support_tickets`

Columns: `id` uuid PK; `user_id` FK → `profiles.id` nullable for guest support; `category` text; `subject` text; `message` text; `status` text (`open`, `in_progress`, `resolved`, `closed`); `locale` text; `created_at`, `updated_at` timestamptz. Warn users not to include unnecessary medical details.

### 8.7 `media_assets`

Columns: `id` uuid PK; `owner_user_id` uuid nullable FK → `profiles.id`; `bucket_name` text; `object_key` text unique; `media_type` text; `mime_type` text; `size_bytes` bigint; `visibility` text (`public`, `private`, `temporary`); `retention_expires_at` timestamptz nullable; `created_at`, `deleted_at` timestamptz nullable. The object itself is stored only in R2. Do not store R2 credentials or sensitive public URLs here.

### 8.8 `admin_audit_logs`

Columns: `id` uuid PK; `actor_user_id` FK → `profiles.id`; `action` text; `entity_type` text; `entity_id` text nullable; `before_summary` jsonb nullable; `after_summary` jsonb nullable; `request_id` text nullable; `created_at` timestamptz. Store redacted summaries; no raw health records or secrets.

### 8.9 `platform_feature_flags`

Columns: `id` uuid PK; `flag_key` text unique; `description` text; `enabled` boolean; `targeting_rules` jsonb; `updated_by` uuid nullable FK → `profiles.id`; `updated_at` timestamptz. Do not store credentials or secret configuration here.

## 9. Relationships overview

- `auth.users` 1:1 `profiles`.
- `profiles` 1:1 `health_profiles`, `user_preferences`.
- `profiles` 1:N `user_allergens`, `user_dietary_restrictions`, `diet_plans`, `food_diary_entries`, `weight_entries`, `water_logs`, `habit_logs`, `grocery_lists`, `pantry_items`, `notifications`, AI conversations, subscriptions, and media assets.
- `diet_plans` 1:N `diet_plan_days`; `diet_plan_days` 1:N `plan_meals`.
- `recipes` 1:N `recipe_ingredients`, `recipe_steps`, and nutrition snapshots.
- `food_items` 1:N `food_portions`, `food_aliases`, `food_allergen_links`, and recipe ingredients.
- `recipes` 1:N `recipe_allergen_links`.
- `nutritionist_profiles` 1:1 with a nutritionist `profiles` row.
- `consultation_requests` and `nutritionist_client_assignments` connect client and nutritionist `profiles` rows.
- `plan_reviews` connect a diet plan, client, and reviewing nutritionist.
- `subscription_plans` 1:N `subscriptions`; `subscriptions` 1:N provider billing events via provider IDs/webhook processing.
- `grocery_lists` 1:N `grocery_list_items`.
- `ai_conversations` 1:N `ai_messages`.

## 10. Indexes and constraints

At minimum, add:

- `profiles(role)`, `profiles(account_status)`.
- `diet_plans(user_id, status, updated_at DESC)`.
- `diet_plan_days(plan_id, day_index)`.
- `plan_meals(plan_day_id, sort_order)`.
- `food_diary_entries(user_id, local_log_date, logged_at)`.
- `food_items(barcode)` partial index where barcode is not null; full-text/search index over name and aliases.
- `recipes(status, is_public, cuisine, meal_type)` plus full-text search on published recipe titles/descriptions.
- `recipe_ingredients(recipe_id, sort_order)` and `recipe_ingredients(food_id)`.
- `food_allergen_links(allergen_id)` and `recipe_allergen_links(allergen_id)`.
- `weight_entries(user_id, recorded_at DESC)`, `water_logs(user_id, logged_at DESC)`, `habit_logs(user_id, log_date)`.
- `grocery_lists(user_id, status)` and `grocery_list_items(list_id, is_checked)`.
- `nutritionist_profiles(verification_status)` and directory search fields.
- `nutritionist_client_assignments(client_user_id, nutritionist_user_id, status)`.
- `subscriptions(user_id, status)` and unique provider subscription/customer identifiers where available.
- `ai_usage_events(user_id, created_at DESC)`, `ai_safety_events(created_at DESC, severity)`.
- `notifications(user_id, read_at, created_at DESC)`.
- `admin_audit_logs(actor_user_id, created_at DESC)`.
- Unique provider webhook event ID and request IDs for idempotency.

Use check constraints for non-negative amounts, valid status values, date ranges, servings, and exactly-one-of nullable selector patterns. Normalize tags/relations where filtering or security requires it; use `jsonb` for versioned preference snapshots and flexible display configuration, not as a substitute for relational ownership.

## 11. RLS and authorization matrix

Enable RLS on every exposed application table. Revoke default grants where necessary and grant only the specific operations needed by `anon` and `authenticated`. Write separate SELECT/INSERT/UPDATE/DELETE policies with explicit roles, and create pgTAP tests for allowed and denied cases.

| Table group | Guest (`anon`) | Owner (`authenticated`) | Assigned nutritionist | Admin |
|---|---|---|---|---|
| Public profiles/nutritionist directory projection | Read approved public fields only | Read approved public fields | Read public fields | Manage via audited admin operations |
| `profiles` | No access | Read/update own safe profile fields; role/status cannot be changed by owner | Read minimum assigned-client fields only if consented | Operational fields only by default; no blanket health access |
| `health_profiles`, `safety_disclosures`, `user_allergens`, user restrictions | No access | Own rows only | Minimum relevant fields only with active assignment + explicit scope | No default access; audited break-glass policy only if law/policy requires |
| `user_preferences` | No access | Own rows | Only consented planning preferences | No blanket access |
| Published recipes, public tags, public food catalog | Read published rows | Read published rows | Read published rows | CRUD/publish through admin path |
| Draft recipes/food catalog | No access | Own private draft only if user-authored feature is enabled | Own draft or assigned task only | Full catalog moderation via admin policies |
| Plans, plan days, plan meals | No access | Own rows | Assigned and consented client plans only | No default health-content access; operational metadata only |
| Diary, weight, water, habit logs | No access | Own rows | No access by default; explicit consent scope only when needed | No default access |
| Grocery/pantry | No access | Own rows | No access | No access except aggregated metrics |
| Nutritionist profile/availability | Read approved public fields | Read approved public fields | Manage own pending/verified profile and availability | Verify/moderate profile |
| Consultation/assignment/reviews | No access | Create/read own client-side requests and assignments | Read/manage assigned records only | Operational metadata and dispute handling with audit |
| Subscription | No access | Read own subscription metadata | No access | Billing support metadata; no card credentials |
| AI conversations/messages | No access | Own conversations | No access unless explicitly shared by user | Safety-review access only to redacted excerpts when required |
| AI usage/safety events | No access | Read own limited quota/history summary | No access | Aggregated usage; restricted safety queue with redaction/audit |
| Notifications/support tickets | No access | Own rows | Own rows where applicable | Support access to ticket, not unrelated health records |
| Media metadata | No access | Own media | Public profile media / assigned permitted media | Manage public catalog media; private file access only audited and authorized |
| Admin audit/settings/flags | No access | No access | No access | Admin-only; privileged writes audited |

### 11.1 RLS implementation rules

- Use `auth.uid()` to scope owner records.
- Keep role/entitlement helpers in a non-exposed schema where feasible; if using `SECURITY DEFINER`, pin `search_path`, schema-qualify references, and review callable exposure carefully.
- Do not trust role claims supplied by the browser. Validate trusted role state server-side and enforce RLS.
- Nutritionist access requires an active assignment row and the client's current consent scope.
- Premium entitlements must be derived from verified subscription state; clients cannot write subscription rows.
- Admin actions use server-side authorization and audit events. Do not make broad admin read policies on `health_profiles` or diaries by default.
- Include negative RLS tests proving User A cannot read or mutate User B's records.

## 12. Database functions and triggers

Recommended database-side helpers/triggers:

1. `handle_new_user()` — create a default `profiles` row and `user_preferences` row after Supabase Auth signup. Do not assign privileged roles.
2. `set_updated_at()` — shared trigger function for `updated_at` columns.
3. `private.current_app_role()` — trusted role lookup for policy logic if needed; keep in private schema and pin `search_path` if security definer.
4. `private.has_active_premium(user_id)` — entitlement check from verified subscription rows; read-only helper with carefully reviewed privileges.
5. `private.is_active_nutritionist_assignment(client_user_id, nutritionist_user_id)` — checks active assignment and consent. Keep the function minimal and test it.
6. RPC/transaction helpers only where atomicity is necessary, e.g. `confirm_food_diary_entry()` or `swap_plan_meal()`; validate ownership inside the transaction.
7. Search indexes/functions for food and recipe catalog queries.

Do not implement AI generation inside SQL triggers. AI orchestration belongs in Cloudflare Workers.

## 13. Cloudflare R2 buckets and media permissions

### 13.1 Buckets

| Bucket | Purpose | Access |
|---|---|---|
| `health-diet-planner-public` | Published recipe/editorial images and approved public nutritionist profile images | Public read through custom domain; writes/deletes only via authorized Worker/admin. |
| `health-diet-planner-private` | User-private uploads and restricted files | No public bucket access; Worker checks owner/assignment before streaming. |
| `health-diet-planner-ai-temp` | Temporary food scanner uploads | Worker-only access; short lifecycle TTL; delete after inference/review window. |

### 13.2 Upload and media rules

- Browser → Cloudflare Worker `/api/upload` → R2.
- Worker validates user JWT, role, ownership, content type, magic bytes, file size, quotas, and allowed destination.
- Resize/compress images where suitable; limit video size/type if video is enabled.
- Generate object keys on the server; never accept arbitrary bucket/key from client.
- Save only metadata/key in `media_assets`.
- Public display uses an R2 custom domain; `r2.dev` is testing only.
- Private reads go through Worker authorization; do not expose private object URLs.
- Supabase Storage is prohibited for this project.

## 14. Migration and database QA sequence

1. Create baseline extensions, private helper schema, enums/checks, and common timestamp function.
2. Create identity/profile and preference/safety tables.
3. Create food sources/catalog and recipe tables.
4. Create plans, meals, logs, progress, hydration, habits, grocery/pantry tables.
5. Create nutritionist/consultation tables.
6. Create subscription/billing metadata tables.
7. Create AI, notification, support, media, and admin tables.
8. Add foreign keys, indexes, constraints, and triggers.
9. Enable RLS and set grants for every exposed table in the same migration set.
10. Add per-operation policies and pgTAP allow/deny tests.
11. Test all roles and cross-user isolation; verify nutritionist consent boundaries and admin limits.
12. Seed catalog taxonomies, allergen/restriction values, subscription plan codes, and public demo recipes only after licensing/source review.
13. Reconcile actual frontend query contracts against table/column names before production data migration.

This document is a planning schema only. Creating a Supabase project, database, policies, or R2 buckets happens later through the approved project workflow.
