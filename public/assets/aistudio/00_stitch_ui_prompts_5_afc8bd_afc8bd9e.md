# Health Diet Planner — Stitch UI Screen Prompts

## Instructions for Stitch (Read First)

Design and generate the complete UI for **Health Diet Planner**, a premium, worldwide AI-powered nutrition, recipe, and diet-planning platform.

1. Create **no more than 30 screens total**. The screen list below contains 30 screens; do not invent extra screens. A mobile layout and its corresponding desktop layout count as **one screen**, not two.
2. Work in batches of **five screens at a time**. Start with Screens 01–05. After each batch, ask only: **“Agli 5 screens bana doon?”** Do not ask technical or product questions. When the user replies **“HAAN”**, create the next five screens. Continue until all 30 screens are complete.
3. Follow the screen names, roles, routes, content, and interactions in this file. Do not rename screens or add unlisted routes.
4. Design both desktop and mobile versions for every screen. Use responsive behavior appropriate to each screen; do not simply shrink the desktop canvas.
5. Maintain one consistent design system across the entire product. Reuse components, spacing, typography, color tokens, icon style, and interaction patterns.
6. Use realistic, polished sample content and data. Avoid lorem ipsum, generic placeholder text, fake medical claims, and arbitrary empty charts.
7. Create a high-fidelity, production-style interface. Include the states specified for each screen: default, loading, empty, error, success, disabled, and permission-denied where relevant.
8. Use accessible contrast, readable type, clear focus states, descriptive labels, and touch targets of at least 44 × 44 px.
9. The product's default interface language is **English**. Make layouts localization-ready for future languages and right-to-left direction, but do not add untranslated or mixed-language UI copy. Use region-neutral English wording.
10. Support worldwide users: provide locale-aware date, time, number, currency, and measurement preferences. Show metric/imperial and kcal/kJ options where relevant. Do not assume that every user lives in the United States or Pakistan.
11. This is a **nutrition and wellness support product**, not a medical diagnosis or treatment service. Clearly mark calculations and AI food-photo results as estimates. Never promise weight-loss results or present AI output as medical advice. Provide visible safety guidance for users with medical conditions, pregnancy/breastfeeding, eating-disorder concerns, or other needs requiring qualified professional advice.
12. Allergy and dietary restrictions must be prominent in relevant flows. Never imply that a recipe is guaranteed free of cross-contact or trace allergens.
13. AI actions should look transparent and controllable: show what information is being used, allow review/editing before saving, display estimated results and limitations, and provide retry/cancel/error states.
14. For the PWA, include an install experience, offline state, update-available state, and app icon concept within **Screen 29**. Do not count app icon variations as separate screens.
15. Include a polished responsive design for the public site, authenticated user app, nutritionist workspace, and admin console. Role-specific navigation and access states must be visually clear.
16. Keep the UI implementable in React + TypeScript. Prefer reusable components and clear component boundaries. Export all screens and assets in a clean, usable UI code ZIP.
17. Do not build a new visual direction after the first batch. The approved design system must carry through all later batches.

---

## Project Overview

**Product name:** Health Diet Planner  
**Product category:** AI-powered nutrition, recipe discovery, personalized meal planning, and wellness tracking  
**Market:** Worldwide / international audience  
**Primary language:** English  
**Localization direction:** Internationalization-ready; future language and RTL support  
**Platforms:** Responsive web app and installable PWA  
**User roles:** Guest, registered user, premium user, verified nutritionist, administrator  
**Business model:** Freemium, with configurable premium subscription plans and optional nutritionist services  

### Product purpose

Help adults make informed everyday nutrition choices through personalized meal plans, a global recipe library, food and nutrient lookup, meal logging, progress tracking, grocery planning, and an AI nutrition assistant. The experience should feel trustworthy, encouraging, practical, and premium—not clinical, judgmental, or focused on unrealistic body ideals.

### Core product principles

- Personalization should be understandable: explain which profile preferences and goals influence a recommendation.
- Users remain in control: they can edit, swap, reject, or regenerate suggested meals and recipes.
- Nutrition figures are estimates unless sourced from a verified data record; show serving size and data context.
- AI food-photo recognition is an estimate, not a laboratory measurement. Let users correct the food and portion before logging.
- Respect allergies, intolerances, and dietary preferences throughout search, recipes, meal plans, and grocery lists.
- Avoid shame-based language, extreme restriction, guaranteed outcomes, or before/after body imagery.
- Give users clear privacy controls for sensitive profile and nutrition data.

### Primary user journeys

1. Guest discovers the platform, understands its value, and creates an account.
2. New user completes a health and preference profile, selects units and goals, and receives a personalized plan suggestion.
3. User reviews a plan, edits meals, adds food, tracks daily nutrition, and monitors progress.
4. User discovers recipes, generates a recipe with AI, checks food nutrition, and builds a shopping list.
5. User asks the AI Nutrition Assistant general nutrition questions and receives cautious, practical guidance.
6. User can discover a verified nutritionist and submit a consultation request.
7. Nutritionist reviews assigned clients and diet-plan requests in a dedicated workspace.
8. Admin manages users, recipes, food catalog, nutritionists, subscription settings, AI usage, and platform analytics.

---

## Global Design Direction

### Visual concept

Create a premium wellness SaaS aesthetic: calm, confident, warm, fresh, and highly usable. Blend editorial food photography with a clean, data-rich product interface. Use generous whitespace, subtle surfaces, clear hierarchy, and restrained motion. Avoid a generic hospital/medical dashboard appearance.

### Color tokens

Use these exact starting tokens consistently. Tints may be derived for hover, selected, and chart states.

