# Holding header and first-section layout

Use the shared `SiteShell` (or `ModelShell`, which supplies the model background)
for every public page with the Holding header and footer.

- Standard: `<SiteShell>…</SiteShell>` — content begins below the sticky header.
- Immersive: `<SiteShell layout="immersive">…</SiteShell>` — the first hero's
  background starts at viewport y=0. Add `holding-hero` to the actual hero
  root (not an outer wrapper or the inner text). Put the image/video/gradient
  on or absolutely inside that root. The root automatically reserves the
  measured header height before its content.
- Secondary navigation: `<ModelShell secondaryNavigation={<SomeStripNav />}>…</ModelShell>`
  — the secondary nav stays below the primary header and before main content.
  This mode intentionally never overlaps menus.

Optional `holding-hero-screen` gives the hero a stable 100svh minimum (not a
fixed height); content may grow for small/short displays. Use
`[--holding-hero-space:2rem]` and responsive variants for any existing
hero-root top padding. Do not combine a manual header-height padding/margin
with these classes. Inner content may keep its intentional spacing.

Header height is measured via ResizeObserver on its border box, including
utility-bar wrapping. A pre-hydration fallback is supplied by CSS. The same
measurement drives the immersive main offset, safe content inset, mobile
menu height and anchor scrolling. The actual sticky header remains in the
document flow and native SiteDialog overlays remain in the browser top layer.
No headerless route is assigned a scroll offset.

## Regression checks

With the actual website running, use the existing package modal regression
and `node tests/header-hero-regression.mjs`. Set BASE_URL to a local server or
preview URL. The check requires Playwright (it is not a production dependency).
It covers 10 responsive viewports, all opted-in immersive routes, secondary
navigation routes and standard form/content routes. If using a protected
preview, run locally with access or authentication established in the test
environment.
