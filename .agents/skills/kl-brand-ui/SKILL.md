---
name: kl-brand-ui
description: Enforce KAHHAL LOOMS Quiet Luxury mobile-first UI rules across Light Mode, OLED Dark Mode, typography, component geometry, zero-crop rug display, and protected brand assets. Use for any frontend, CSS, layout, or visual change in Index_Modular/.
---

# KAHHAL LOOMS — Quiet Luxury UI & Brand Guardrails

Apply this skill whenever creating, modifying, or reviewing any UI, CSS, or layout code in `Index_Modular/` for the KAHHAL LOOMS App.

## 1. Color System

### Light Mode (Default)
- **Page background:** `#F1F1EF` (warm off-white)
- **Card / surface background:** `#FFFFFF`
- **Borders:** `1px solid rgba(61,57,53,0.10)`
- **Primary text:** `#3D3935`
- **Muted / secondary text:** `#7A7269`
- **Gold accents:** `#B18E66` (primary gold) and `#8C7358` (deep gold / hover / emphasis)
- **Hard ban:** **ZERO** brown or sepia gradients or backgrounds anywhere in Light Mode — explicitly including the **Login** screen and **Gallery** views.

### Dark Mode (Pure OLED)
- **Page background:** `#000000` (pure OLED black)
- **Main cards:** `#161617`
- **Secondary cards / inputs:** `#201F1E`
- **Borders:** `rgba(255,255,255,0.09)`
- **Gold accents:** `#B18E66`

## 2. Typography & Numeric Alignment

- **Font stack:** `Plus Jakarta Sans` (Latin) paired with `IBM Plex Sans Arabic` (Arabic).
- **Tabular figures:** Always apply `font-variant-numeric: tabular-nums` on all prices, currencies, exchange rates, discounts, VAT figures, subtotals, and totals so columns and summaries align cleanly.

## 3. Mobile-First Component Geometry

- **Buttons:** Use uniform rounded-rectangle buttons with `border-radius: 14px`.
- **Action layouts on mobile:** Arrange multi-action button groups in clean `2x2` grids on mobile viewports — **never** cramped horizontal rows of circular pills or overflowing icon chips.
- **Touch targets & spacing:** Keep button heights, padding, and gaps consistent across cards, modals, and toolbars.

## 4. Zero-Crop Rug Photography

- All rug and carpet product images MUST use `object-fit: contain` (zero-crop display) so full borders, fringes, proportions, and patterns remain visible.
- Never apply `object-fit: cover` to rug imagery.

## 5. Protected Brand Assets

- Keep the following logo assets **100% untouched** (never modify, overwrite, re-encode, or replace):
  - `KL-Stacked-Gold.png`
  - `KL-Horizontal.png`
  - `KL-Monogram.png`

## 6. Quick Verification Checklist

Before finishing any UI change:
1. Confirm edits were made only inside `Index_Modular/` (never directly to compiled `index.html` or `styles.css`).
2. Verify Light Mode has zero brown/sepia backgrounds or gradients (especially on Login and Gallery).
3. Verify Dark Mode uses `#000000` / `#161617` / `#201F1E` / `rgba(255,255,255,0.09)` / `#B18E66`.
4. Verify `Plus Jakarta Sans` + `IBM Plex Sans Arabic` and `tabular-nums` on all financial/numeric displays.
5. Verify buttons use `border-radius: 14px` and clean `2x2` grids on mobile (no cramped circular pill rows).
6. Verify all rug displays use `object-fit: contain`.
7. Verify `KL-Stacked-Gold.png`, `KL-Horizontal.png`, and `KL-Monogram.png` are unmodified.