| Token | Hex | Use |
|---|---|---|
| Primary / Forest | `#176B4D` | Primary actions, selected navigation, key brand moments |
| Primary Dark | `#104B38` | Hover states, dark brand surfaces, strong headings on light areas |
| Primary Soft | `#E7F4ED` | Selected chips, subtle callouts, wellness cards |
| Accent / Lime | `#C7E98B` | Small highlights, progress accents, positive emphasis; do not overuse |
| App Background | `#F6F8F6` | Main application canvas |
| Surface | `#FFFFFF` | Cards, panels, modals |
| Surface Muted | `#EEF3EF` | Secondary containers and input backgrounds |
| Text Primary | `#192820` | Headings and primary content |
| Text Secondary | `#64736A` | Supporting text, labels, metadata |
| Border | `#E1E9E3` | Dividers, card borders, input outlines |
| Success | `#23845B` | Confirmed success and positive feedback |
| Warning | `#B7791F` | Cautions and review-needed states |
| Error | `#C34D4D` | Errors, destructive actions, allergy warnings |
| Info | `#3C78A8` | Neutral information and help states |

Use color as a supplement to text and icons, never as the only signal. Ensure accessible foreground/background contrast.

### Typography

- **Headings:** Manrope, weight 600–700.
- **Body/UI:** Inter, weight 400–600.
- **Numbers:** use tabular numerals for calories, macros, dates, and dashboard statistics.
- Use a clear type scale: 32–40 px page hero, 24–28 px page heading, 18–20 px section heading, 14–16 px body, 12–13 px helper/metadata. Adjust responsively without making mobile text too small.

### Layout and spacing

- Desktop app: centered fluid content, maximum content width around 1440 px; persistent left sidebar around 248 px; top utility bar where needed.
- Desktop marketing pages: editorial grid with a clear hero, strong photography, and readable content width.
- Mobile: single-column layouts; compact top bar; bottom navigation for the user's most-used destinations; use sheets/drawers for filters and quick actions.
- Use an 8 px spacing rhythm (4 px for fine adjustments). Cards should have consistent internal padding.
- Card radius: 16 px; large panels: 20–24 px; buttons and inputs: 10–12 px; pills: fully rounded.
- Borders are subtle; shadows are soft and rare. Avoid heavy gradients, glassmorphism, and excessive floating cards.

### Components

- Primary button: forest green fill, white text, clear hover/pressed/disabled states.
- Secondary button: white or muted surface with border.
- Tertiary action: text button with icon where appropriate.
- Inputs: visible label, optional helper text, clear focus ring, validation message, and accessible error state.
- Cards: consistent header, content, optional footer action, and predictable spacing.
- Chips: filters, dietary preferences, status labels, and selected values.
- Charts: restrained, readable axes and legends; never rely only on color to differentiate series.
- Dialogs: clear title, purpose, primary action, and cancel/close action.
- Toasts: concise confirmation or error with a next step where relevant.
- Tables: readable on desktop; become stacked data rows or carefully designed horizontal-scroll tables on mobile.

### Iconography and imagery

- Use one consistent rounded-line icon family (Lucide-style). Keep stroke width consistent; do not mix emoji with interface icons.
- Use high-quality, realistic, appetizing, diverse food photography with natural light and accurate portions. Show a broad range of cuisines and ingredients from different regions.
- Use human lifestyle photography sparingly and inclusively. Do not use body-shaming imagery, exaggerated physique imagery, or unrealistic transformation photos.
- Use custom illustrations only for empty states, onboarding support, AI loading, and PWA states; keep them in the same brand palette.
- Do not use copyrighted brand logos or unverified third-party logos as if they were partners.

### Navigation model

**User app desktop sidebar:** Overview, Diet Plans, Meal Planner, Recipes, Food Database, Food Diary, Progress, Hydration, Grocery List, AI Assistant. Secondary entries: Nutritionists, Membership, Settings, Help.  
**User app mobile navigation:** Home, Plan, Discover, Diary, Profile. Less-used destinations go in a clearly labeled More menu.  
**Nutritionist workspace:** Overview, Clients, Plan Reviews, Availability, Profile.  
**Admin console:** Overview, Users, Content & Food Catalog, Nutritionists, Subscriptions, AI & Analytics, Settings & Audit Log.  

### Responsive behavior

- Every screen must be designed at desktop (1440 px wide) and mobile (390 px wide) reference sizes, with sensible tablet behavior.
- Preserve the same information hierarchy across breakpoints, but adapt controls and composition rather than scaling down.
- Desktop sidebars collapse to a drawer on tablet/mobile. On mobile, use bottom navigation for core user destinations.
- Multi-column dashboards become stacked cards; charts retain labels and a legible touch-friendly tooltip.
- Tables become mobile cards or horizontal-scroll regions with clear row labels.
- Filters become a mobile bottom sheet; modals become full-height or near-full-height sheets when appropriate.
- Avoid horizontal overflow, clipped labels, tiny tap targets, and sticky elements that cover content.

---

## Screens Table

