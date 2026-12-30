# BEQVA MAGAZIN · separate preview

Use Node 24, npm ci inside edition, then point BEQVA_SOURCE to the store source root (read-only). npm run build validates all product references against src/data/previewPhotoCatalog.json, the original magazine allowlist and native/staging-public.json. Only client credentials are built. No checkout. Run node preview.mjs from edition and open http://127.0.0.1:48172/ar/ or /de/admin. Login uses staging accounts only. The owner needs a verified TOTP and the active owner role. Sessions stay in memory.

## Data

schema.sql describes a fresh installation only. Staging already has magazin_isolated_editorial_community and magazin_preserve_published_copy. Do not replay. refs contains only the 631 verified IDs. Future approved feed changes require validating IDs before inserting new references, retaining referenced history. Do not copy private tables or prices. Store link and image flags require separate product and rights approval. A privileged confirmed_orders mapping plus a matching delivered paid non-mock order is required for badges. No public writer for this mapping. New reviews require moderation. Analytics count opt-in interactions only. Owner edits published content with revision checks. Schedule the issue before its articles. Titles, artwork and content are localized independently. Native on-device AI appears only when already available, otherwise copy the briefing. Review output manually.

## Evidence and release

- node --test test/db.test.mjs uses isolated PostgreSQL with synthetic identities, not customer data.
- node test/pages.mjs checks generated pages, references and directions.
- Set PW_MODULE to playwright-core ESM entry, install Chromium and WebKit, start preview, run node test/browser.mjs and node test/editor.mjs. Editor uses mocked network only. No live owner claim.
- Publish only a protected preview from dist to a dedicated project. The compact ZIP uses localized SPA fallback for product pages. Never publish the repository root or replace the existing site. Keep noindex, commerce off, and staging auth isolated. Validate domain routing, legal pages, licensed images, owner MFA, real accounts and moderation before public availability. Do not point the store to this build. Future app integration can open localized HTTPS paths in a browser view.
