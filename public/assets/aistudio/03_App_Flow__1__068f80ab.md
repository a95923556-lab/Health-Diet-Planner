# Health Diet Planner — User & Admin App Flow

**Document:** `03_App_Flow.md`  
**Product:** Health Diet Planner  
**Version:** 1.0  
**Purpose:** Screen-to-screen navigation, role access, forms, actions, and UI states.

---

## 1. Roles and access rules

| Role / entitlement | Entry points | Access boundaries |
|---|---|---|
| Guest | `/`, `/auth`, `/recipes`, `/recipes/:recipeId`, `/nutritionists`, `/nutritionists/:nutritionistId` | Public content only. Any save, plan, diary, or AI action requiring an account prompts sign-in. |
| User | All `/app/*` user routes plus public routes | Can access only their own private records. |
| Premium entitlement | User routes with active subscription | Unlocks configured premium features/quotas; it does not grant a new security role. |
| Nutritionist | `/nutritionist` | Verified nutritionists only; assigned clients and consented plan-review data. |
| Admin | `/admin/*` | Admin-only. Sensitive actions are audited. Admin is not automatically allowed to inspect private health records. |
| All roles / guest | `/app/pwa` | Install/offline/update help page is accessible to all visitors; do not require sign-in just to read installation guidance. |

A route guard must show a sign-in redirect for unauthenticated protected routes, an access-denied state for unauthorized roles, and an upgrade state when a feature requires Premium. After login, return the user to the originally requested route where safe.

## 2. Route and screen map

Screen names and routes must match the Stitch ZIP exactly.

| # | Stitch screen name | Desktop folder | Mobile folder | Route |
|---:|---|---|---|---|
| 01 | Public Landing Page | `01_public_landing_page_desktop` | `01_public_landing_page_mobile` | `/` |
| 02 | Account Access | `02_account_access_desktop` | `02_account_access_mobile` | `/auth` |
| 03 | Health Profile & Preferences | `03_health_profile_preferences_desktop` | `03_health_profile_preferences_mobile` | `/onboarding/profile` |
| 04 | User Dashboard | `04_user_dashboard_desktop` | `04_user_dashboard_mobile` | `/app` |
| 05 | AI Diet Plan Builder | `05_ai_diet_plan_builder_desktop` | `05_ai_diet_plan_builder_mobile` | `/app/diet-plans/create` |
| 06 | Personalized Diet Plan | `06_personalized_diet_plan_desktop` | `06_personalized_diet_plan_mobile` | `/app/diet-plans/:planId` |
| 07 | Meal Planner Calendar | `07_meal_planner_calendar_desktop` | `07_meal_planner_calendar_mobile` | `/app/meal-planner` |
| 08 | Meal Detail & Swap | `08_meal_detail_swap_desktop` | `08_meal_detail_swap_mobile` | `/app/meal-planner/meal/:mealId` |
| 09 | Recipe Explorer | `09_recipe_explorer_desktop` | `09_recipe_explorer_mobile` | `/recipes` |
| 10 | Recipe Detail | `10_recipe_detail_desktop` | `10_recipe_detail_mobile` | `/recipes/:recipeId` |
| 11 | AI Recipe Creator | `11_ai_recipe_creator_desktop` | `11_ai_recipe_creator_mobile` | `/app/ai-recipes` |
| 12 | Food Database & Search | `12_food_database_search_desktop` | `12_food_database_search_mobile` | `/app/foods` |
| 13 | AI Food Scanner | `13_ai_food_scanner_desktop` | `13_ai_food_scanner_mobile` | `/app/food-scanner` |
| 14 | Food Diary & Daily Nutrition | `14_food_diary_daily_nutrition_desktop` | `14_food_diary_daily_nutrition_mobile` | `/app/diary` |
| 15 | Progress & Goals | `15_progress_goals_desktop` | `15_progress_goals_mobile` | `/app/progress` |
| 16 | Hydration & Habits | `16_hydration_habits_desktop` | `16_hydration_habits_mobile` | `/app/hydration` |
| 17 | Grocery List & Pantry | `17_grocery_list_pantry_desktop` | `17_grocery_list_pantry_mobile` | `/app/grocery-list` |
| 18 | AI Nutrition Assistant | `18_ai_nutrition_assistant_desktop` | `18_ai_nutrition_assistant_mobile` | `/app/assistant` |
| 19 | Nutritionist Directory | `19_nutritionist_directory_desktop` | `19_nutritionist_directory_mobile` | `/nutritionists` |
| 20 | Nutritionist Profile & Request | `20_nutritionist_profile_request_desktop` | `20_nutritionist_profile_request_mobile` | `/nutritionists/:nutritionistId` |
| 21 | User Profile & Settings | `21_user_profile_settings_desktop` | `21_user_profile_settings_mobile` | `/app/settings` |
| 22 | Premium Membership & Billing | `22_premium_membership_billing_desktop` | `22_premium_membership_billing_mobile` | `/app/membership` |
| 23 | Notifications & Help Center | `23_notifications_help_center_desktop` | `23_notifications_help_center_mobile` | `/app/help` |
| 24 | Nutritionist Workspace | `24_nutritionist_workspace_desktop` | `24_nutritionist_workspace_mobile` | `/nutritionist` |
| 25 | Admin Overview | `25_admin_overview_desktop` | `25_admin_overview_mobile` | `/admin` |
| 26 | Admin Users & Roles | `26_admin_users_roles_desktop` | `26_admin_users_roles_mobile` | `/admin/users` |
| 27 | Admin Content & Food Catalog | `27_admin_content_food_catalog_desktop` | `27_admin_content_food_catalog_mobile` | `/admin/catalog` |
| 28 | Admin AI & Platform Analytics | `28_admin_ai_platform_analytics_desktop` | `28_admin_ai_platform_analytics_mobile` | `/admin/ai-analytics` |
| 29 | PWA Install, Offline & Update | `29_pwa_install_offline_update_desktop` | `29_pwa_install_offline_update_mobile` | `/app/pwa` |
| 30 | Admin Settings & Audit Log | `30_admin_settings_audit_log_desktop` | `30_admin_settings_audit_log_mobile` | `/admin/settings` |

