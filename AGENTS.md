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
5. Push **ONLY** public frontend files (`index.html`, `styles.css`, `sw.js`, icons, `AGENTS.md`) to GitHub `main`.

---

## 3. Backend / Apps Script Workflow

1. Always edit backend code inside `Code_Modular/`.
2. Run both build and verification commands and confirm **zero regressions**:
   ```bash
   python3 build_all.py
   python3 build_all.py --check
   ```
3. Save updated `Code_Modular/` files and the compiled `Code.gs` back to Google Drive (`kahhal-looms-command-center`).
4. **Deployment**:
   - If `clasp` is configured in the environment, deploy `Code.gs` to the existing Apps Script deployment ID.
   - Otherwise, clearly inform the user that `Code.gs` has been updated on Google Drive and is ready to paste/deploy.

---

## 4. Strict Security Rules

- This GitHub repository is **PUBLIC**.
- **NEVER** commit, stage, or push any of the following to GitHub:
  - `Code_Modular/`
  - `Code.gs`
  - `.clasprc.json`
  - Tokens, API keys, or secrets
  - Private Google Drive, Google Sheet, or Apps Script IDs
- Always run and verify `git status` before every commit and push.

---

## 5. Product & Design Guardrails

- **Brand Assets**: Keep all existing logos (`KL-Horizontal.png`, `KL-Monogram.png`) 100% untouched.
- **Model & Quality Gates**: Preserve the **Gemini 3.x** model lock and all `build_all.py --check` gates.
- **Data Architecture**: Never reference the retired `Product Variant Master` or Odoo migration — the SKU catalog lives in `Stock_Audit`.
