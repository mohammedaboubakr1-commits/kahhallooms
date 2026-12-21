KAHHAL LOOMS — Command Center v4.5 (Warm Umber & Bento Dock)
==============================================================

Files Included:
1. index.html        -> Main PWA application (Warm Umber & Kahhal Gold theme)
2. manifest.json     -> PWA manifest (installable on Mobile & Desktop)
3. sw.js             -> Service Worker for offline caching
4. Code.gs           -> Google Apps Script backend (paste into Extensions -> Apps Script)
5. KL-Horizontal.png -> Official Kahhal Looms horizontal logo (used in header)
6. icon-192.png      -> Mobile App Icon (192x192, KL Monogram on Warm Umber)
7. icon-512.png      -> Mobile App Icon (512x512, KL Monogram on Warm Umber)

How to Deploy (GitHub Pages + Google Apps Script):
1. Upload index.html, manifest.json, sw.js, KL-Horizontal.png, icon-192.png, and icon-512.png
   to the root of your GitHub repository.
2. Open your "KAHHAL LOOMS - Command Center" Google Sheet -> Extensions -> Apps Script.
3. Paste the contents of Code.gs -> Save -> Deploy -> New deployment -> Web app (Access: Anyone).
4. Open your live GitHub Pages URL -> tap the Lock icon in the top-right -> paste the Web App URL -> Save & Sync.
