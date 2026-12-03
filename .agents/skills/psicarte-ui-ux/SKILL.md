---
name: psicarte-ui-ux
description: UI/UX standards and design system for PsicArte. Use before any frontend work to maintain visual consistency, accessibility compliance, and responsive design. Includes complete style guide, component patterns, and WCAG accessibility requirements.
---

# PsicArte UI/UX Standards

Design system and accessibility guidelines for the PsicArte application.

## When to use this skill

- Before any CSS, HTML, or frontend JavaScript modification
- When creating new UI components
- When modifying existing styles or layouts
- When ensuring responsive design
- When validating accessibility
- Trigger keywords: UI, UX, design, style, CSS, HTML, responsive, accessibility, WCAG, component, layout, theme

## MANDATORY RULES

- **R1**: Always load this skill before any frontend modification
- **R2**: All new components MUST follow existing patterns
- **R3**: All text MUST meet WCAG contrast requirements
- **R4**: All layouts MUST be responsive
- **R5**: Never break dark/light theme compatibility
- **R6 (Prohibición de Colores Hardcodeados)**: NEVER write hardcoded colors (`#hex`, `rgb()`, `rgba()`, `hsl()`, or color keywords like `white`/`black`) directly in HTML files (`style="..."`), JavaScript files, or component CSS files (`layout.css`, `components.css`, `services.css`, `booking.css`, `dashboard.css`, `community.css`). Every color MUST be controlled exclusively via CSS custom properties declared in `public/css/variables.css` or user-configured theme tokens loaded from the database (`config` table).

## Responsive Design Requirements

### Breakpoints (Must Support)

| Breakpoint | Target |
|------------|--------|
| `> 992px` | Desktop |
| `768px - 992px` | Tablet |
| `< 768px` | Mobile |
| `< 576px` | Small mobile |

### Grid System

```css
/* Use existing grid patterns */
.grid-2 { grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); }
.grid-3 { grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); }
.option-grid { grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }
.time-slots-grid { grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); }
```

### Responsive Rules

1. **Forms**: `.form-row` collapses to 1-column at 576px
2. **Dashboard**: `.dashboard-grid` collapses at 992px
3. **Footer**: `.footer-container` collapses at 768px
4. **Services**: `.services-container` collapses at 768px
5. **Tables**: Use `.table-responsive` wrapper for overflow

## WCAG Accessibility Standards (MANDATORY)

### Color Contrast Requirements

| Element | Minimum Ratio | Level AA | Level AAA |
|---------|---------------|----------|-----------|
| **Normal text** (< 18pt) | **4.5:1** | Required | 7:1 |
| **Large text** (≥ 18pt or ≥ 14pt bold) | **3:1** | Required | 4.5:1 |
| **UI components** (icons, borders) | **3:1** | Required | - |
| **Focus indicators** | **3:1** | Required | - |

### PsicArte Color Contrast Verification (Redesign v2 — verified 2026-12)

| Pair | Usage | Ratio | Status |
|------------|------------|-------|--------|
| `#001B40` (navy) on `#FAF7F0` (warm paper) | Normal text light mode | 15.95:1 | ✅ AAA |
| `#3F4654` (text-secondary) on `#FAF7F0` | Captions/labels light mode | 8.86:1 | ✅ AAA |
| `#7A1E47` (primary plum) on `#FAF7F0` | Primary accent / links on light background | 9.33:1 | ✅ AAA |
| `#802850` (online) on `#FAF7F0` | Online accent on light background | 8.40:1 | ✅ AAA |
| `#C8902F` (secondary gold) on `#FAF7F0` | Gold as text on light background | 2.62:1 | ❌ (fill only) |
| `#B88028` (in-person ochre) on `#FAF7F0` | Ochre as text on light background | 3.35:1 | ❌ (fill only) |
| `#001B40` on `#C8902F` | Text on gold-filled components | 6.08:1 | ✅ AA |
| `#001B40` on `#B88028` | Text on ochre-filled components | 5.00:1 | ✅ AA |
| `#FAF7F0` on `#7A1E47` (primary button) | Primary button text | 9.33:1 | ✅ AAA |
| `#FAF7F0` on `#802850` (online button/label) | Online button text | 8.40:1 | ✅ AAA |
| `#FAF7F0` on `#001B40` (footer bg) | Footer text | 15.95:1 | ✅ AAA |
| `#D8A048` (footer-accent gold) on `#001B40` (footer bg) | Footer heading / accent on navy | 7.35:1 | ✅ AAA |
| `#FAF7F0` on `#031C32` (dark bg) | Dark theme primary text | 16.14:1 | ✅ AAA |
| `#CBD5E1` (dark text-secondary) on `#031C32` | Dark theme captions | 11.63:1 | ✅ AAA |
| `#D8A048` (dark accent gold) on `#0D2C4D` (dark card) | Dark theme accent on card | 6.09:1 | ✅ AA |
| `#001B40` on `#D8A048` (dark primary button) | Dark theme primary button text | 7.35:1 | ✅ AAA |

