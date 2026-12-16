# Directory Release 1 — 2026-12-16

## Baseline and scope

The signed-in Netlify dashboard says this project has never deployed successfully. The public Cloudflare Worker currently has 27 apps, matching the catalog at `8f7acfd1c3da240fa3cffbeecdc5f1013c901e6e`. Its active Worker version was shown as `ab933fe1` in the Cloudflare editor. The exact source revision of that deployed artifact is not exposed by the UI; this branch uses the matching 27-app source baseline and preserves the existing services.

`main` is being fast-forwarded to this tested release, preserving all existing history. PR #3 (the larger learning-suite integration) and PR #11 (category prototype) remain separate. This release does not deploy all 43 entries from that integration branch or change the separate Sites mirror. Keep those branches for later reconciliation. No Netlify content or storage was deleted.

## Behavior

- Six bilingual clickable categories, with cross-category discovery from one record per app.
- Search and audience, level, language, connectivity and simulation filters. URL state survives refresh and browser Back/Forward.
- Compact Open / Save / Details cards; distinguish local tools and separately hosted sites. Providers are destination domains, not ownership claims.
- Device-local saved tools, JSON backup/import, printing and public-ID-only shared collections; blocked storage and invalid imports recover without touching lesson drafts.
- Four suggested learning sequences, including a prominent girls' education collection. These await teacher review.
- Dedicated pathways, community ideas, future concepts, offline guidance and School Connect explanation. Legacy pathway and crew anchors forward to their new pages. Existing tool URLs remain unchanged.
- Low-data setting pauses decorative animation; media remains opt-in. Scoped portal cache cleanup cannot delete other feature packs.

## Hosting

Existing Worker: `khmerone`; account and non-secret D1/R2 identifiers were checked in its dashboard. The Vite configuration now has the existing resource identifiers as defaults so a fresh Cloudflare build cannot accidentally omit those bindings when the ignored local infrastructure file is absent. Secret values are never included in source. Cloudflare production builds `main` using `pnpm run build` and deploys with `pnpm run deploy:cloudflare`, which includes `--keep-vars`. No database migration is needed for this directory release.

Keep the workers.dev address available: browser-local drafts, progress and caches do not migrate between origins. Explain export/backup before any eventual custom-domain switch. Do not delete the old deployment; it is the rollback option. Preserve unrelated Workers and all DNS records unless a specifically verified Khmer One hostname is being migrated.

## Validation before preview

- TypeScript and repository lint passed.
- All 54 tests passed, including six new directory/cache regression checks.
- Production build and Cloudflare dry run passed with existing bindings.
- Workers-runtime rendering passed for home, five new pages, search, all eight Learning Studio pages, Teacher Audio Maker and unknown-tool 404.

## Remaining verification

Hosted Cloudflare preview checks passed for all six category counts, keyboard activation, search empty-state recovery, grade filtering, browser Back, saved-list persistence after navigation/reload, Details, public-ID sharing, Khmer/English switching and low-data controls. A short live Khmer speech request produced playable audio (1.872 seconds, no media error) and a short English-to-Khmer translation returned translated text. These establish those requests worked, not pronunciation or translation quality. The browser viewport override did not actually change the observed 2560px viewport; mobile emulation is therefore not claimed. Production verification follows publication. Automated checks alone do not establish live service success. Qualified Khmer review, teacher approval of the collections, real low-end phones, slow-connection classroom testing, and the two-teacher/6–10-learner pilot remain human validation tasks. Catalog source-review dates are not falsely labeled as external live-test dates.

The canonical and sharing metadata and reusable home-bar default use the existing workers.dev address. The custom domain is not connected to this Worker.
