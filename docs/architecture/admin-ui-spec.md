# Calicut FC Admin UI Design Specification

This document preserves the exact visual design system, layout, and UX specification of the CMS Admin UI (`apps/cms`) so it can be referenced or rebuilt cleanly from scratch.

---

## 1. Visual Identity & Color Tokens

The CMS uses a club-themed Apple-inspired surface system with Light and Dark modes (plus `system` preference persisted under `localStorage` key `calicut-cms-theme`).

### Hero & Brand Palette
- **Hero Navy:** `#021f32`
- **Hero Ocean:** `#074455`
- **Hero Teal:** `#07767c`
- **Hero Bright:** `#13a79e`
- **Hero Mint:** `#70ffdc`
- **Hero Pale:** `#c4ffef`
- **Hero Ivory:** `#f2fbeb`
- **Hero Ink:** `#032c39`
- **Hero Gradient:** `linear-gradient(104deg, #021f32 0%, #074455 45%, #07767c 100%)`

### Light Theme (`.cms-modern`)
- **Canvas Background (`--ds-bg`):** `#edf4f2`
- **Panel / Card (`--ds-panel`):** `#fbfdf9`
- **Sidebar (`--ds-sidebar`):** `#f2fbeb`
- **Primary Text (`--ds-text`):** `#032c39`
- **Muted Text (`--ds-muted`):** `#46666c`
- **Border (`--ds-border`):** `#c4d9d4`
- **Hover Surface (`--ds-hover`):** `#dff3ed`
- **Selected Surface (`--ds-selected`):** `#d4f5e9`
- **Input Background (`--ds-input`):** `#ffffff`
- **Primary Action (`--ds-primary`):** `#075954` (text `#ffffff`)
- **Accent / Focus (`--ds-accent` / `--ds-focus`):** `#056d67`
- **Shadow:** `0 1px 2px #021f3208, 0 6px 24px #021f3208`

### Dark Theme (`.cms-modern[data-theme=dark]`)
- **Canvas Background (`--ds-bg`):** `#031b2a`
- **Panel / Card (`--ds-panel`):** `#082c39`
- **Sidebar (`--ds-sidebar`):** `#021f32`
- **Primary Text (`--ds-text`):** `#f1fffe`
- **Muted Text (`--ds-muted`):** `#aacdd0`
- **Border (`--ds-border`):** `#28505a`
- **Hover Surface (`--ds-hover`):** `#123e4c`
- **Selected Surface (`--ds-selected`):** `#0a4953`
- **Input Background (`--ds-input`):** `#052634`
- **Primary Action (`--ds-primary`):** `#70ffdc` (text `#032c39`)
- **Accent / Focus (`--ds-accent` / `--ds-focus`):** `#70ffdc`

---

## 2. Typography & Radii

- **Font Stack:** `-apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", system-ui, sans-serif`
- **Letter Spacing:** `-0.015em` base; `-0.055em` on `h1` (`clamp(27px, 3vw, 38px)`, `font-weight: 750`, `line-height: 1.15`); `-0.035em` on `h2`.
- **Section Eyebrow:** `10px`, `font-weight: 700`, `letter-spacing: 0.13em`, uppercase.
- **Border Radii:**
  - Panels / Bento cards: `18px` (`20px` for hero fixture/squad banners)
  - Sticky topbar: `15px`
  - Buttons / Inputs / Theme switcher: `10px`–`11px`
  - Sidebar nav items: `9px`
  - Status pills: `99px`

---

## 3. Login Screen (Liquid Glass Shell)

Implemented in `apps/cms/src/components/ui/liquid-glass-sign-in.tsx` and `liquid-glass-sign-in.css`:
- Full-viewport centered Liquid Glass card with moving aurora backdrop, pointer-responsive specular rim, Chromium refraction lens map, and frosted-glass fallback.
- Displays the club crest (`crest.webp`) and rolling-letter title animation (respects `prefers-reduced-motion: reduce`).
- Auth modes supported in `AdminAccess.tsx`:
  - **Sign in (Password):** Email + Password (with show/hide toggle)
  - **Sign in with Passkey:** WebAuthn (`@simplewebauthn/browser`)
  - **Accept Invitation:** Email + Password (min 15 chars) + Invitation code, or Passkey enrollment
  - **Reset Password:** Email + Recovery code + New password (min 15 chars)

---

## 4. Dashboard Shell & Navigation

Implemented in `apps/cms/src/layouts/DashboardLayout.tsx` and `dashboard.css`:
- **Two-column Grid:** `238px minmax(0, 1fr)` (`68px` when sidebar is collapsed; `64px` icon-only rail on `<= 800px`).
- **Sticky Left Sidebar:** Club crest + brand title, grouped navigation sections, active item highlighted with `--ds-selected` and `2px` left inset accent bar, footer status dot.
- **Sticky Translucent Topbar:** `backdrop-filter: blur(18px)`, `color-mix(in srgb, var(--ds-panel) 91%, transparent)`, sidebar collapse toggle, breadcrumb, `Ctrl/Cmd+K` quick-search command palette trigger, Light/Dark/System theme segmented control, and Sign Out button.
- **Command Palette (`Ctrl/Cmd+K`):** Modal search over all CMS modules with keyboard navigation (`Enter` to jump).

---

## 5. Overview Bento & Feature Modules

### Bento Overview (`Overview.tsx`)
- **Top Row:** `1.8fr : 1fr` grid
  - Left: Hero gradient Next Fixture card (`--hero-gradient`) with rotated faded crest watermark and pale-mint CTA pill.
  - Right: Club Operations summary card (`--hero-ivory` in light mode, `--ds-panel` in dark mode).
- **Metric Grid:** 4-column KPI cards (`repeat(4, minmax(0, 1fr))`, 2 columns on `<= 1000px`, 1 column on `<= 360px`).
- **Quick Actions & Publishing Progress:** Quick module links + progress bar tracks.

### CMS Modules (20 total in `model.ts`)
1. `Overview` (`/admin`)
2. `Squad & staff` (`/admin/squad`)
3. `Player statistics` (`/admin/players`)
4. `News & editorial` (`/admin/news`)
5. `Fixtures & results` (`/admin/fixtures`)
6. `Match centre` (`/admin/match-centre`)
7. `Tickets` (`/admin/tickets`)
8. `Voting & polls` (`/admin/voting`)
9. `Moments & TV` (`/admin/moments`)
10. `Sponsors` (`/admin/sponsors`)
11. `Club store` (`/admin/store`)
12. `Honours` (`/admin/honours`)
13. `Club information` (`/admin/club`)
14. `Media library` (`/admin/media`)
15. `Homepage` (`/admin/homepage`)
16. `Supporters` (`/admin/supporters`)
17. `SEO` (`/admin/seo`)
18. `Administrators` (`/admin/administrators`)
19. `Audit logs` (`/admin/audit`)
20. `Settings` (`/admin/settings`)