| # | Final screen name | Role | Route | Purpose |
|---:|---|---|---|---|
| 01 | Public Landing Page | Guest | `/` | Explain the platform and drive account creation |
| 02 | Account Access | Guest / User | `/auth` | Sign up, sign in, password recovery, verification states |
| 03 | Health Profile & Preferences | User | `/onboarding/profile` | Collect the information needed to personalize recommendations |
| 04 | User Dashboard | User / Premium | `/app` | Give a helpful daily overview and clear next actions |
| 05 | AI Diet Plan Builder | User | `/app/diet-plans/create` | Set goals and preferences for a personalized plan |
| 06 | Personalized Diet Plan | User / Premium | `/app/diet-plans/:planId` | Review daily/weekly plan, nutrition targets, and adjustments |
| 07 | Meal Planner Calendar | User | `/app/meal-planner` | Plan meals across a day or week |
| 08 | Meal Detail & Swap | User | `/app/meal-planner/meal/:mealId` | Inspect a meal, portions, nutrition, and substitutions |
| 09 | Recipe Explorer | Guest / User | `/recipes` | Discover and filter a global recipe library |
| 10 | Recipe Detail | Guest / User | `/recipes/:recipeId` | View recipe instructions and nutrition information |
| 11 | AI Recipe Creator | User / Premium | `/app/ai-recipes` | Generate and save recipes from goals and available ingredients |
| 12 | Food Database & Search | User | `/app/foods` | Search foods and inspect nutrition data |
| 13 | AI Food Scanner | User | `/app/food-scanner` | Identify foods from a photo or barcode and review estimates |
| 14 | Food Diary & Daily Nutrition | User | `/app/diary` | Log meals and understand daily intake |
| 15 | Progress & Goals | User | `/app/progress` | Track trends and review non-judgmental progress |
| 16 | Hydration & Habits | User | `/app/hydration` | Log water and optional healthy habits |
| 17 | Grocery List & Pantry | User | `/app/grocery-list` | Turn meals into an editable shopping list |
| 18 | AI Nutrition Assistant | User | `/app/assistant` | Ask general nutrition questions with safe AI guidance |
| 19 | Nutritionist Directory | User | `/nutritionists` | Find verified nutrition professionals |
| 20 | Nutritionist Profile & Request | User | `/nutritionists/:nutritionistId` | Review credentials and submit a consultation request |
| 21 | User Profile & Settings | User | `/app/settings` | Manage account, preferences, privacy, locale, and units |
| 22 | Premium Membership & Billing | User | `/app/membership` | Compare membership benefits and manage subscription |
| 23 | Notifications & Help Center | User / Guest | `/app/help` | Review notifications, FAQs, and support options |
| 24 | Nutritionist Workspace | Nutritionist | `/nutritionist` | Manage assigned clients and plan-review tasks |
| 25 | Admin Overview | Admin | `/admin` | Monitor overall platform health and key activity |
| 26 | Admin Users & Roles | Admin | `/admin/users` | Manage accounts, roles, status, and access |
| 27 | Admin Content & Food Catalog | Admin | `/admin/catalog` | Manage recipes, foods, nutrition records, and editorial content |
| 28 | Admin AI & Platform Analytics | Admin | `/admin/ai-analytics` | Monitor AI usage, quality signals, and platform analytics |
| 29 | PWA Install, Offline & Update | All roles | `/app/pwa` | Explain installation and show offline/update experiences |
| 30 | Admin Settings & Audit Log | Admin | `/admin/settings` | Manage safe platform configuration and review administrative activity |

---

# Detailed Screen Specifications

## Screen 01 — Public Landing Page

**Route:** `/`  
**Role:** Guest

### Desktop layout
- Premium top navigation with Health Diet Planner wordmark, links (How It Works, Recipes, Features, Nutritionists), Log In, and primary Get Started CTA.
- Hero: strong headline such as **“A healthier routine, planned around you.”** Supporting copy that explains personalized meal planning, recipes, and nutrition tracking without promising outcomes.
- Hero visual: elegant product dashboard preview paired with appetizing, diverse food photography. Avoid fake medical metrics.
- Trust/value strip: Personal meal plans, flexible recipes, progress insights, and privacy-conscious design. Do not invent certifications or user counts.
- Feature sections: AI-assisted meal planning, global recipe discovery, food diary, smart grocery list, and nutrition assistant.
- “How it works” three-step section: Set preferences → Explore your plan → Track and adjust.
- Recipe inspiration grid with varied international cuisines.
- Premium teaser with Free and Premium comparison summary.
- Nutritionist support teaser with a link to discover verified professionals.
- FAQ accordion, final CTA, and comprehensive footer (About, Contact, Privacy, Terms, Safety note, social links as neutral placeholders).

### Mobile layout
- Compact header with wordmark and menu; primary CTA visible in hero.
- Stack hero text and imagery; avoid a tiny dashboard screenshot.
- Horizontal-scroll feature cards only where it improves browsing; otherwise use stacked sections.
- Sticky bottom CTA may appear only when it does not obscure content.

### Required states/interactions
- Navigation menu open/closed.
- Get Started and Log In navigation.
- FAQ expanded/collapsed.
- Recipe card opens recipe detail.
- Loading and image-failure placeholders that preserve layout.

## Screen 02 — Account Access

**Route:** `/auth`  
**Role:** Guest / User

### Layout and content
- A clean split desktop layout: branded welcome panel with food/lifestyle visual on one side and a focused authentication card on the other. Mobile uses one column.
- Tabs or clear segmented switch for Create Account and Sign In.
- Sign-up fields: name, email, password, confirm password; required consent checkbox linking to Terms and Privacy.
- Sign-in fields: email, password, remember-me option, forgot-password link.
- Optional social sign-in button area, clearly marked as configurable; do not imply a provider is connected unless implemented.
- Email verification notice and resend action.
- Password reset request and confirmation state.
- Friendly validation, password visibility toggle, password strength hint, loading state, rate-limit/error state.
- Provide a short safety/privacy note explaining that health profile details are collected only after account creation and should be entered accurately.

## Screen 03 — Health Profile & Preferences

**Route:** `/onboarding/profile`  
**Role:** Authenticated User

### Layout and content
- Multi-step onboarding wizard presented as one coherent screen with a clear progress indicator and Back / Continue controls.
- Steps within this screen:
  1. Basics: date of birth or age, optional gender field with inclusive “prefer not to say,” country/region, and preferred language placeholder for future localization.
  2. Measurements: height and current weight with metric/imperial toggle; clear unit labels and conversion-safe input.
  3. Activity and routine: activity level, typical daily routine, optional exercise frequency.
  4. Goals: general healthy eating, weight management, muscle/strength support, sport/activity support, or build a consistent routine. Avoid extreme/rapid weight-loss choices.
  5. Food preferences: omnivore, vegetarian, vegan, pescatarian, and custom preference tags; cuisine preferences.
  6. Allergies and intolerances: common allergens plus custom entry; show a prominent caution that the platform cannot guarantee absence of cross-contact.
  7. Health and safety context: optional dietary restrictions and a plain-language safety prompt for pregnancy/breastfeeding, relevant medical conditions, eating-disorder concerns, or users under 18 to seek qualified professional guidance before personalized plans. Do not request diagnosis details beyond what is necessary for safe routing.
  8. Units and targets preference: kcal/kJ, cm/kg or ft/in/lb, water unit, time zone, and preferred week start day.