> Computed with `scripts/contrast_check.py` (WCAG 2.1 relative luminance). Decorative borders (`--color-border` on `--bg-primary`) are not information-conveying and are exempt from the 3:1 UI-component minimum; the calendar `has-activity` / `active-selected` outline uses `--color-accent` (9.33:1 on paper) instead of gold to meet the 3:1 UI boundary requirement.

### Accessibility Checklist

- [ ] All text meets 4.5:1 contrast ratio (minimum)
- [ ] Large text (18pt+) meets 3:1 contrast ratio
- [ ] Interactive elements have visible focus indicators
- [ ] All images have `alt` attributes
- [ ] Forms have associated `<label>` elements
- [ ] Buttons have descriptive text (not just icons)
- [ ] Color is not the only way to convey information
- [ ] Skip navigation link exists for keyboard users
- [ ] ARIA labels used for icon-only buttons
- [ ] Modal focus trap implemented
- [ ] Keyboard navigation works for all interactive elements

### Keyboard Navigation Requirements

| Key | Action |
|-----|--------|
| `Tab` | Move to next interactive element |
| `Shift+Tab` | Move to previous element |
| `Enter` | Activate button/link |
| `Space` | Toggle checkbox/button |
| `Escape` | Close modal/popup |
| `Arrow keys` | Navigate within menus/tabs |

### ARIA Requirements

```html
<!-- Icon-only buttons MUST have aria-label -->
<button aria-label="Close modal"><i class="fa-solid fa-xmark"></i></button>

<!-- Modals MUST have role and aria-labelledby -->
<div class="modal-overlay" role="dialog" aria-labelledby="modal-title">

<!-- Active states MUST update aria-expanded -->
<button aria-expanded="true" aria-controls="menu-id">Menu</button>

<!-- Form errors MUST be announced -->
<span role="alert" aria-live="polite">Error message</span>
```

## Color Palette

### Light Theme (`:root`)

| Variable | Value | Usage |
|----------|-------|-------|
| `--bg-primary` | `#FAF7F0` | Page background (warm paper) |
| `--bg-secondary` | `#F0E8D8` | Subtle background band |
| `--bg-card` | `#FFFFFF` | Cards, modals |
| `--text-primary` | `#001B40` | Headings, body |
| `--text-secondary` | `#3F4654` | Captions, labels |
| `--color-accent` | `#7A1E47` | Primary buttons, links, focus |
| `--color-accent-text` | `#FAF7F0` | Text on the light-theme accent |
| `--color-border` | `#E3DCC9` | All borders |
| `--color-navy` | `#001B40` | Brand navy |
| `--color-gold` | `#C8902F` | Secondary highlights; pair with navy text |
| `--color-in-person` | `#B88028` | Presencial modality; pair with navy text |
| `--color-online` | `#802850` | Online modality; warm-white text is accessible |
| `--color-online-text` | `#FAF7F0` | Text on online modality fills |
| `--color-in-person-text` | `#001B40` | Text on in-person modality fills |

### Dark Theme (`[data-theme="dark"]`)

| Variable | Value | Usage |
|----------|-------|-------|
| `--bg-primary` | `#031C32` | Page background |
| `--bg-secondary` | `#0A2542` | Subtle backgrounds |
| `--bg-card` | `#0D2C4D` | Cards, modals |
| `--text-primary` | `#FAF7F0` | Headings, body |
| `--text-secondary` | `#CBD5E1` | Captions, labels |
| `--color-accent` | `#D8A048` | Switches to the approved secondary gold |
| `--color-accent-text` | `#001B40` | Text on the dark-theme accent |
| `--color-border` | `#1E3A5F` | Borders |

Use the approved palette values from the page-change brief. Gold `#C8902F` (light) and in-person ochre `#B88028` do not meet WCAG AA as text on the light page background; use them as fills or decorative accents with `#001B40` foreground text. Keep dark-theme contrast and behavior; do not assume the light palette is a replacement for the dark palette.

### Semantic Token Source & Dynamic Admin Color Manager Architecture

