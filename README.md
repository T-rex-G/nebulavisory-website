# Nebulavisory

**See beyond the noise. Act with clarity.**

Independent cybersecurity research & engineering · responsive product preview

A light, product-led website with a contained procedural WebGL hero, clear capability cards, a readable research method and a fictional early-access experience.

![Desktop WebP preview of the Nebulavisory landing page](docs/previews/desktop.webp)

## Preview deliverables

The stills use reduced motion. WebP and PNG versions are included; PNG full-page captures preserve the original image dimensions.

| Layout | Opening view | Full page |
| --- | --- | --- |
| Narrow phone | [WebP](docs/previews/narrow.webp) · [PNG](docs/previews/narrow.png) | [WebP](docs/previews/narrow-full.webp) · [PNG](docs/previews/narrow-full.png) |
| Phone | [WebP](docs/previews/phone.webp) · [PNG](docs/previews/phone.png) | [WebP](docs/previews/phone-full.webp) · [PNG](docs/previews/phone-full.png) |
| Tablet | [WebP](docs/previews/tablet.webp) · [PNG](docs/previews/tablet.png) | [WebP](docs/previews/tablet-full.webp) · [PNG](docs/previews/tablet-full.png) |
| Desktop | [WebP](docs/previews/desktop.webp) · [PNG](docs/previews/desktop.png) | [WebP](docs/previews/desktop-full.webp) · [PNG](docs/previews/desktop-full.png) |
| Wide desktop | [WebP](docs/previews/wide.webp) · [PNG](docs/previews/wide.png) | [WebP](docs/previews/wide-full.webp) · [PNG](docs/previews/wide-full.png) |

The [waitlist dialog](docs/previews/waitlist.webp) ([PNG](docs/previews/waitlist.png)) shows the local preview flow. To interact with the standalone prototype, download [Nebulavisory.html](docs/previews/Nebulavisory.html) and open it in a browser that permits local scripts.

### Scrolling and interaction videos

These recordings show actual scrolling through the hero, editorial sections, research method, early-access section and footer:

- **Desktop:** [MP4](docs/motion/desktop-scroll.mp4) · [animated WebP](docs/motion/desktop-scroll.webp)
- **Phone:** [MP4](docs/motion/phone-scroll.mp4) · [animated WebP](docs/motion/phone-scroll.webp)

Additional interaction recordings are available for [desktop](docs/motion/desktop.mp4) ([animated WebP](docs/motion/desktop.webp)) and [phone](docs/motion/phone.mp4) ([animated WebP](docs/motion/phone.webp)).

## Explore the preview

- Move across the contained hero field to bend the procedural aperture. Scroll to move the scene through the page.
- Pause or replay motion with the hero control. Reduced-motion preferences start in a static state.
- Scroll through the approach, capabilities and four research movements. Every chapter remains in the normal document flow at every viewport size.
- Open the mobile navigation and information dialogs with the header controls. The waitlist accepts only its fictional fixtures, including `demo@example.test`.

The waitlist is a fictional, local simulation only: it collects no registrations, stores no signup data, sets no cookies, sends no email and uses no analytics. Contact links open the device’s mail app.

## Run locally

Use Node `>=22.23.4` and the checked-in lockfile.

```sh
npm ci
npm run check
npm run build
npm run offline
npm run review
```

`npm run offline` creates `Nebulavisory.html` at the project root. The review command serves the static build at `http://127.0.0.1:4326/` with the supplied preview headers.

For browser tests, build first and run `npx playwright test --project=chromium`. Set `CHROMIUM_PATH` to a local Chromium binary. Firefox and WebKit require their own Playwright browser installations.

To regenerate stills and interaction recordings, keep the review server running, provide Chromium and FFmpeg, then run `node scripts/capture.mjs`. Run `node scripts/scroll-capture.mjs` for the dedicated actual-scroll recordings.

## Assets and licenses

The site retains the original Nebulavisory mark and uses a project-generated WebP poster with a locally rendered Three.js aperture. Instrument Sans, Geist Mono and Tailwind are self-hosted; dependency notices are included in [public/licenses](public/licenses). The visuals are simulated and do not represent monitored systems, live events or a threat map.

[Visual direction](docs/design.md) · [Engineering decisions](docs/architecture.md) · [Research references](docs/references.md) · [Verification](docs/verification.md)