- Explain why key data is requested; fields should be skippable when optional.
- End with a concise review summary and edit links before saving.

### Required states/interactions
- Step validation, back/next, save-and-resume, optional skip, and completion.
- Invalid age/measurement values and unit conversion states.
- Allergy selection confirmation.
- Safety interstitial when answers indicate the user should not receive an automated personalized plan.
- Success state leading to User Dashboard.

## Screen 04 — User Dashboard

**Route:** `/app`  
**Role:** User / Premium

### Desktop layout
- App shell with persistent left sidebar, top bar containing greeting, date, notifications, profile menu, and a unit-aware quick-add action.
- Welcome area with a calm daily message and primary actions: View My Plan, Log Food, Ask AI.
- “Today at a glance” cards: calorie estimate/target, protein, carbs, fats, water, and plan completion. Clearly label targets as estimates and allow users to hide calorie-focused widgets.
- Today’s meal timeline with breakfast/lunch/dinner/snacks, logged status, meal photos, portions, and quick actions.
- Daily nutrition progress visualization with clear units and accessible legend.
- Weekly habit/progress mini-chart without judgmental red/green body scoring.
- Recommended recipe card based on stated preferences, with “Why this?” explanation.
- Shopping list preview and upcoming meal-plan preview.
- AI assistant shortcut and a discreet safety reminder in help area.

### Mobile layout
- Compact app header and greeting; daily summary cards in a swipeable row or tidy two-column grid.
- Main content order: next meal, quick logging, daily nutrition, water, recommendations.
- Bottom navigation: Home, Plan, Discover, Diary, Profile.

### Required states/interactions
- First-time empty dashboard with steps to create a plan.
- Returning-user populated dashboard.
- Data loading skeletons and temporary service error.
- Quick add opens food logging/scanner flow.
- Goal progress can be hidden or personalized in settings.

## Screen 05 — AI Diet Plan Builder

**Route:** `/app/diet-plans/create`  
**Role:** User

### Layout and content
- A guided plan setup wizard with clear steps, progress, and back/continue controls.
- Summarize existing profile information and allow users to edit it without leaving the flow.
- Inputs: goal, preferred plan duration (7, 14, or 30 days), meals per day, cooking time, budget preference, cuisine preferences, dietary pattern, allergies/intolerances, ingredients to avoid, and preferred meal schedule.
- Allow “Use my profile preferences” and “Customize this plan.”
- Ask whether the user prefers calorie/macronutrient visibility or a habit/portion-focused experience.
- Show how the AI uses the user's information in a compact “Your plan is based on” summary.
- Before generation, show a review panel with all selected constraints and a clear Generate My Plan button.
- Use a non-diagnostic notice: automated plans are general wellness guidance and not a substitute for a registered dietitian or healthcare professional.

### Required states/interactions
- Validation of required preferences.
- Allergy conflict warning and confirmation.
- Disabled generation when the profile indicates a professional review is needed.
- AI generation progress with meaningful steps (reviewing preferences, arranging meals, checking constraints) but no fabricated percentage certainty.
- Retry and safe error state.

## Screen 06 — Personalized Diet Plan

**Route:** `/app/diet-plans/:planId`  
**Role:** User / Premium

### Desktop layout
- Plan header with plan name, goal, date range, status, and actions: Edit Preferences, Regenerate, Export PDF, Save.
- Overview panel with estimated daily energy range/target and macro distribution where enabled; explain that figures are estimates.
- Week/day selector with clear selected state.
- Meal cards grouped by daypart, each showing meal name, image, serving size, estimated calories/macros, prep time, and swap/edit controls.
- Daily and weekly nutrition summaries with accessible charts and textual summaries.
- “Why these meals?” panel summarizing cuisine, time, budget, and preference matches.
- Constraint panel listing excluded allergens/ingredients and a reminder to check packaging and cross-contact information.
- Plan adjustment controls: change serving size, replace meal, mark unavailable ingredient, regenerate a day (confirmation required).

### Mobile layout
- Plan summary at top; horizontal day selector; stacked meal cards with prominent meal action buttons.
- Keep nutrition summary accessible without overwhelming the screen.

### Required states/interactions
- Plan loading, plan unavailable, no plan created, generation failed.
- Meal swap picker and confirmation.
- Regeneration confirmation explaining that edited meals may change.
- Export success/failure state.

## Screen 07 — Meal Planner Calendar

**Route:** `/app/meal-planner`  
**Role:** User

### Layout and content
- Header with week navigation, Today shortcut, calendar/list toggle, and Add Meal button.
- Weekly calendar grid on desktop with Breakfast, Lunch, Dinner, and Snacks; display planned meal thumbnails and short labels.
- Mobile defaults to one selected day with horizontal day strip and stacked meal slots.
- Each slot supports add recipe, search food, create custom meal, or select from the current diet plan.
- Side summary on desktop: planned meals, approximate daily nutrition, and unfilled slots.
- Filters for plan, daypart, cuisine, and dietary preference.
- Clear distinction between planned and actually logged meals.

### Required states/interactions
- Empty week/day, meal added, meal moved, conflict confirmation, and offline edits pending state.
- Drag-and-drop on desktop with accessible move controls; mobile uses Move to day/slot menu.
- Do not show a successful cloud-save state while offline.

## Screen 08 — Meal Detail & Swap

**Route:** `/app/meal-planner/meal/:mealId`  
**Role:** User