`public/css/variables.css` is the canonical CSS source for theme colors, backed dynamically by the `theme_custom_tokens` JSON entry in the `config` SQLite table (`database/valores_iniciales.sql` and `database/valores_iniciales_dev.sql`).

#### How Colors Are Controlled End-to-End
1. **CSS Custom Properties (`public/css/variables.css`)**: Defines 65 pure `#HEX` tokens for both `:root` (Light Mode) and `[data-theme="dark"]` (Dark Mode), organized into 7 component sections, plus 10 automatic derived translucent tokens using `color-mix(in srgb, var(--token) X%, transparent)`:
   - **1. Fondos y Textos (`general`)**: `--bg-primary`, `--bg-secondary`, `--text-primary`, `--text-secondary`, `--color-accent`, `--color-accent-text`, `--color-border`, `--color-navy`, `--color-gold`, `--color-pomegranate`.
   - **2. Navegación y Footer (`navigation`)**: `--header-bg`, `--header-border`, `--nav-link-color`, `--nav-link-accent`, `--footer-bg`, `--footer-text`, `--footer-accent`, `--footer-border`.
   - **3. Botones y Formularios (`buttons`)**: `--btn-primary-bg`, `--btn-primary-text`, `--btn-secondary-bg`, `--btn-secondary-text`, `--btn-secondary-border`, `--btn-icon-bg`, `--btn-icon-text`, `--input-bg`, `--input-text`, `--input-border`, `--input-focus-border`.
   - **4. Tarjetas y Servicios (`cards`)**: `--bg-card`, `--card-border`, `--card-hover-border`, `--service-price-color`, `--color-online`, `--color-online-text`, `--color-in-person`, `--color-in-person-text`, `--filter-active-bg`, `--filter-active-text`.
   - **5. Modales, Pop-ups y Banners (`modals`)**: `--modal-bg`, `--modal-text`, `--modal-border`, `--modal-overlay-color`, `--popup-title-color`, `--banner-bg`, `--banner-text`.
   - **6. Calendario y Agendamiento (`booking`)**: `--booking-widget-bg`, `--step-active-bg`, `--step-active-text`, `--cal-cell-bg`, `--cal-cell-text`, `--cal-selected-bg`, `--cal-selected-text`, `--slot-bg`, `--slot-text`, `--slot-selected-bg`, `--slot-selected-text`.
   - **7. Estados, Alertas y Flotantes (`states`)**: `--color-success`, `--color-warning`, `--color-error`, `--color-info`, `--toast-bg`, `--toast-text`, `--whatsapp-bg`, `--whatsapp-text`.
   - **Tokens Derivados Automáticos (`color-mix`)**: `--color-shadow`, `--color-glass-bg`, `--color-glass-border`, `--modal-overlay-bg`, `--color-accent-soft`, `--color-success-bg`, `--color-warning-bg`, `--color-error-bg`, `--color-info-bg`, `--whatsapp-shadow`.
2. **Runtime Injection (`public/js/theme.js`)**: `applyCustomThemeTokens()` reads `theme_custom_tokens` from `/api/config` (and `localStorage` cache `psicarte_custom_theme_tokens`) and injects `<style id="psicarte-custom-theme">` with `:root` and `[data-theme="dark"]` overrides across `index.html`, `nosotros.html`, and `acceso.html`.
3. **Admin Color Manager (`public/acceso.html` & `public/js/dashboard.js`)**: Allows administrators to edit all 65 tokens in Light and Dark mode via HEX/RGB inputs, preview changes in an isolated container (`#theme-preview-sandbox`), and validate contrast against WCAG 2.1 (`THEME_COMPONENT_TABS`).
4. **Protocol When Adding a New UI Component or Color Token**:
   - First reuse one of the existing 65 component tokens whenever possible.
   - If a new token is strictly needed, you MUST add it in all 4 places:
     1. `public/css/variables.css` (`:root` and `[data-theme="dark"]`)
     2. `database/valores_iniciales.sql` and `database/valores_iniciales_dev.sql` (`theme_custom_tokens` JSON for `light`, `dark`, and `defaults`)
     3. `THEME_COMPONENT_TABS` in `public/js/dashboard.js` (including its `contrastPairs` for WCAG 2.1 validation)
     4. Update the corresponding sandbox preview in `buildSandboxMarkupForTab()` in `public/js/dashboard.js`.

### State Colors

