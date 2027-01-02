---
name: kl-prelaunch-audit
description: Adversarial pre-launch audit checklist for any finance, sales, VAT, quotation, or stock change in the KAHHAL LOOMS App. Verifies fail-closed currency conversion, sheet formula protection, LockService concurrency/idempotency, partial multi-SKU sales handling, and build_all.py Gates A through D.
---

# KAHHAL LOOMS — Adversarial Pre-Launch Audit

Run this adversarial audit before shipping **any** change touching finance, sales, VAT, quotations, currency conversion, or stock/trials state. Assume edge cases, retries, partial payloads, and concurrent requests will happen in production.

## 1. Non-EGP Currency Conversion (Fail Closed)

- Trace every code path that accepts a currency other than `EGP` (e.g., `USD`, `EUR`, `GBP`, `AED`, `SAR`).
- Verify conversion **fails closed** (rejects the request with a clear error) whenever `exchangeRate` is missing, `NaN`, `null`, `undefined`, or `<= 0`.
- Confirm no silent fallback to `1`, `0`, or stale cached rates exists on financial writes, quotations, sales, or VAT calculations.

## 2. Spreadsheet Formula Protection (`1_Input_Sales` & `3_Input_VAT`)

- Verify writes to `1_Input_Sales` and `3_Input_VAT` **never overwrite** existing populated rows.
- Verify formula columns are preserved (never clobbered with static values, blank strings, or shifted ranges).
- Confirm row-append logic targets the true next empty data row without corrupting trailing summary/total rows or array formulas.

## 3. Concurrency & Duplicate-Request Guards (Stage 2 / Stage 3 Sales)

- Verify `LockService.getScriptLock()` (with proper `tryLock` timeout handling and `finally { lock.releaseLock(); }`) wraps all Stage 2 and Stage 3 sales mutations.
- Verify duplicate-request / idempotency guards prevent double-booking revenue, duplicate VAT entries, or double-deducting inventory on rapid double-clicks, client retries, or flaky mobile networks.

## 4. Partial Multi-SKU Sales & `Trials_Reserved` Integrity

- Test/trace multi-SKU trial or reservation orders where a customer buys only a subset of reserved rugs and returns or keeps the rest on trial.
- Verify **only the actually sold SKUs** are marked `Sold` in `Trials_Reserved` (and inventory).
- Confirm unsold SKUs from the same order/trial remain untouched or transition only to their explicitly requested status — never bulk-marked `Sold`.
- Confirm SKU catalog references use `Stock_Audit` (never the retired `Product Variant Master`).

## 5. Automated Build & Security Gates (`python3 build_all.py --check`)

Run `python3 build_all.py --check` and explicitly verify all four gates pass:

- **Gate A (Zero Leaked Secrets / IDs):** No API keys, OAuth tokens, `.clasprc.json` contents, or private Google Drive / Sheet / Apps Script IDs in public frontend files or repository files.
- **Gate B (JS Syntax Verification):** `node --check` passes cleanly on all compiled/modular JavaScript bundles with zero syntax errors.
- **Gate C (Schema Contracts):** All frontend/backend API action names, payload keys, and sheet column contracts match without drift.
- **Gate D (Gemini Model Lock):** Strictly locked **Gemini 3.x** models only across all frontend and Apps Script modules — **NEVER** downgrade to or introduce legacy Gemini `1.5`, `2.0`, or `2.5` models.

## 6. Audit Sign-Off Report

Before approving release, report pass/fail status for each of the 5 sections above with exact file/function references for any findings. Block deployment if any item fails.
