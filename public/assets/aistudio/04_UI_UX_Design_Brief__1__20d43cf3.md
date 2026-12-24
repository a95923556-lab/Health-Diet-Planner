# Health Diet Planner — UI/UX Design Brief

**Document:** `04_UI_UX_Design_Brief.md`  
**Product:** Health Diet Planner  
**Version:** 1.0  
**Design source:** Latest supplied Stitch UI ZIP and `health_diet_planner_design_system.md`  
**Screen count:** 30 logical screens, each with Desktop and Mobile exports (60 code/screenshot views)

---

## 1. Mandatory source-of-truth instruction

**The actual UI code in the latest supplied Google Drive ZIP (`stitch_health_diet_planner_ui.zip`) is the source of truth for Health Diet Planner's visual design.** Google AI Studio must inspect and reuse the existing exported HTML/code and assets as the base when converting the screens into React + TypeScript components.

Do not generate a new design, substitute a generic dashboard, or independently reinterpret the design. Preserve the exported design's layout, information hierarchy, typography, spacing, colors, card shapes, borders, imagery, icons, and responsive behavior. Connect functionality, state, data, authentication, API calls, and navigation without unnecessary visual changes.

The ZIP contains these 30 desktop/mobile screen pairs and a design-system document. The design-system markdown references five separate `components/*.html` sticker-sheet files, but those files are not included in the latest ZIP. Do not invent or expect those files. Derive reusable React components from repeated patterns in the 60 actual screen HTML files and the included design-system tokens.

## 2. Visual concept

- **Style:** Modern Editorial Wellness SaaS; light-mode primary.
- **Tone:** Calm, confident, warm, fresh, practical, trustworthy, inclusive, and non-judgmental.
- **Audience:** Global adults seeking practical nutrition, meal planning, and food tracking.
- **Visual balance:** Editorial food photography paired with clean, data-rich utility screens.
- **Avoid:** Hospital/clinical dashboard styling, clutter, heavy gradients, glassmorphism, excessive floating cards, body-shaming imagery, unrealistic transformation imagery, and emoji in place of interface icons.

## 3. Design tokens

### 3.1 Color palette

Use these exact canonical values from the latest ZIP's `health_diet_planner_design_system.md`.

| Token | Hex | Application |
|---|---|---|
| Primary / Forest | `#176B4D` | Primary buttons, selected navigation, key brand moments |
| Primary Dark | `#104B38` | Hover/pressed states and strong dark brand surfaces |
| Primary Soft | `#E7F4ED` | Selected chips, callouts, soft highlights |
| Accent / Lime | `#C7E98B` | Small progress highlights and positive emphasis only |
| Background | `#F6F8F6` | Main app canvas |
| Surface | `#FFFFFF` | Cards, panels, dialogs |
| Surface Muted | `#EEF3EF` | Muted containers and inputs |
| Text Primary | `#192820` | Main headings/body text |
| Text Secondary | `#58665E` | Labels, helper copy, secondary metadata |
| Border | `#E1E9E3` | Cards, dividers, input outlines |
| Success | `#23845B` | Success states |
| Warning | `#B7791F` | Cautions and review-needed states |
| Error | `#B83E3E` | Errors, destructive actions, allergy warnings |
| Info | `#3C78A8` | Informational states |

A prior Stitch prompt draft contains a different secondary-text value (`#64736A`) and an error token variant. The included final design-system file is the canonical token source; use `#58665E` and `#B83E3E` consistently unless the actual screen CSS demonstrates an intentional component-specific variant.

Never rely on color alone to communicate success, warning, error, or allergy status. Pair state colors with text and iconography.

### 3.2 Typography

- **Headings/display:** Manrope, weights 600–700.
- **Body/UI:** Inter, weights 400–600.
- **Numeric data:** tabular numerals for calories, macros, dates, and dashboard metrics.

| Style | Font | Size | Weight | Line height |
|---|---|---:|---:|---:|
| Display large | Manrope | 40 px | 700 | 48 px |
| Display large mobile | Manrope | 32 px | 700 | 38 px |
| Headline large | Manrope | 28 px | 700 | 34 px |
| Headline large mobile | Manrope | 24 px | 700 | 30 px |
| Headline medium | Manrope | 20 px | 600 | 28 px |
| Headline small | Manrope | 18 px | 600 | 26 px |
| Body large | Inter | 16 px | 400 | 24 px |
| Body medium | Inter | 14 px | 400 | 20 px |
| Label large | Inter | 14 px | 600 | 20 px |
| Label medium | Inter | 13 px | 500 | 18 px |
| Label small | Inter | 12 px | 500 | 16 px |

### 3.3 Spacing and layout

- Use an 8 px spacing rhythm, with 4 px as the fine adjustment step.
- Desktop app sidebar: approximately 248 px wide.
- Main content: centered/fluid, maximum width approximately 1440 px.
- Desktop marketing pages: editorial 12-column grid and generous vertical spacing.
- Mobile reference width: 390 px, single-column stack, compact header, and 5-destination bottom navigation.
- Page margin reference: 24 px.
- Typical gaps: 8, 16, 24, 32, 48 px.
- Touch targets: minimum 44 × 44 px.