| Variable | Value | Usage |
|----------|-------|-------|
| `--color-success` | `#2F855A` | Paid, completed |
| `--color-error` | `#C53030` | Cancelled, errors |
| `--color-info` | `#2B6CB0` | Information |
| `--color-warning` | `#B75012` | Pending, warnings |

## Typography

### Font Families

| Variable | Font | Usage |
|----------|------|-------|
| `--font-heading` | `'Outfit', sans-serif` | Headings, nav, tabs |
| `--font-body` | `'Inter', sans-serif` | Body, forms, buttons |

### Font Sizes

| Context | Size |
|---------|------|
| Hero H1 | `3rem` |
| Section Title | `2rem` |
| Modal Title | `1.5rem` |
| Tab Button | `1.1rem` |
| Body / General | `0.95rem` |
| Secondary / Caption | `0.9rem` |
| Badge Text | `0.8rem` |

### Font Weights

| Weight | Usage |
|--------|-------|
| `400` | Regular body |
| `500` | Nav links, labels |
| `600` | Headings, buttons |
| `700` | Hero, bold items |

## Spacing System

### CSS Variables

| Variable | Value | Usage |
|----------|-------|-------|
| `--radius-sm` | `12px` | Inputs, badges, calendar cells |
| `--radius-md` | `18px` | Cards, containers, picker cards |
| `--radius-lg` | `26px` | Modals, popups, hero showcase |
| `--radius-pill` | `9999px` | Buttons, filter pills, eyebrows, tabs |

### Spacing Scale

| Size | Value | Usage |
|------|-------|-------|
| XS | `4px` | Tight margins |
| SM | `8px` | Grid gaps, small padding |
| MD | `12px-16px` | Form padding, gaps |
| LG | `20px-24px` | Card padding, sections |
| XL | `30px` | Grid gaps, dashboard |
| 2XL | `40px` | Footer gaps |
| 3XL | `60px` | Section vertical padding |

## Component Patterns

### Redesign v2 (2026-12) — Unified Component Language

The frontend was redesigned on 2026-12. The logic layer (HTML ids/classes, JS handlers, server, DB schema) is untouched; only the visual layer changed. New components MUST follow this language:

1. **Pill buttons** — `.btn-primary`, `.btn-secondary`, `.btn-whatsapp` use `border-radius: var(--radius-pill)` (9999px), `padding: 12px 26px`, `min-height: 44px`. Hover lifts `-2px` with `--shadow-md`. Filter pills, view toggles, search-method tabs and eyebrows already share this pill shape — keep it.
2. **Card hover accent bar** — every card-like surface (`.card`, `.service-card`, `.service-area-card`, `.booking-choice-card`, `.activity-item`, `.article-card`, `.article-submission`) declares `position: relative; overflow: hidden;` and a `::before` pseudo-element: `height: 3px; background: var(--color-accent); transform: scaleX(0); transform-origin: left center;` that animates to `scaleX(1)` on `:hover` over `0.32s`. This is the signature hover affordance — do not duplicate with a top border (it shifts layout).
3. **Section eyebrow as pill** — `.section-eyebrow` is an inline-flex pill (`--radius-pill`, `--color-accent-soft` background, `--color-accent` text, uppercase, weight 700). It pairs with the `.section-title::after` underline (3px accent pill).
4. **Hero showcase gradient bar** — `.hero-showcase-card::before` is a 4px `linear-gradient(90deg, var(--color-accent), var(--color-gold))` top accent; the hero section itself layers a subtle `radial-gradient` accent tint over the paper gradient.
5. **Information-conveying outlines use accent, not gold** — the community calendar `has-activity` / `active-selected` outline uses `var(--color-accent)` (9.33:1) instead of `var(--color-gold)` (2.62:1) to meet the WCAG 3:1 UI-boundary minimum. Gold remains a fill/decoration token only.
6. **Step indicator active ring** — `.step-indicator.active .step-number` uses a `5px` `--color-accent-soft` ring (was 4px) for clearer focus.
7. **Radius scale softened** — `--radius-sm 12px`, `--radius-md 18px`, `--radius-lg 26px` give a more contemporary, softer feel than the prior 8/12/20.
8. **Typography** — `--font-heading: 'Outfit'` (geometric sans) for h1–h6, nav, tabs; `--font-body: 'Inter'` for body/forms/buttons. This aligns the code with the skill's documented standard (prior code used Lora serif). Both loaded from Google Fonts in `variables.css`.

When adding a NEW card-like component, apply pattern #2 (the `::before` accent bar) so the hover language stays unified.

### Buttons