## 3. Guest and account-access flow

```text
Public Landing Page (/)
  ├── Get Started / Create Free Account → Account Access (/auth)
  ├── Log In → Account Access (/auth)
  ├── Recipes → Recipe Explorer (/recipes)
  ├── Nutritionists → Nutritionist Directory (/nutritionists)
  └── How it works / Features → matching landing-page sections

Account Access (/auth)
  ├── Create Account → email/password validation → verification email
  ├── Sign In → session established → role-based destination
  ├── Forgot Password → reset email → secure reset flow
  └── OAuth (if enabled) → provider callback → role-based destination

First verified sign-in
  └── Onboarding incomplete → Health Profile & Preferences (/onboarding/profile)
      └── Save & finish → User Dashboard (/app)
```

### 3.1 Account states

- Loading: disable duplicate submit and show progress.
- Validation: inline field messages and focus the first invalid field.
- Verification pending: explain that email verification is required and provide resend action with cooldown.
- Auth error: show safe, non-enumerating error copy; do not reveal whether an email is registered.
- Password reset sent: confirmation message without account-existence disclosure.
- Session expired: preserve safe form draft where possible and redirect to `/auth`.

## 4. Eight-step onboarding flow — Screen 03

All steps remain within `/onboarding/profile`; store a `current_step` client state and persist partial data securely so the user can resume. Desktop and mobile must represent the same step and equivalent fields.

1. **Measurements:** age (18+), height, current weight, optional target weight, and chosen measurement system.
2. **Activity:** activity level and typical movement/exercise.
3. **Goals:** general healthy eating, routine building, weight management, strength/activity support, maintenance, or other supported non-clinical goal.
4. **Food preferences:** dietary pattern (e.g., omnivore, vegetarian, vegan), cuisines, meals per day, budget preference.
5. **Allergies & exclusions:** allergen selection, custom allergen entry, dietary restrictions, cross-contact caution acknowledgment.
6. **Safety check:** identify under-18 or high-risk medical/pregnancy/eating-disorder disclosures; block or limit automated personalized planning as appropriate and offer professional support.
7. **Units & locale:** English/Urdu, metric/imperial, kcal/kJ, timezone/region; Urdu selects RTL direction.
8. **Review:** show a clear summary and edit links; user confirms before marking onboarding complete.

Actions: Next, Back, Save for later, Add custom allergen, Save & finish. Validation must be server-side and client-side. A custom allergen cannot be silently dropped or normalized into a different allergen.

## 5. Core user flow

### 5.1 Dashboard and plan creation