### 3.4 Shapes and elevation

| Component | Shape |
|---|---|
| Small radius | 6 px |
| Standard control radius | 10–12 px |
| Standard card radius | 16 px |
| Large panel/modal radius | 20–24 px |
| Chip/pill radius | 9999 px |

Use subtle 1 px borders and tonal stepping between canvas, white surface, and muted surface. Shadows are soft and rare, reserved for dropdowns, sticky bars, and modals. Avoid heavy gradients and blur/glass effects.

### 3.5 Motion

- Small control state changes: about 120 ms, ease-out.
- Surface enter: about 240 ms, restrained easing.
- Surface exit: about 160 ms.
- Animate only transform, opacity, and color where possible.
- Respect `prefers-reduced-motion`.

## 4. Navigation and responsive patterns

### 4.1 Desktop user app

Persistent left sidebar with: Overview, Diet Plans, Meal Planner, Recipes, Food Database, Food Diary, Progress, Hydration, Grocery List, AI Assistant. Secondary navigation: Nutritionists, Membership, Settings, Help. Use active states consistent with Forest green and primary-soft selected surfaces.

### 4.2 Mobile user app

Compact top bar and five-destination bottom navigation: Home, Plan, Discover, Diary, Profile. Less-used destinations (Hydration, Grocery List, AI Assistant, Nutritionists, Membership, Settings, Help, PWA) remain accessible from a clearly labeled More/profile/menu surface. Bottom navigation must not cover form actions or safe-area content.

### 4.3 Nutritionist workspace

Workspace navigation: Overview, Assigned Clients, Plan Reviews, Availability, Public Profile. On mobile, convert to a compact menu/tab layout without removing actions.

### 4.4 Admin console

Admin navigation: Overview, Users & Roles, Content & Catalog, AI & Analytics, Settings & Audit Log. Safety/moderation functions appear within relevant admin sections. Mobile uses compact navigation and stacked cards or labeled scrollable tables.

### 4.5 Breakpoint behavior

The ZIP defines 1440 px desktop and 390 px mobile references. Implement sensible tablet breakpoints without changing the reference designs. Collapse desktop sidebar into a drawer on smaller widths, stack dashboard columns, convert tables into mobile cards or well-labeled horizontal-scroll regions, and move filters into a bottom sheet/drawer. Avoid horizontal overflow and clipped sticky content.

## 5. Screen-to-route mapping and component direction

The screen title, folder name, and route are fixed. Each logical screen has the corresponding `_desktop` and `_mobile` folder in the Stitch ZIP.

| # | Screen | Route | Primary component responsibility |
|---:|---|---|---|
| 01 | Public Landing Page | `/` | Marketing shell, hero, benefit sections, CTA, recipe/nutritionist entry points |
| 02 | Account Access | `/auth` | Auth layout, sign-in/sign-up tabs, validation and recovery states |
| 03 | Health Profile & Preferences | `/onboarding/profile` | Eight-step wizard, progress indicator, profile forms, allergen chips, review summary |
| 04 | User Dashboard | `/app` | Authenticated app shell, daily overview cards, meal timeline, grocery preview |
| 05 | AI Diet Plan Builder | `/app/diet-plans/create` | Preference selection form, profile summary, cuisine chips, generation action |
| 06 | Personalized Diet Plan | `/app/diet-plans/:planId` | Plan overview, day selector, meal cards, nutrient summaries, plan actions |
| 07 | Meal Planner Calendar | `/app/meal-planner` | Calendar/date selector, day/week meal grid, planned/logged statuses |
| 08 | Meal Detail & Swap | `/app/meal-planner/meal/:mealId` | Meal details, ingredients, nutrition summary, swap choices and actions |
| 09 | Recipe Explorer | `/recipes` | Public/app recipe shell, search, filters, cuisine cards, recipe grid/list |
| 10 | Recipe Detail | `/recipes/:recipeId` | Recipe hero, serving control, ingredients, instructions, nutrition panel |
| 11 | AI Recipe Creator | `/app/ai-recipes` | Ingredient/pantry input, constraints, AI generation, editable result card |
| 12 | Food Database & Search | `/app/foods` | Search/filter, food rows/cards, serving and nutrition details |
| 13 | AI Food Scanner | `/app/food-scanner` | Photo/barcode selection, upload state, candidate review and confirmation |
| 14 | Food Diary & Daily Nutrition | `/app/diary` | Meal groups, quick add, diary entries, daily macro/nutrition summary |
| 15 | Progress & Goals | `/app/progress` | Optional weight trend, consistency charts, goals and date-range selector |
| 16 | Hydration & Habits | `/app/hydration` | Water logging controls, daily entries, habit checklist and reminders |
| 17 | Grocery List & Pantry | `/app/grocery-list` | Grocery categories, checklist items, pantry toggle, add/share controls |
| 18 | AI Nutrition Assistant | `/app/assistant` | Conversation layout, prompt suggestions, safe response presentation, actions |
| 19 | Nutritionist Directory | `/nutritionists` | Directory search/filter and qualified professional cards |
| 20 | Nutritionist Profile & Request | `/nutritionists/:nutritionistId` | Credential/profile panel, availability, consent, consultation request form |
| 21 | User Profile & Settings | `/app/settings` | Account/profile forms, restrictions, units/locale, privacy and export actions |
| 22 | Premium Membership & Billing | `/app/membership` | Plan comparison, monthly/annual selector, checkout and billing management |
| 23 | Notifications & Help Center | `/app/help` | Notification list, FAQ groups, safety/contact support, install link |
| 24 | Nutritionist Workspace | `/nutritionist` | Professional app shell, client list, plan review panel, availability actions |
| 25 | Admin Overview | `/admin` | Admin shell, platform metric cards, alerts and recent events |
| 26 | Admin Users & Roles | `/admin/users` | User directory/table, filters, role/status controls, confirm dialogs |
| 27 | Admin Content & Food Catalog | `/admin/catalog` | Catalog tabs, recipe/food editor, preview/publish actions |
| 28 | Admin AI & Platform Analytics | `/admin/ai-analytics` | Usage/quality dashboards, model/quota controls, safety queue |
| 29 | PWA Install, Offline & Update | `/app/pwa` | Install instructions, offline panel, update available panel |
| 30 | Admin Settings & Audit Log | `/admin/settings` | Platform settings, connected-service status, feature flags, audit table |

