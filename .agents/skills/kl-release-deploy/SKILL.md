---
name: kl-release-deploy
description: Standardized end-to-end release, build, Google Drive sync, GitHub frontend push, and Apps Script clasp deployment checklist for the KAHHAL LOOMS App. Use before building, syncing, committing, or deploying any frontend or backend change.
---

# KAHHAL LOOMS — End-to-End Release & Deploy Checklist

Follow this checklist in order for every frontend or backend release. Never skip verification gates or deploy without explicit user approval.

## 1. Edit Modular Sources Only

- **Frontend:** Edit ONLY inside `Index_Modular/`. Never edit compiled `index.html` or `styles.css` directly.
- **Backend:** Edit ONLY inside `Code_Modular/`. Never edit compiled `Code.gs` directly.

## 2. Consistent Version Bump

When cutting a release, bump the version string consistently across all versioned files:
- `Index_Modular/00_Head.html`
- `Index_Modular/02_Body_Markup.html`
- `Index_Modular/03_Core_Auth_CRM_Nav.js`
- `Index_Modular/08_VAT_Analytics_SW.js`
- `sw.js`
- Relevant `Code_Modular/` module(s) if backend code changed

## 3. Build & Run All Verification Gates

Run both build and check commands and confirm **zero regressions** across all gates (including Gate D Gemini 3.x model lock):

```bash
python3 build_all.py
python3 build_all.py --check
```

Do not proceed if any gate fails.

## 4. Sync to Google Drive (Source of Truth)

Update both modular source folders (`Index_Modular/` and/or `Code_Modular/`) and compiled outputs (`index.html`, `styles.css`, `sw.js`, `Code.gs`) **in-place** in the Google Drive folder `kahhal-looms-command-center`.

## 5. Live Deploy Gate (Explicit User Approval Required)

- **STOP** before pushing to GitHub or deploying to Apps Script unless the user has explicitly asked to publish/deploy.
- Present a concise summary of changes and `build_all.py --check` results, then wait for approval.

## 6. Frontend Deploy (GitHub `main` — Public Repo)

Only when approved:
1. Run `git status` and verify **ONLY** public frontend files are staged/modified (`index.html`, `styles.css`, `sw.js`, icons, `AGENTS.md`, `.gitignore`, `.agents/`).
2. **NEVER** stage, commit, or push:
   - `Code_Modular/`
   - `Index_Modular/`
   - `Code.gs`
   - `.clasprc.json`
   - `.clasp.json`
   - Any tokens, API keys, secrets, or private Google Drive / Sheet / Apps Script IDs
3. Commit and push to `main`, then confirm `git status` is clean.

## 7. Backend Deploy (Apps Script via `clasp`)

Only when approved:
1. Work strictly inside `/tmp/clasp-work` (**outside** the Git repository).
2. Run `clasp pull` first to inspect live script state and ensure no manual edits are overwritten.
3. Verify the exact live **7-file** Apps Script structure is preserved:
   - `appsscript.json`
   - `Index.html`
   - `01_Config_Auth_Backup.js` (`.gs` in Apps Script)
   - `02_Helpers_Data_Drive.js` (`.gs` in Apps Script)
   - `03_API_Router.js` (`.gs` in Apps Script)
   - `04_Catalog_Quotations.js` (`.gs` in Apps Script)
   - `05_Finance_VAT_Briefing.js` (`.gs` in Apps Script)
4. Copy updated `01..05` files into `/tmp/clasp-work` — **NEVER** push `Code.gs` alongside `01..05` or replace the 5 modular files with `Code.gs`, and always preserve `appsscript.json` and `Index.html`.
5. Run `clasp push`.
6. **ALWAYS** update the existing live deployment in-place (never create a new deployment URL):

```bash
clasp deploy -i "$APPS_SCRIPT_DEPLOYMENT_ID"
```

7. Never print `$CLASP_RC_B64`, `~/.clasprc.json`, or any secret/ID values in chat or logs.