```text
User Dashboard (/app)
  ├── Create a plan → AI Diet Plan Builder (/app/diet-plans/create)
  │     ├── Use profile preferences OR Customize this plan
  │     ├── Select meals/day, budget, dietary pattern, cuisines, plan focus
  │     ├── Submit → Worker validates auth/safety/quota and generates proposal
  │     ├── Loading → structured proposal / recoverable error
  │     └── Review & Save → Personalized Diet Plan (/app/diet-plans/:planId)
  ├── Current plan → Personalized Diet Plan
  ├── Meal Planner → Meal Planner Calendar (/app/meal-planner)
  ├── Recipes → Recipe Explorer (/recipes)
  ├── Food Diary → Food Diary (/app/diary)
  ├── Progress → Progress & Goals (/app/progress)
  └── Grocery preview → Grocery List & Pantry (/app/grocery-list)
```

### 5.2 Personalized plan actions

- Day selector updates the visible date/day meals.
- Meal card opens Meal Detail & Swap with a valid `mealId`.
- Edit plan returns to the builder or opens an in-context editor while preserving the plan ID.
- Swap opens the meal detail/substitution experience and updates the plan only after user confirmation.
- Activate, archive, or delete require a clear confirmation where destructive.
- Nutrition totals must recalculate from the saved item/portion snapshots; mark totals as estimates.

### 5.3 Meal planning and meal detail

```text
Meal Planner Calendar (/app/meal-planner)
  ├── Select date/day/week
  ├── Add meal → recipe/food search or AI Recipe Creator
  └── Meal card → Meal Detail & Swap (/app/meal-planner/meal/:mealId)
        ├── Log as Eaten → Food Diary (/app/diary)
        ├── Add to Grocery → Grocery List (/app/grocery-list)
        ├── Swap → candidate list → confirm → calendar updated
        └── Remove from plan → confirmation → calendar updated
```

### 5.4 Recipe discovery and creation

```text
Recipe Explorer (/recipes)
  ├── Search/filter by meal, cuisine, time, ingredient, dietary tag
  └── Recipe card → Recipe Detail (/recipes/:recipeId)
        ├── Save Recipe → authenticated user's saved list
        ├── Add to Plan → choose active plan/day/meal
        ├── Log This Meal → portion confirmation → Food Diary
        └── Add to Grocery List → ingredient selection → Grocery List

AI Recipe Creator (/app/ai-recipes)
  ├── Enter ingredients / pantry selection / constraints
  ├── Generate Suggestion → Worker AI validation and generation
  ├── Review candidate → edit ingredients/servings/instructions
  ├── Recheck allergens and nutrition estimates
  └── Save Recipe → saved recipe record (private unless published by Admin)
```

### 5.5 Food database and scanner

- Food Database `/app/foods`: search, category filters, food detail/nutrition, select portion, Add to Food Diary.
- AI Food Scanner `/app/food-scanner`: choose Photo or Barcode; photo uploads to temporary R2 bucket; Worker returns candidates and confidence; user edits item/portion; user confirms Add Reviewed Result to Diary. Cancel clears temporary media. Scanner does not silently log food.
- Barcode no-match state offers manual search or manual food entry. Show source and data freshness where available.

### 5.6 Food diary, progress, hydration, and grocery

- Food Diary `/app/diary`: add from search, recipe, plan, scanner or quick entry; edit/delete; display meal-group and daily totals.
- Progress `/app/progress`: user-selected date ranges, optional weight visibility, consistency milestones, and goals. Weight visibility can be hidden.
- Hydration `/app/hydration`: log preset/custom amount, undo recent entry, manage optional habits/reminders.
- Grocery `/app/grocery-list`: create from plan/recipe, check/uncheck, edit/delete, move to pantry, share/export where supported.

## 6. AI Nutrition Assistant flow

```text
AI Nutrition Assistant (/app/assistant)
  ├── User enters question or suggested prompt
  ├── Worker validates session, request size, quota, and safety classification
  ├── Safe general question → Workers AI → structured validated response
  ├── High-risk/medical question → bounded response + professional referral
  ├── User feedback (helpful/not helpful) → analytics metadata
  └── Optional actions (Add to Plan / Grocery List) require separate user confirmation
```

No AI response may directly alter a plan, grocery list, food diary, or user profile without a separate explicit user action.

## 7. Nutritionist discovery and consultation

```text
Nutritionist Directory (/nutritionists)
  └── View Profile → Nutritionist Profile & Request (/nutritionists/:nutritionistId)
        ├── Review verified credentials, languages, specialties, availability
        ├── Consent to share selected profile/plan data
        └── Send Request → confirmation / pending status

Nutritionist Workspace (/nutritionist)
  ├── Assigned Clients → only assigned and consented client records
  ├── Plan Reviews → open plan → Approve Plan OR Request Changes
  ├── Availability → edit available times
  └── Public Profile → update profile subject to moderation
```