### Layout and content
- Meal detail view with photo, meal name, daypart, planned date/time, serving size, ingredients, preparation steps, and estimated nutrition.
- Actions: Log as eaten, Edit serving, Replace meal, Move meal, Remove from plan, Add ingredients to grocery list.
- Replacement panel with matched alternatives and a short explanation of why each option fits the user's preferences.
- Allergy/dietary compatibility indicators, with caveat to verify ingredient labels and cross-contact.
- On mobile, present as a full-height detail sheet or dedicated page with a sticky action footer.

### Required states/interactions
- Unsaved edits, save confirmation, replacement results loading, no alternatives, and replacement failure.
- Confirmation before removing or replacing a meal.

## Screen 09 — Recipe Explorer

**Route:** `/recipes`  
**Role:** Guest / User

### Layout and content
- Recipe discovery header with search input and concise introduction.
- Featured recipe/editorial banner using real-feeling food photography.
- Filter bar: meal type, cuisine/region, dietary pattern, allergens, prep time, budget, ingredient, and nutrition range.
- Sort controls: relevance, newest, preparation time, and popularity only if backed by real data; do not invent ratings or popularity counts.
- Responsive recipe grid with image, title, cuisine, prep time, servings, dietary tags, and favorite action.
- “Explore by meal” and “Explore by cuisine” collections.
- Guest users can browse; save/favorite actions prompt sign-in without blocking discovery.

### Required states/interactions
- Search loading, no results, filters active, clear filters, image load failure.
- Allergy filters persist visibly and remain easy to review.

## Screen 10 — Recipe Detail

**Route:** `/recipes/:recipeId`  
**Role:** Guest / User

### Layout and content
- Large editorial food image, recipe title, cuisine, preparation/cooking time, difficulty, servings, and author/source attribution area (use neutral sample attribution; do not fabricate endorsements).
- Estimated nutrition panel per serving and serving adjustment control.
- Ingredients checklist with quantity scaling and Add to Grocery List action for signed-in users.
- Step-by-step cooking instructions with numbered steps and optional process images.
- Dietary tags and allergen notes; warn users to verify product labels and kitchen cross-contact.
- Substitution ideas and related recipes.
- Actions: Save Recipe, Add to Meal Plan, Log This Meal, Share.
- Clear data/source note if nutrition information is estimated.

### Required states/interactions
- Guest action prompts, favorite saved/removed, serving adjustment, grocery-list success, share copied, and unavailable recipe state.

## Screen 11 — AI Recipe Creator

**Route:** `/app/ai-recipes`  
**Role:** User / Premium

### Layout and content
- AI recipe generation workspace with two-column desktop layout: form on left, preview/results on right; mobile stacks form then results.
- Inputs: available ingredients, ingredients to avoid, cuisine preference, meal type, servings, prep time, cooking skill, equipment, dietary pattern, allergy profile, and optional nutrition preference.
- Option to start from “What's in my kitchen?” and add pantry ingredients.
- Generate Recipe CTA and explanation that results are AI-generated suggestions.
- Results card with recipe image placeholder or generated visual only if supported by the delivered design assets; recipe title, ingredients, steps, serving size, estimated nutrition, and safety notes.
- Actions: Regenerate, Edit Ingredients, Save, Add to Meal Plan, Add to Grocery List.
- Do not imply that an AI-generated recipe has been professionally reviewed.

### Required states/interactions
- Missing ingredients input, generation loading, partial result, generation error, allergy conflict, and saved success.
- Provide edit-before-save; AI output must never be automatically added to a plan without review.

## Screen 12 — Food Database & Search

**Route:** `/app/foods`  
**Role:** User

### Layout and content
- Search-first screen with prominent food search and quick category tiles: fruits, vegetables, grains, proteins, dairy/alternatives, packaged foods, and prepared dishes.
- Search results show food name, brand where relevant, serving basis, energy, protein, carbohydrates, fats, and data-source/verification label.
- Filters for food category, region, dietary preference, branded/unbranded, and data completeness.
- Food detail drawer/page with serving selector, unit conversion, nutrition facts, ingredients/allergens when available, and Add to Diary.
- Clearly distinguish verified/catalog data from estimated or community-submitted data.
- Barcode search entry point.

### Required states/interactions
- No matches, partial nutrition data, missing brand record, loading, and food added.
- Do not display false precision; use source-appropriate rounding and label missing fields.

## Screen 13 — AI Food Scanner

**Route:** `/app/food-scanner`  
**Role:** User

### Layout and content
- Two clear entry methods: Take/Upload Food Photo and Scan Barcode.
- Permission explainer before camera activation; show a manual search alternative at all times.
- Camera capture frame with useful tips: good light, whole portion visible, avoid obstructed food, separate mixed dishes when possible.
- After capture, show detected foods as editable candidates with confidence language such as “possible match,” not a guarantee.
- Let users correct food names, ingredients, portion size, preparation method, and number of servings.
- Display estimated nutrition only after user review; show a visible “estimate” label and explain photo-based portion uncertainty.
- Barcode flow shows product match, brand, serving size, and available packaged-food nutrition data. Allow correction/report mismatch.
- Final action: Add reviewed result to Food Diary.

### Required states/interactions
- Camera permission denied, camera unavailable, unsupported barcode, no food detected, low-confidence result, multiple foods detected, image upload error, and successful diary entry.
- Never claim the scan is exact or medically reliable.

## Screen 14 — Food Diary & Daily Nutrition

**Route:** `/app/diary`  
**Role:** User

### Layout and content
- Date selector with Today shortcut and calendar access.
- Daily overview: logged meals, energy and macros if enabled, hydration link, and remaining/target context phrased neutrally.
- Timeline grouped by breakfast, lunch, dinner, and snacks.
- Each entry shows food/recipe, serving, time, source (manual, catalog, or photo estimate), and edit/delete actions.
- Add food button opens options: Search Food, Scan Photo/Barcode, Choose Recipe, Quick Add.
- Daily nutrition breakdown and optional micronutrient section only where reliable data exists.
- Include a non-calorie-focused view option emphasizing meal regularity and food variety.

