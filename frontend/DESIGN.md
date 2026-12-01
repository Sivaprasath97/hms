---
name: "MedCore HMS"
description: "A calm, high-clarity clinical design system for an enterprise multi-specialty Hospital Management System with soft blue and teal accents on crisp white surfaces."
---

## Overview

MedCore HMS is built for high-stakes clinical and administrative environments where speed, legibility, and zero ambiguity matter. The interface evokes calm clinical precision: generous white and cool-tinted neutral surfaces keep dense patient, bed, lab, and billing data effortless to scan during long shifts.

The visual language blends **Corporate / Modern** structure with **Minimalism**—relying on subtle tonal surface steps, crisp 1px structural hairlines, and purposeful color-coded status indicators rather than heavy shadows or decorative flourishes.

- **Audience:** Hospital Admins, Super Admins, Doctors, Nurses, Receptionists, Pharmacists, Lab Technicians, Accountants, and Patients.
- **Emotional Response:** Trustworthy, composed, organized, and responsive.

## Colors

The palette pairs an authoritative clinical blue (**Primary**) with a restorative medical teal (**Secondary**) over cool-tinted white surfaces. Status colors (`success`, `warning`, `error`, `info`) are strictly reserved for clinical, operational, and financial states—never used decoratively.

- **Primary (`#00507D`):** Used for primary CTAs, active navigation indicators, and key clinical focus states.
- **Secondary (`#006A61`):** Used for teal clinical accents, bed availability indicators, and secondary highlights.
- **Surfaces (`#FFFFFF` / `#F7F9FE`):** Clean white cards (`surface-container-lowest`) sit on a soft cool-white canvas (`surface`) for effortless visual separation without heavy borders.

```yaml
colors:
  success: "#146C2E"
  on-success: "#FFFFFF"
  success-container: "#D3F2D8"
  on-success-container: "#0B461B"
  warning: "#8E4F00"
  on-warning: "#FFFFFF"
  warning-container: "#FFDBBE"
  on-warning-container: "#4C2700"
  info: "#0369A1"
  on-info: "#FFFFFF"
  info-container: "#CDE5FF"
  on-info-container: "#003352"
  light:
    primary: "#00507D"
    on-primary: "#FFFFFF"
    primary-container: "#0369A1"
    on-primary-container: "#FFFFFF"
    secondary: "#006A61"
    on-secondary: "#FFFFFF"
    secondary-container: "#B3FFF3"
    on-secondary-container: "#003732"
    tertiary: "#733F00"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#955301"
    on-tertiary-container: "#FFFFFF"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#690005"
    background: "#F7F9FE"
    on-background: "#191C20"
    surface: "#F7F9FE"
    surface-dim: "#D8DADF"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F2F3F9"
    surface-container: "#ECEEF3"
    surface-container-high: "#E6E8ED"
    surface-container-highest: "#E0E2E8"
    on-surface: "#191C20"
    surface-variant: "#DCE3ED"
    on-surface-variant: "#40474F"
    outline: "#707881"
    outline-variant: "#C0C7D1"
    inverse-surface: "#2D3135"
    inverse-on-surface: "#EFF1F6"
    inverse-primary: "#94CCFF"
    shadow: "#000000"
    scrim: "#000000"
  dark:
    primary: "#94CCFF"
    on-primary: "#003352"
    primary-container: "#0369A1"
    on-primary-container: "#CBE4FF"
    secondary: "#6BD8CB"
    on-secondary: "#003732"
    secondary-container: "#29A195"
    on-secondary-container: "#001D1A"
    tertiary: "#FFB878"
    on-tertiary: "#4C2700"
    tertiary-container: "#955301"
    on-tertiary-container: "#FFDBBE"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#101417"
    on-background: "#E0E2E8"
    surface: "#101417"
    surface-dim: "#101417"
    surface-bright: "#36393E"
    surface-container-lowest: "#0B0F12"
    surface-container-low: "#191C20"
    surface-container: "#1D2024"
    surface-container-high: "#272A2E"
    surface-container-highest: "#323539"
    on-surface: "#E0E2E8"
    surface-variant: "#40474F"
    on-surface-variant: "#C0C7D1"
    outline: "#8A919A"
    outline-variant: "#40474F"
    inverse-surface: "#E0E2E8"
    inverse-on-surface: "#2D3135"
    inverse-primary: "#006399"
    shadow: "#000000"
    scrim: "#000000"
```

## Typography

MedCore HMS uses a three-role typographic hierarchy engineered for clinical scannability: **Red Hat Display** for geometric, authoritative headings and KPI figures; **Commissioner** for crisp, humanist UI labels and medical records; and **Source Code Pro** for patient IDs, MRNs, ICD codes, and financial timestamps. All numeric tables, KPIs, and timestamps use `tabular-nums`.

```yaml
typography:
  display-lg:
    fontFamily: "Red Hat Display"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Red Hat Display"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Red Hat Display"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Red Hat Display"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.15px
  headline-sm:
    fontFamily: "Red Hat Display"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Commissioner"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Commissioner"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Commissioner"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Commissioner"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Commissioner"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Commissioner"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Commissioner"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.25px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

The application uses a **Fluid Responsive Grid** anchored by a persistent 256px left navigation sidebar on desktop (`>= 1024px`) and a collapsible drawer on tablet/mobile (`< 1024px`). A strict 4px/8px spacing rhythm ensures KPI cards, clinical charts, and data tables align cleanly. Comfortable density is used on overview dashboards; compact row padding is used inside high-volume data tables.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 32px
  page-margin: 24px
```

## Elevation & Depth

MedCore HMS relies on **Tonal Layers** paired with **Low-Contrast Outlines** (`1px solid` using `outline-variant`) rather than heavy drop shadows. White cards (`surface-container-lowest`) sit atop the cool-tinted `surface` canvas (`#F7F9FE`), while nested table headers and metric wells use `surface-container-low` (`#F2F3F9`). Modals and dropdowns use subtle ambient elevation to separate from the workspace.

## Shapes

Corners are crisp and approachable, signaling modern enterprise software without feeling overly playful. Cards use `12px` (`md`), interactive buttons and inputs use `8px` (`DEFAULT`), and status badges/pills use `full` (`9999px`) for instant visual distinction from rectangular data cells.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, understated, and functional. Interactive hover/focus transitions complete in `120ms` so clinical workflows feel immediate; drawers and modals enter in `220ms` with a smooth deceleration curve. Nothing loops or animates purely for decoration, and `prefers-reduced-motion` is respected.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of Voice:** Clear, clinical, and direct. Labels prioritize accuracy over flair (e.g., "Admit Patient", "Dispense Prescription", "Pending TPA Approval").
- **Capitalisation:** Title Case for navigation items, page titles, and primary action buttons; Sentence case for helper text, empty states, and descriptions.
- **Numbers & Dates:** Use `tabular-nums` for all metrics, currency (`$124,850`), bed occupancy (`84.2%`), and dates (`Dec 01, 2026`). Patient identifiers follow `MRN-2026-XXXX`.
- **Action Labels:** Always use verb-object labels (`Book Appointment`, `Export Report`, `Register Patient`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