| Class | Style | Padding | Radius |
|-------|-------|---------|--------|
| `.btn-primary` | Filled `--btn-primary-bg` with `--btn-primary-text` | `12px 26px` | `pill` (`--radius-pill`) |
| `.btn-secondary` | Outlined using `--btn-secondary-*` tokens | `12px 26px` | `pill` (`--radius-pill`) |
| `.btn-icon` | Circle | `44x44px` | `50%` |

**Focus State**: Always add a visible outline or box-shadow using the existing focus/accent token for keyboard users.

### Cards

```css
.card {
  background: var(--bg-card);
  border: 1px solid var(--card-border);
  border-radius: var(--radius-md); /* 12px */
  padding: 24px;
  box-shadow: 0 10px 15px -3px var(--color-shadow);
  transition: var(--transition-smooth);
}
```

### Modals

- Overlay: `var(--modal-overlay-bg)` with `backdrop-filter: blur(4px)`
- Container: `max-width: 600px`, `max-height: 90vh`
- Focus trap: First focusable element receives focus on open
- Close: `Escape` key and overlay click

### Forms

- Labels: `0.9rem`, weight `500`, `margin-bottom: 6px`
- Inputs: Full width, `padding: 12px 16px`, `border-radius: 8px`
- Focus: Use `--input-focus-border`; input background, text, and border use `--input-*` tokens
- Error: Red border + `role="alert"` message

### Toast Notifications

- Position: `bottom: 24px; right: 24px`
- Types: `.toast-success`, `.toast-error`, `.toast-info`
- Surface colors: Use `--toast-bg`, `--toast-text`, and the state tokens
- Auto-dismiss: 4 seconds
- Accessibility: `aria-live="polite"` for screen readers

## Animation Patterns

### Global Transition

```css
--transition-smooth: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
```

### Allowed Animations

| Component | Animation | Duration |
|-----------|-----------|----------|
| Modal/Popup | `translateY(20px)` → `0` | `0.3s` |
| Toast | `translateX(120%)` → `0` | `0.4s` |
| Card hover | `translateY(-5px)` | `0.3s` |
| Button hover | `translateY(-1px)` | `0.3s` |

### Reduced Motion

```css
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

## Icon Usage (Font Awesome 6.4.0)

### Pattern

```html
<!-- Always use fa-solid -->
<i class="fa-solid fa-icon-name"></i>

<!-- Icon-only buttons MUST have aria-label -->
<button aria-label="Delete">
  <i class="fa-solid fa-trash"></i>
</button>
```

### Common Icons

| Action | Icon |
|--------|------|
| Close | `fa-xmark` |
| Edit | `fa-pencil` |
| Delete | `fa-trash` |
| Check | `fa-circle-check` |
| Info | `fa-circle-info` |
| Arrow left | `fa-arrow-left` |
| Arrow right | `fa-arrow-right` |

## Naming Conventions

### CSS Classes

- **Block**: `.card`, `.badge`, `.toast`, `.modal`
- **Block-Element**: `.modal-header`, `.modal-body`, `.modal-footer`
- **Block-Modifier**: `.btn-primary`, `.btn-secondary`, `.badge-paid`
- **State**: `.active`, `.selected`, `.disabled`, `.completed`

### IDs (kebab-case)

- `#announcement-banner`
- `#booking-widget`
- `#toast-container`
- `#theme-toggle`

## Decision Tree

```
Is this a NEW component?
  → Check existing patterns first
  → Follow naming conventions
  → Ensure responsive design
  → Test both themes

Is this a STYLE modification?
  → Use CSS variables only
  → Verify contrast ratios
  → Test responsive breakpoints
  → Check dark/light mode

Is this a LAYOUT change?
  → Use existing grid system
  → Test all breakpoints
  → Ensure mobile-first approach

Is this an ACCESSIBILITY fix?
  → Check WCAG requirements
  → Verify keyboard navigation
  → Test with screen reader (if possible)
  → Document contrast ratios
```

## Verification Checklist

Before any frontend delivery:

- [ ] Follows existing component patterns
- [ ] Uses CSS variables (no hardcoded colors)
- [ ] Works in both light and dark themes
- [ ] Responsive at all breakpoints (576px, 768px, 992px)
- [ ] Text meets 4.5:1 contrast ratio minimum
- [ ] Large text meets 3:1 contrast ratio
- [ ] Interactive elements have focus indicators
- [ ] Icon-only elements have aria-labels
- [ ] Forms have associated labels
- [ ] No accessibility regressions
- [ ] Animations respect `prefers-reduced-motion`