### Required states/interactions
- Empty diary, partial logging, completed day, edit serving, duplicate warning, delete confirmation, and loading/error.
- Manual quick-add must mark estimates as user-entered.

## Screen 15 — Progress & Goals

**Route:** `/app/progress`  
**Role:** User

### Layout and content
- Header with date range (7 days, 30 days, 90 days, custom) and metric selector.
- Goal cards: consistency, meal planning, hydration, activity/habit, and optional weight trend.
- Charts for logged-meal consistency, nutrition pattern trends, water intake, and optional body measurements/weight if user enabled them.
- Show trend direction and context without judgmental scores, shame language, or guaranteed projections.
- Weight entries can be hidden; include edit/delete and privacy shortcuts.
- Achievements should reward consistency and self-defined goals, not rapid weight loss.
- Explain gaps in data and avoid drawing conclusions from incomplete logs.

### Required states/interactions
- New user/no history, sparse data, chart loading/error, metric hidden, add measurement, and delete measurement confirmation.

## Screen 16 — Hydration & Habits

**Route:** `/app/hydration`  
**Role:** User

### Layout and content
- Daily hydration card with user-configurable unit (ml, L, fl oz, cups) and optional goal; never imply one universal hydration target suits everyone.
- Quick-add amounts plus custom amount.
- Timeline/list of today's entries and undo/remove.
- Optional habit checklist: meal planning, mindful break, movement, sleep routine, or user-defined habits; avoid prescribing medical targets.
- Reminder schedule controls with local time-zone context and quiet hours.
- Weekly history chart and simple consistency summary.

### Required states/interactions
- No entries, goal not configured, reminder permission denied, reminder saved, undo, and offline state.

## Screen 17 — Grocery List & Pantry

**Route:** `/app/grocery-list`  
**Role:** User

### Layout and content
- Grocery list header with list selector, create list, share/export, and generate from meal plan.
- Group items by aisle/category (produce, proteins, grains, dairy/alternatives, pantry, frozen, other).
- Each row: checkbox, item, quantity/unit, optional brand/note, and source meal reference.
- Actions: add custom item, edit quantity, move category, delete, mark purchased, clear purchased.
- Pantry mode for available ingredients; allow AI recipe suggestions from selected pantry items.
- Show estimated total only if price data exists; otherwise do not fabricate a total.
- Mobile has a clear sticky Add Item action and large checkboxes.

### Required states/interactions
- Empty list, generated list, duplicate item merge, purchased state, offline pending update, and export/share confirmation.

## Screen 18 — AI Nutrition Assistant

**Route:** `/app/assistant`  
**Role:** User

### Layout and content
- Friendly conversational assistant interface with a visible description: general nutrition education and meal-planning support, not diagnosis or treatment.
- Suggested prompt chips: “Help me plan balanced lunches,” “Suggest a recipe with these ingredients,” “Explain a nutrition label,” “Give me meal-prep ideas.”
- Chat history list or recent conversations panel on desktop; compact conversation header on mobile.
- Message composer with text entry and optional attachment affordance only if the product supports it; show clear upload limits/permission state when relevant.
- AI answers should be readable, structured, and actionable, with sources/citations area when the backend supplies reliable sources. Do not fabricate citations.
- Personalization indicator: show which saved preferences are being used and let users turn personalization off.
- Quick actions from answer: Save Recipe, Add to Meal Plan, Create Grocery List, Ask Follow-up.
- Prominent safety routing for medical symptoms, medication interactions, pregnancy, eating-disorder concerns, or disease-specific treatment: advise contacting a qualified professional; no diagnosis or medication changes.

### Required states/interactions
- First-use welcome, generating indicator, stop generation, retry, network error, usage limit, conversation history empty, and delete conversation confirmation.
- AI must not present unsupported certainty or hide that the response is AI-generated.

## Screen 19 — Nutritionist Directory

**Route:** `/nutritionists`  
**Role:** Guest / User

### Layout and content
- Directory header explaining that users can browse qualified nutrition professionals.
- Search and filters: country/region, language, specialty, consultation type, availability, and fee range only when verified data exists.
- Nutritionist cards with professional photo/avatar, name, credentials, verified status, location/time zone, languages, specialties, and profile link.
- Do not show fabricated ratings, testimonials, years of experience, licenses, or availability.
- Guest users may browse; requesting a consultation prompts sign-in.
- Include an empty state when no professionals match the selected filters.

## Screen 20 — Nutritionist Profile & Request

**Route:** `/nutritionists/:nutritionistId`  
**Role:** Guest / User

### Layout and content
- Professional profile header with photo, full name, verified credentials/status, country/region, time zone, languages, specialties, and a concise professional bio.
- Sections for approach, areas of support, consultation formats, and availability only when data is verified.
- Clear distinction between nutrition education/coaching and medical care.
- Consultation request form: reason for request (general category), preferred contact/format, available time slots, and optional message. Do not request detailed medical history in this first request form.
- Show request summary and consent/privacy note before submission.
- Confirmation screen/state with request status and next steps; do not imply a booking is confirmed until the professional accepts.

### Required states/interactions
- Unverified/unavailable profile state, no slots, sign-in required, request submitted, request failed, and cancellation request confirmation.

## Screen 21 — User Profile & Settings

**Route:** `/app/settings`  
**Role:** User

### Layout and content
- Settings navigation sections: Personal Profile, Goals & Preferences, Dietary Restrictions, Units & Locale, Notifications, Privacy & Data, Security, Connected Devices (show only if supported), and Account.
- Profile editor for name, date of birth/age, country/region, height/weight, and activity level.
- Locale controls: language preference (English available initially; other languages shown only when actually available), region, time zone, first day of week, date format.
- Measurement preferences: metric/imperial, kcal/kJ, volume units.
- Food preferences and allergies can be reviewed and changed; high-visibility allergy warning.
- Privacy controls: download/export personal data, delete account request, AI personalization opt-out, and consent history.
- Security: password change, active sessions, sign-out, and connected sign-in methods if supported.

