# BEQVA MAGAZIN · separate preview

Use Node 24, npm ci inside edition, then point BEQVA_SOURCE to the store source root (read-only). npm run build validates all product references against src/data/previewPhotoCatalog.json, the original magazine allowlist and native/staging-public.json. Only client credentials are built. No checkout. Run node preview.mjs from edition and open http://127.0.0.1:48172/ar/ or /de/admin. Login uses staging accounts only. The owner needs a verified TOTP and the active owner role. Sessions stay in memory.

## Data

schema.sql describes a fresh installation only. Staging already has magazin_isolated_editorial_community and magazin_preserve_published_copy. Do not replay. refs contains only the 631 verified IDs. Future approved feed changes require validating IDs before inserting new references, retaining referenced history. Do not copy private tables or prices. Store link and image flags require separate product and rights approval. A privileged confirmed_orders mapping plus a matching delivered paid non-mock order is required for badges. No public writer for this mapping. New reviews require moderation. Analytics count opt-in interactions only. Owner edits published content with revision checks. Schedule the issue before its articles. Titles, artwork and content are localized independently. Native on-device AI appears only when already available, otherwise copy the briefing. Review output manually.

## Evidence and release

- node --test test/db.test.mjs uses isolated PostgreSQL with synthetic identities, not customer data.
- node test/pages.mjs checks generated pages, references and directions.
- Set PW_MODULE to playwright-core ESM entry, install Chromium and WebKit, start preview, run node test/browser.mjs and node test/editor.mjs. Editor uses mocked network only. No live owner claim.
- Publish only a protected preview from dist to a dedicated project. The compact ZIP uses localized SPA fallback for product pages. Never publish the repository root or replace the existing site. Keep noindex, commerce off, and staging auth isolated. Validate domain routing, legal pages, licensed images, owner MFA, real accounts and moderation before public availability. Do not point the store to this build. Future app integration can open localized HTTPS paths in a browser view.

## Phase 2 · deployed targets

- Public reader https://magazin.beqva.de/ar/ built with MAGAZIN_READER=1 then node pack.mjs. Deploy edition.zip only. Static pages for 69 beauty brands and four sourced profiles. Other product routes use noindex fallback. 625 in scope, six archive-only. Five aliases retain original IDs for store and reviews. 740 hashes match; no packaging licenses inferred.
- Separate remote staging https://beqva-magazin-studio.pages.dev/ar/admin built without MAGAZIN_READER then node pack.mjs --studio. Never deploy studio.zip on reader. Staging has the operations migration. Fresh isolated install needs schema.sql and operations.sql, seed refs and set fragrance for the 226 corresponding IDs. No public review sync or production account bridge. Test owner MFA before releasing content. Review images before approval. No real purchases or automatic partner activation.
- Import JSON arrays up to 100 rows and 45k characters. All have kind and unique lowercase hyphenated code. product requires brand, name, rights, source and optional gtin. partner needs host. offer requires partner code, product ID, url and integer eurCents. commission requires offer code, report and signed integer eurCents. Drafts only. partners.mjs is isolated until trusted approval, partner feed and analytics are available. No live commissions.
- store-link.mjs compares the 24 public files and five headers to immutable deployment 8bb81e52. Run with https://beqva.de/ --verify only. Homepage link is the sole change.
- Search Console verified, sitemap submitted. Initial fetch error remains unconfirmed. German and Arabic homepages queued. Run node test/published.mjs with PW_MODULE to check live anonymous access.

### Publication boundary
GitHub Pages main is the retired HeuteBlick redirect at f603e09. Keep archive/heuteblick-a25d8e5. Never merge the editorial branch into Pages main or restore its historical news workflow. Deploy only the selected zip to the matching Cloudflare project.
Local review only: create ../../magazin-review outside Git. Run python screen.py ../../magazin-review/obf.gz ../../magazin-review then node review.mjs for the Open Beauty Facts ODbL source review. No automatic import, no image reuse, check labels, GTIN duplicates, rights and contradictory variants manually. Never include these candidates in public counts.
After build and with BEQVA_SOURCE, run node proof.mjs then PW_MODULE pointing to Playwright and node export-proof.mjs for a private proof run. Use a clean output directory. Review every product, especially overlays and label accuracy. No proof is cleared for publication. The atlas is original editorial artwork, never evidence of ingredients.

### Reader verification
Search Console reported success for sitemap.xml (432 discovered URLs on 2026-12-30), Arabic live inspection eligible, not proof of inclusion. Cloudflare rule BEQVA MAGAZIN | Verified search crawlers (read only) limits bot exception to verified search crawlers and static read paths on magazin.beqva.de. Do not widen.
Run python labels.py against local review data before builds when refreshing. The ODbL reference directory is separate from editorial products. 1,812 attributed records of 6,730 candidates after automated screening. No ingredients or third-party photos released. The illustrated tin is not a manufacturer photograph.
Studio statement preview only totals commissions within the most recent 100 intake rows. It is not a full ledger. Keep staging identities out of public reader.