The app must show request pending/accepted/declined/cancelled states and prevent access to a client before assignment/consent. Nutritionist approval is professional review, not a medical guarantee.

## 8. Premium membership and billing

- Membership `/app/membership` shows free and premium plan comparison, monthly/annual options, renewal and cancellation terms.
- Continue to Checkout calls `/api/billing/checkout`; Worker calculates price from server-side plan/provider mapping.
- After provider checkout, signed webhook updates `subscriptions`; client must not be able to set `status=active` itself.
- Show pending, active, past_due, cancelled, expired, and payment-failed states.
- Cancellation/plan changes use provider portal or Worker API and require confirmation.
- Invoices/receipts link to provider-hosted records when available; never store card PAN/CVV.

## 9. Profile, settings, notifications, and PWA

- Settings `/app/settings`: update non-sensitive profile, preferences, allergies, locale, units, privacy choices; export data; request account deletion; link to membership, help and PWA.
- Help `/app/help`: notification feed, FAQs, safety, contact support, PWA install/offline link.
- PWA `/app/pwa`: show install UI based on browser capability; iOS Add to Home Screen guidance; offline and update states. Back to App navigates to `/app`.
- Notifications must be user-scoped. Email/push delivery preferences are opt-in and locale-aware.

## 10. Admin flows

```text
Admin Overview (/admin)
  ├── Users & Roles (/admin/users)
  │     ├── Search/filter user
  │     ├── View operational account information
  │     ├── Change allowed role/status → confirmation + audit log
  │     └── Never grant role or Premium entitlement from client state
  ├── Content & Food Catalog (/admin/catalog)
  │     ├── Add/edit recipe or food
  │     ├── Verify nutrition source/provenance
  │     ├── Preview → Publish / Unpublish
  │     └── Upload media through Worker to R2
  ├── AI & Platform Analytics (/admin/ai-analytics)
  │     ├── View usage/model/latency/cost/safety trends
  │     ├── Review safety queue with redacted context
  │     ├── Change quotas/model configuration via server controls
  │     └── Never expose provider secrets in UI
  └── Admin Settings & Audit Log (/admin/settings)
        ├── Platform locale/defaults/feature flags
        ├── Connected-service status (masked, no secrets)
        └── Audit log filters and detail
```

Admin permissions must be implemented server-side and in RLS. Every role change, publication change, AI model/quota change, billing setting change, and destructive operation creates an audit event.

## 11. Global navigation

- Desktop user sidebar: Overview, Diet Plans, Meal Planner, Recipes, Food Database, Food Diary, Progress, Hydration, Grocery List, AI Assistant. Secondary navigation: Nutritionists, Membership, Settings, Help.
- Mobile user bottom navigation: Home, Plan, Discover, Diary, Profile. Less-used routes are in a clearly labeled More/menu surface.
- Nutritionist workspace navigation: Overview, Assigned Clients, Plan Reviews, Availability, Public Profile.
- Admin navigation: Overview, Users & Roles, Content & Catalog, AI & Analytics, Settings & Audit Log; moderation/safety tools may be a section or tab under relevant admin route.

## 12. Global UI states

Every data-driven screen must support:

- **Initial loading:** skeleton or progress state matching the page layout.
- **Empty:** explain why there is no content and provide a relevant next action.
- **Error:** concise explanation, safe retry, and support link for persistent failures.
- **Success:** confirm the action and show the resulting state.
- **Offline:** explain network unavailability; do not pretend writes succeeded.
- **Permission denied:** explain access limitation without exposing another user's existence or private information.
- **Partial data:** clearly mark missing/unverified nutrition data and allow correction.
- **AI in progress:** show cancellable/progress state, prevent duplicate requests, and handle model timeout/rate limit.

## 13. Accessibility, localization, and safety behavior

- All forms have explicit labels, help text, field-level errors, keyboard navigation, and focus management.
- RTL direction follows the selected locale and is persisted across routes.
- Use locale-aware date/time/number formatting and unit display.
- Allergy and safety warnings use text + icon, not color alone.
- Charts provide summary text and data-table alternatives.
- Respect reduced-motion preferences and touch target requirements.
- Medical/high-risk prompts display safe boundaries and professional referral rather than generic diet generation.
