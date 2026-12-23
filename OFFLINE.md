# Offline release checklist

The web app is a PWA from version 1.16.1. All local profile keys, loading, saving, reset and import/export are unchanged. Cache Storage stores only the versioned public app shell, not player data or remote APIs. First load and OCR libraries may need the internet. Storage persistence is optional; JSON backups remain important. Installed web apps may have different storage isolation depending on platform/browser.

For **every release**, update `RELEASE` in `sw.js` to match the version in `index.html`, and keep `REQUIRED` in sync with all local runtime scripts (including query strings) and bundled assets. A worker activates only after the app's open tabs have closed; do not call `skipWaiting()` on install. Test with `node test-sw.cjs` and test a real mobile offline launch before wider distribution.

Next step: authenticated, separate account storage with optimistic revision checks, explicit linking of existing local profile and conflict resolution. No account is required to use the PWA.