### Required states/interactions
- Unsaved changes, save success/failure, password validation, account deletion confirmation with consequences, and data export requested.

## Screen 22 — Premium Membership & Billing

**Route:** `/app/membership`  
**Role:** User

### Layout and content
- Premium membership page with a clear comparison table for Free and Premium; plan limits and pricing are configurable and must not be invented as fixed values.
- Explain benefits such as advanced plan personalization, expanded AI tools, deeper progress insights, and additional planning features, only where the product supports them.
- Monthly/annual toggle only if both billing periods are configured.
- Clear “Current plan” and subscription status for existing members.
- Checkout summary with currency localized to the account/market and taxes/renewal terms shown when supplied by billing provider.
- Manage subscription actions: upgrade, downgrade, cancel, update payment method, view invoices/receipts.
- Trustworthy billing copy; no fake countdowns, false scarcity, or preselected add-ons.

### Required states/interactions
- Free user, active premium, payment pending, payment failed, cancellation pending, renewal status, and billing-provider unavailable.

## Screen 23 — Notifications & Help Center

**Route:** `/app/help`  
**Role:** User / Guest

### Layout and content
- Two clear tabs/sections: Notifications and Help Center.
- Notification list grouped by date with read/unread state, category icon, concise message, and relevant deep link.
- Notification preferences shortcut for meal reminders, plan updates, hydration reminders, membership, and product announcements.
- Help search, FAQ categories (Account, Diet Plans, Recipes, Food Logging, AI Assistant, Billing, Privacy & Safety), and article cards.
- Contact Support form with category, subject, message, and optional attachment only if supported.
- Public safety/limitations article link explaining that the platform is not a substitute for professional medical care.

### Required states/interactions
- No notifications, all caught up, unread state, help search no results, contact request submitted/failed.

## Screen 24 — Nutritionist Workspace

**Route:** `/nutritionist`  
**Role:** Verified Nutritionist

### Layout and content
- Separate professional app shell with a restrained, professional visual tone consistent with the main product.
- Overview cards: assigned clients, pending plan reviews, consultation requests, and upcoming availability. Show only real/configured values in production.
- Client list with search, status filters, next action, and last interaction.
- Client detail preview with profile/preferences and shared logs only where the client has granted access.
- Plan review queue: proposed plan, allergy/preferences checklist, review notes, approve/request-changes actions. Clearly label AI-generated drafts as unreviewed until a professional reviews them.
- Availability management with time zone, weekly slots, and time-off controls.
- Professional profile and credential verification status.
- Do not provide access to all users' private health data; only explicitly assigned/consented clients.

### Required states/interactions
- Pending verification, no assigned clients, no review tasks, client access denied, plan review submitted, and availability saved.

## Screen 25 — Admin Overview

**Route:** `/admin`  
**Role:** Administrator

### Layout and content
- Distinct admin shell with clear Admin Console label, compact sidebar, top bar, global search, admin profile, and environment indicator (e.g. Production/Staging only if known).
- KPI cards: registered users, active users, premium subscriptions, published recipes, food records, AI requests, and error rate. Use neutral sample data and label it as demo content in the design handoff; never present sample values as live production facts.
- Activity trends and recent admin/system events.
- Operational alert panel for failed jobs, AI errors, content reports, and pending professional verification.
- Quick actions: Add Recipe, Add Food Record, Review Nutritionist, View AI Usage.
- Avoid vanity metrics without definitions; include date range and metric context.

### Required states/interactions
- Initial loading, no data, warning/alert, and access denied.

## Screen 26 — Admin Users & Roles

**Route:** `/admin/users`  
**Role:** Administrator

### Layout and content
- User management table with search and filters: role, account status, membership, registration date, and verification status.
- Table columns: user, email, role, status, membership, joined date, and actions.
- User detail drawer with account metadata, membership status, support flags, consent/privacy status, and audit-safe actions.
- Role management controls for User, Premium entitlement, Nutritionist, and Admin; high-risk role changes require confirmation and reason.
- Suspend/reactivate and account-support actions; avoid exposing detailed nutrition logs by default.
- Bulk actions only for safe operations and with clear count/confirmation.
- Admin access to personal data must be minimized and logged.

### Required states/interactions
- Empty result, selected filters, role-change confirmation, suspend confirmation, permission denied, and successful update.

## Screen 27 — Admin Content & Food Catalog

**Route:** `/admin/catalog`  
**Role:** Administrator / Authorized Editor

### Layout and content
- Tabbed content management workspace: Recipes, Food Database, Categories, Cuisine Tags, and Editorial Content.
- Searchable table with publication state, source/verification status, updated date, and editor actions.
- Recipe create/edit form: title, image, cuisine, servings, ingredients with quantities, steps, prep/cook time, diet tags, allergens, nutrition source, and publication status.
- Food record editor: canonical name, alternate names, brand, serving basis, nutrients, ingredients/allergens, region, source/provider, verification status, and last-reviewed date.
- Validation warnings for missing nutrient values, contradictory allergen tags, duplicate foods, and unsupported claims.
- Preview mode before publishing; draft/published/archived states.
- Use image upload placeholders that communicate media will be managed securely; do not show API keys or storage credentials.

### Required states/interactions
- Draft, validation errors, duplicate warning, image upload progress/failure, publish confirmation, and archived item.

## Screen 28 — Admin AI & Platform Analytics

**Route:** `/admin/ai-analytics`  
**Role:** Administrator