## 6. Interaction and component rules

- Primary button: Forest-green fill and white text; define hover, focus, pressed, loading, and disabled states.
- Secondary button: white/muted surface with border.
- Tertiary action: text/icon action with clear accessible name.
- Inputs: persistent visible label, helper text where useful, focus ring, validation/error text, required indicator.
- Chips: filters, dietary preferences, allergens, status labels; selected state uses primary-soft with readable dark text.
- Cards: consistent padding, header, content, optional footer action.
- Charts: restrained palette, labels/legends, readable axes, text summary and accessible tooltip.
- Dialogs: clear title, purpose, primary action, and cancel/close affordance; destructive actions require confirmation.
- Toasts: concise status and next step; never use a success toast before the server confirms success.
- Tables: desktop table, mobile cards or labeled horizontal scrolling.
- Icons: one consistent rounded-line Lucide-style family; do not mix arbitrary icon sets or emoji.

## 7. Image and icon direction

- Reuse the local image assets in the Stitch ZIP as the initial source for the matching cards/hero/food photography.
- Preserve the composition, crop, aspect ratio, and intended image placement from the screenshots.
- Use realistic, appetizing, diverse global food photography with natural light and believable portions.
- Lifestyle photography is limited and inclusive; no body-shaming or unrealistic transformation imagery.
- Keep icons in a consistent rounded-line family and consistent stroke weight.
- When the later asset workflow replaces placeholders, use the provided image URLs/R2-backed assets only; do not randomly substitute images or change layout.

## 8. Content and localization

- UI default language is English. Urdu is supported with true RTL layout, not merely translated strings.
- Use translation keys for all user-facing labels and messages.
- Use CSS logical properties and correct directional behavior for navigation, inputs, charts, tables, and dialogs.
- Dates, times, currencies, and numbers follow selected locale/time zone.
- Canonical persisted nutrition units should be stable; display conversions based on the user preference.
- Use warm, encouraging, practical copy; no guilt, shame, diagnosis, or guaranteed outcome claims.
- Label nutrition totals and scanner results as estimates. Cross-contact/allergen cautions must be visible when relevant.

## 9. Accessibility requirements

- Target WCAG 2.2 AA.
- Semantic headings and landmarks, keyboard-only navigation, visible focus, logical focus order, accessible names, field descriptions, and error announcements.
- Sufficient text/control contrast and non-color state indicators.
- Minimum 44 × 44 px touch targets.
- Reduced-motion support.
- Charts and visual metrics must include textual summaries or data alternatives.
- Do not convey allergen or medical safety using color alone.

## 10. UI acceptance checks

1. All 30 routes match the screen mapping above.
2. Each screen has a responsive implementation based on the corresponding desktop/mobile export.
3. The same information and feature choices are available in desktop and mobile layouts.
4. Design tokens and component states are consistent throughout public, user, nutritionist, and admin areas.
5. Urdu RTL behavior works across all application shells and forms.
6. Every navigation item, button, anchor, filter, tab, dialog, and form action has a working implementation or a clearly disabled state with explanation.
7. No image asset path is broken; no major visual regression against the Stitch screenshots.
8. Loading, empty, error, offline, permission-denied, and success states are styled consistently.
9. PWA prompts never obscure key actions or suggest private data is cached offline.
