# Modal and overlay regression checks

All modal views use `SiteDialog` (`src/components/ui/site-dialog.tsx`).
It is mounted only when open and calls the native `showModal()` API, so
page-level stacking contexts cannot cover the dialog. Supply a visible
close control with `data-modal-initial-focus`, pass the callback that
updates the caller's open state, and keep long content in an independently
scrollable region. The modal owns background dismissal and Escape. If a
nested full-screen layout is intended as the backdrop, mark it with
`data-modal-backdrop`. Do not give the marker to content panels.

Use `lockPageScroll` for non-modal overlays (such as the mobile navigation)
that also need to lock scrolling. Release the returned lock on cleanup.
Do not reset `document.body.style.overflow` independently.

## Run the regression checks

Start the usual dev server (`pnpm dev`) or set the preview address using
`BASE_URL`. The checks use Playwright installed in a temporary directory,
so they do not change this project's dependencies or lockfile.

Windows PowerShell (run from repo root):

```powershell
$TestTools = Join-Path $env:TEMP "octalve-modal-tests"
npm install --prefix $TestTools --no-save playwright
& "$TestTools\node_modules\.bin\playwright.cmd" install chromium
$env:PLAYWRIGHT_MODULE = Join-Path $TestTools "node_modules\playwright"
$env:BASE_URL = "http://localhost:3000"
node tests/package-modal-regression.mjs
node tests/overlay-regression.mjs
node tests/smart-widget-regression.mjs
```

The package suite checks both Lab and Leap at desktop, phone portrait
and phone landscape sizes: reachable close control, native dialog,
scroll lock, keyboard focus, Escape, outside click, focus restoration,
and closing after internal scrolling. The wider suite exercises the
homepage and branding previews, Leap Traction, portfolio, Consult
booking, contact booking, Suite booking, and Vault product details across the same viewport sizes. Octalve Smart
is now a non-modal panel and has its own widget regression suite; it
must not lock page scrolling or enter the native modal top layer. Booking embeds are
stubbed; these checks do not submit bookings. The dormant welcome popup
can also be tested if re-enabled. These are Chromium browser checks;
also review iOS Safari and the real booking embed before production
release.
