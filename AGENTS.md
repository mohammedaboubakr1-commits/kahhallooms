# KAHHAL LOOMS App — Agent Workflow Instructions

This public repository hosts the **published frontend** of the KAHHAL LOOMS App. Every agent session working on this project MUST strictly follow the workflow, security, and product guardrails below.

---

## 1. Source of Truth on Google Drive

- The full modular project lives in the Google Drive folder `kahhal-looms-command-center`:
  - `Index_Modular/`
  - `Code_Modular/`
  - `build_all.py`
  - `index.html`
  - `styles.css`
  - `sw.js`
  - `Code.gs`
- Always use the Google Drive plugin to read and update files **in-place** in `kahhal-looms-command-center`.

---

## 2. Frontend Workflow

1. **Never** edit compiled `index.html` or `styles.css` directly/alone.
2. Always edit the modular source files inside `Index_Modular/`.
3. Run both build and verification commands and confirm **zero regressions**:
   ```bash
   python3 build_all.py
   python3 build_all.py --check
   ```
4. Update both `Index_Modular/` and the compiled frontend files (`index.html`, `styles.css`, `sw.js`) in-place on Google Drive (`kahhal-looms-command-center`).
5. Push **ONLY** public frontend files (`index.html`, `styles.css`, `sw.js`, icons, `AGENTS.md`, `.gitignore`, `.agents/environment.json`) to GitHub `main` — and ONLY when the Live Deploy Gate below is satisfied.

---

## 3. Backend / Apps Script Workflow & Safe Deployment via `clasp`

1. Always edit backend code inside `Code_Modular/`.
2. Run both build and verification commands and confirm **zero regressions** (all gates must pass):
   ```bash
   python3 build_all.py
   python3 build_all.py --check
   ```
3. Save updated `Code_Modular/` files and the compiled `Code.gs` back to Google Drive (`kahhal-looms-command-center`).
4. **Safe Apps Script Deployment via `clasp`**:
   - Always run `clasp` inside `/tmp/clasp-work` (**outside** the Git repo).
   - Before pushing, check/pull live script status (`clasp pull`) so no manual edits are overwritten.
   - **Match the exact live Apps Script file structure** (7 files total):
     - `appsscript.json`
     - `Index.html`
     - `01_Config_Auth_Backup.js` (Apps Script `01_Config_Auth_Backup.gs`)
     - `02_Helpers_Data_Drive.js` (Apps Script `02_Helpers_Data_Drive.gs`)
     - `03_API_Router.js` (Apps Script `03_API_Router.gs`)
     - `04_Catalog_Quotations.js` (Apps Script `04_Catalog_Quotations.gs`)
     - `05_Finance_VAT_Briefing.js` (Apps Script `05_Finance_VAT_Briefing.gs`)
   - **NEVER** push `Code.gs` alongside `01..05` (or push a single `Code.gs` in place of the 5 modular files), and always preserve `appsscript.json` and `Index.html` in `/tmp/clasp-work`.
   - Ensure `python3 build_all.py --check` passes all gates before pushing/deploying.
   - **ALWAYS** update the existing deployment using:
     ```bash
     clasp deploy -i "$APPS_SCRIPT_DEPLOYMENT_ID"
     ```
   - **NEVER** create a brand-new deployment URL.
   - If `clasp` is not configured in the environment, clearly inform the user that `Code_Modular/` and `Code.gs` have been updated on Google Drive and are ready to paste/deploy.

---

## 4. Live Deploy Gate

- **Only push to GitHub or deploy to Apps Script when the user explicitly asks to publish/deploy.**
- Otherwise, prepare changes, run `python3 build_all.py --check`, show a concise summary of what changed, and wait for the user's approval before pushing or deploying.

---

## 5. Strict GitHub Security Rules

- This GitHub repository is **PUBLIC**.
- **NEVER** stage, commit, or push any of the following to GitHub:
  - `Code_Modular/`
  - `Index_Modular/`
  - `Code.gs`
  - `.clasprc.json`
  - `.clasp.json`
  - Tokens, API keys, or secrets
  - Private Google Drive, Google Sheet, or Apps Script IDs
- **NEVER** print `$CLASP_RC_B64` or `~/.clasprc.json` (or any other secret values) in chat or logs.
- Always run and verify `git status` before every commit and push.

---

## 6. Product & Design Guardrails

- **Brand Assets**: Keep all existing logos (`KL-Horizontal.png`, `KL-Monogram.png`) 100% untouched.
- **Gemini Model Lock (Gate D)**: Strictly keep the locked **Gemini 3.x** models (e.g., Gemini 3.8 Flash / Gemini 3.x) across all code and Apps Script modules — **NEVER** downgrade to or introduce legacy Gemini 1.5, 2.0, or 2.5 models. Preserve all `build_all.py --check` gates.
- **Data Architecture**: Never reference the retired `Product Variant Master` or Odoo migration — the SKU catalog lives in `Stock_Audit`.
