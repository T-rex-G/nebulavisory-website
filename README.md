# Nebulavisory

**See Beyond The Unseen**

Independent cybersecurity research & engineering · cinematic pre-launch preview

A monochrome editorial site built around an original procedural WebGL aperture, responsive navigation, a sequential research chamber and a fictional early-access experience.

![Desktop WebP preview of the Nebulavisory landing page](docs/previews/desktop.webp)

## Preview deliverables

The stills use reduced motion. WebP and PNG versions are included; the PNG full-page captures preserve the original image dimensions.

| Layout | Opening view | Full page |
| --- | --- | --- |
| Phone | [WebP](docs/previews/phone.webp) · [PNG](docs/previews/phone.png) | [WebP](docs/previews/phone-full.webp) · [PNG](docs/previews/phone-full.png) |
| Tablet | [WebP](docs/previews/tablet.webp) · [PNG](docs/previews/tablet.png) | [WebP](docs/previews/tablet-full.webp) · [PNG](docs/previews/tablet-full.png) |
| Desktop | [WebP](docs/previews/desktop.webp) · [PNG](docs/previews/desktop.png) | [WebP](docs/previews/desktop-full.webp) · [PNG](docs/previews/desktop-full.png) |

The very tall phone and tablet full-page WebPs are resized to fit WebP's dimension limit; use the PNG links for the unresized captures. The [waitlist dialog](docs/previews/waitlist.webp) ([PNG](docs/previews/waitlist.png)) shows the local preview flow.

### Scrolling and interaction videos

These recordings show actual scrolling through the hero, editorial sections, research sequence, early-access section and footer:

- **Desktop:** [MP4](docs/motion/desktop-scroll.mp4) · [animated WebP](docs/motion/desktop-scroll.webp)
- **Phone:** [MP4](docs/motion/phone-scroll.mp4) · [animated WebP](docs/motion/phone-scroll.webp)

Additional interaction recordings are available for [desktop](docs/motion/desktop.mp4) ([animated WebP](docs/motion/desktop.webp)) and [phone](docs/motion/phone.mp4) ([animated WebP](docs/motion/phone.webp)).

To interact with the standalone prototype, download [Nebulavisory.html](docs/previews/Nebulavisory.html) and open it in a browser that permits local scripts.

## Explore the preview

- Move across the hero to bend the procedural aperture. Scroll to move the scene through the page.
- Pause or replay motion with the hero control. Reduced-motion preferences start in a static state.
- Scroll through the point of view, capabilities and four research chapters. Small screens and reduced-motion mode use a normal vertical research sequence.
- Open navigation and information dialogs with the header controls. The waitlist accepts only its fictional fixtures, including `demo@example.test`.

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

To regenerate the scrolling recordings, keep the review server running, provide Chromium and FFmpeg, then run `node scripts/scroll-capture.mjs`.

## Assets and licenses

The site retains the original Nebulavisory mark and uses a project-authored WebP poster with a locally rendered Three.js aperture. Instrument Sans, Geist Mono and Tailwind are self-hosted; their notices are in [public/licenses](public/licenses). GSAP, Three.js and Lenis notices are included there as well. The visuals are simulated and do not represent monitored systems, live events or a threat map.

[Visual direction](docs/design.md) · [Engineering decisions](docs/architecture.md) · [Research references](docs/references.md) · [Verification](docs/verification.md)