### Layout and content
- Dashboard tabs: AI Operations, Usage & Cost, Quality/Safety Signals, and Platform Analytics.
- AI Operations: request volume, success/error rates, latency, model/provider label, and time range. Display only telemetry available from the backend.
- Usage controls: configurable per-plan limits, rate-limit status, feature toggles, and alert thresholds.
- AI quality/safety review queue for user-reported responses, potential unsafe output, and failed generations. Show masked/minimized conversation context and role-limited access.
- Platform analytics: active users, plan creation, recipe saves, food logs, and retention trends where valid analytics exist.
- Model/configuration panel should be an abstract, secure control surface. Show secret values as masked status indicators only; never expose tokens or API keys in the UI.
- Include a prominent notice that changing model/provider configuration can affect availability and should be audited.

### Required states/interactions
- No telemetry connected, loading, alert threshold reached, usage limit update confirmation, AI feature disabled, and configuration save failure.

## Screen 29 — PWA Install, Offline & Update

**Route:** `/app/pwa`  
**Role:** All roles

### Layout and content
- Branded “Install Health Diet Planner” page explaining benefits of adding the app to a device home screen.
- Install CTA when the browser supports an install prompt; otherwise show concise browser-specific instructions without pretending installation is available.
- iPhone/iPad instruction panel: Share → Add to Home Screen, with clear step illustrations.
- Android/desktop install instruction panel where relevant.
- Offline state visual: calm illustration, “You’re offline” message, and explanation of which previously available non-sensitive app shell content may be visible.
- Update-available banner/state with “Update now” and “Later” actions.
- App icon concept: create a memorable, simple rounded-square symbol using a leaf/plate or abstract nutrition mark, forest-green field, and lime/white accent. Provide standard icon artwork concept for 192 px, 512 px, and maskable variants plus an Apple touch icon, all derived from one consistent mark. This is part of this screen's asset design, not additional screens.
- Explain that private/admin data, authentication responses, and API responses are not available offline and must not be cached.
- Offline actions must never display a false “saved successfully” state; use “pending” or “not saved” messaging where applicable.

### Required states/interactions
- Install prompt available, install prompt unavailable, offline, back online, update available, update applied/reload required, and installation unsupported.

## Screen 30 — Admin Settings & Audit Log

**Route:** `/admin/settings`  
**Role:** Administrator

### Layout and content
- Settings sections: General Platform Settings, Feature Availability, Membership Configuration, Notification Templates, Locale Defaults, Security/Access, and Audit Log.
- Configurable global defaults for language, units, week start, and supported regions; user preferences override defaults.
- Feature flags with status, scope, description, and confirmation for high-impact changes.
- Membership plan editor with configurable names, benefits, billing-period metadata, and limits; prices are managed through the configured billing integration rather than free text where possible.
- Audit log table: actor, action, target, timestamp, status, and reason; filter by date, admin, and action type.
- Security area shows status indicators for connected services and secrets (configured/not configured only). Never show raw secrets.
- Destructive or high-impact actions require a clear confirmation modal, impact summary, and reason field.

### Required states/interactions
- Settings save success/failure, feature flag confirmation, empty audit log, filtered audit log, permission denied, and integration not configured.

---

## Global Interaction and Content Requirements

### User app navigation and actions
- Every primary navigation item must lead to the exact route in the screen table.
- Use breadcrumbs on nested desktop screens where helpful; mobile uses a back button and clear page title.
- Search inputs need clear, loading, no-result, and error states.
- Destructive actions require confirmation; reversible actions should offer undo where appropriate.
- Save states must distinguish local/pending changes from confirmed server saves.
- Use realistic sample names and values, but avoid implying sample data is live or clinically validated.

### AI interaction principles
- AI-generated content must be labeled as AI-assisted or AI-generated.
- Show review/edit controls before adding AI-generated meal plans or recipes to the user's saved data.
- Never guarantee calorie accuracy from a food image. Use “estimated” and let users correct the result.
- Never generate diagnosis, disease treatment, medication advice, or extreme diet recommendations.
- When the request is outside general nutrition support, guide the user toward a qualified healthcare professional.
- For uncertain or conflicting dietary constraints, ask the user to resolve the conflict rather than silently ignoring an allergy or restriction.
- Show a helpful limit/retry state if AI usage is unavailable or capped; do not fabricate model names or AI response sources.

### Privacy and trust
- Ask for only necessary profile data. Make sensitive fields optional where possible and explain their purpose.
- Make data visibility and consent clear when a nutritionist is involved.
- Provide privacy, export, and account deletion entry points.
- Admin and nutritionist interfaces must not expose data beyond role permissions.
- Do not display real API keys, service-role keys, R2 credentials, or other secrets in any screen.

### Accessibility
- Use semantic heading order, descriptive form labels, keyboard-friendly controls, visible focus states, and appropriate contrast.
- Charts need text summaries or accessible tables.
- Status and errors must include text/icon cues, not color alone.
- Food images need descriptive alt-text placeholders; decorative images should be marked decorative in implementation notes.
- Respect reduced-motion preferences.

### Responsive QA checklist
- Verify all 30 screens at desktop, tablet, and mobile widths.
- Check sidebar-to-drawer transitions and mobile bottom navigation.
- Check tables, calendars, charts, filters, dialogs, and long form labels on mobile.
- Check localization-ready layouts for longer translated strings and RTL mirroring, even though initial screen copy is English.
- Check keyboard navigation, focus, contrast, tap-target sizes, loading/empty/error states, and image placeholders.

### Final delivery expectations

When all 30 screens are complete:
- Ensure every screen name and route exactly matches the Screens Table.
- Ensure desktop and mobile variants are present for every screen.
- Ensure the same design system is used across public, user, nutritionist, and admin areas.
- Ensure the PWA install/offline/update states and app icon concept are included within Screen 29.
- Ensure no extra screens or routes were invented.
- Export the complete Stitch UI code and assets as one ZIP suitable for review and later use as the UI source of truth.
