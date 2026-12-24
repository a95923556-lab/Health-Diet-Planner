---
name: "Health Diet Planner"
description: "A calm, trustworthy, editorial-meets-utility wellness SaaS design system built around fresh forest green, crisp white surfaces, and Manrope + Inter typography."
---

## Overview

Health Diet Planner blends editorial food photography with a clean, data-rich wellness interface. The visual language is calm, confident, warm, fresh, and highly usable—never clinical, judgmental, or cluttered. Generous whitespace, subtle tonal surfaces, crisp borders, and clear typographic hierarchy guide adults through meal planning, recipe discovery, nutrition logging, and AI-assisted wellness guidance.

- **Style:** Modern Editorial Wellness SaaS (light-mode primary)
- **Audience:** Global adults seeking practical, sustainable nutrition and meal planning
- **Core principles:** Clarity over clinical density, user control over AI suggestions, transparent estimates, and accessible contrast across every surface.

## Colors

The palette anchors on a deep, grounded Forest green (`#176B4D`) for primary actions and active navigation, paired with a soft mint wash (`#E7F4ED`) for selected states and a restrained Lime (`#C7E98B`) accent for progress highlights. Surfaces step cleanly from `#F6F8F6` (canvas) to `#FFFFFF` (cards) and `#EEF3EF` (muted containers).

- **Primary (`#176B4D`) & Primary Dark (`#104B38`):** Primary CTAs, active navigation indicators, and key brand moments.
- **Primary Soft (`#E7F4ED`):** Selected filter chips, callout backgrounds, and wellness highlights.
- **Accent (`#C7E98B`):** Progress bars, positive emphasis, and subtle badges—never used for body text or large fills.
- **Semantic states:** Success (`#23845B`), Warning (`#B7791F`), Error (`#C34D4D`), and Info (`#3C78A8`) always pair with descriptive text and icons.

```yaml
colors:
  primary: "#176B4D"
  on-primary: "#FFFFFF"
  primary-dark: "#104B38"
  on-primary-dark: "#FFFFFF"
  primary-soft: "#E7F4ED"
  on-primary-soft: "#104B38"
  accent: "#C7E98B"
  on-accent: "#192820"
  background: "#F6F8F6"
  on-background: "#192820"
  surface: "#FFFFFF"
  on-surface: "#192820"
  surface-muted: "#EEF3EF"
  on-surface-muted: "#192820"
  text-primary: "#192820"
  text-secondary: "#58665E"
  border: "#E1E9E3"
  outline: "#58665E"
  success: "#23845B"
  on-success: "#FFFFFF"
  success-soft: "#E7F4ED"
  on-success-soft: "#104B38"
  warning: "#B7791F"
  on-warning: "#1F1F1F"
  warning-soft: "#FEF6E6"
  on-warning-soft: "#7C4D0B"
  error: "#B83E3E"
  on-error: "#FFFFFF"
  error-soft: "#FDECEC"
  on-error-soft: "#8B2626"
  info: "#3C78A8"
  on-info: "#FFFFFF"
  info-soft: "#EBF3FA"
  on-info-soft: "#1E4C72"
```

## Typography

**Manrope** (weights 600–700) provides a warm, geometric editorial presence for display and section headings. **Inter** (weights 400–600) handles all UI controls, body copy, and data tables with high legibility at small sizes. All numeric metrics—calories, macros, dates, and dashboard stats—use `tabular-nums`.

```yaml
typography:
  display-lg:
    fontFamily: "Manrope"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 48px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Manrope"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.3px
  headline-lg:
    fontFamily: "Manrope"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg-mobile:
    fontFamily: "Manrope"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.2px
  headline-md:
    fontFamily: "Manrope"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.15px
  headline-sm:
    fontFamily: "Manrope"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.1px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.15px
```

## Layout & Spacing

Desktop app views use a persistent left sidebar (`248px`) and centered fluid content up to `1440px` max width. Desktop marketing pages use an editorial 12-column grid with generous vertical breathing room. Mobile (`390px`) uses single-column stacked layouts, a compact top header, and a 5-destination bottom navigation bar (`Home`, `Plan`, `Discover`, `Diary`, `Profile`). All spacing follows an `8px` rhythm (`4px` fine step), and touch targets are at least `44px × 44px`.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on tonal surface stepping (`background` `#F6F8F6` → `surface` `#FFFFFF` → `surface-muted` `#EEF3EF`) and subtle `1px` borders (`#E1E9E3`). Shadows are soft and rare—reserved for dropdowns, sticky bars, and modals. Heavy gradients, glassmorphism (`backdrop-blur`), and excessive floating cards are avoided.

## Shapes

Corners are friendly and modern without feeling toy-like: `16px` (`lg`) for standard cards, `20px–24px` (`xl`) for large feature panels and modals, `10px–12px` (`md`) for buttons and inputs, and `9999px` (`full`) for chips, pills, and avatars.

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, natural, and restrained. State changes on buttons, chips, and inputs respond within `120ms`, while drawers and modals enter smoothly over `240ms`. `prefers-reduced-motion` is respected everywhere; only `transform`, `opacity`, and color are animated.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Warm, encouraging, practical, and non-judgmental. Never clinical, shame-based, or promising guaranteed weight-loss outcomes.
- **Capitalisation:** Sentence case for headings, labels, and body copy; concise verb-first labels on buttons (`Create My Plan`, `Log Breakfast`, `Save Preferences`).
- **Transparency & Safety:** Always label AI outputs and nutrition totals as estimates; show prominent allergen/cross-contact cautions; route medical, pregnancy, under-18, or eating-disorder concerns to qualified professionals.
- **Internationalization:** Region-neutral English, locale-aware dates/units (`metric`/`imperial`, `kcal`/`kJ`), and RTL-ready flex/grid layouts.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Alert** → `components/alert.html` — `alert-info`
- **Button** → `components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `components/input-field.html` — `input-field-text`, `input-field-icon`
