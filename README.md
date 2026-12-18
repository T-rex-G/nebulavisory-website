# Nebulavisory

**See Beyond The Unseen**

Corporate pre-launch preview · v3-based motion edition

A monochrome cybersecurity site built around the original globe and corporate identity. The new field study adds pointer-reactive particles, orbit/network/still modes and density controls. A quieter editorial layer introduces the research point of view, operating principles and early access without changing the underlying brand.

![Desktop preview of the Nebulavisory landing page](docs/previews/desktop.png)

| Layout | Opening view | Full page |
| --- | --- | --- |
| Phone | [PNG](docs/previews/phone.png) | [PNG](docs/previews/phone-full.png) |
| Tablet | [PNG](docs/previews/tablet.png) | [PNG](docs/previews/tablet-full.png) |
| Desktop | [PNG](docs/previews/desktop.png) | [PNG](docs/previews/desktop-full.png) |

The stills use reduced motion. The [waitlist dialog](docs/previews/waitlist.png) shows the local preview flow. To interact with the single-file prototype, download [Nebulavisory.html](docs/previews/Nebulavisory.html) and open it in a browser that permits local scripts.

## Explore the preview

- Move across the globe to disturb the simulated field. Use **Orbit**, **Nodes** or **Still**, and adjust **Density**.
- Pause or replay motion with the hero control. Reduced-motion preferences are respected.
- Scroll through the point of view, principles and research agenda. Research disclosures also move the diagram.
- Try the early access flow with `demo@example.test`, grant sample consent, join, simulate confirmation and unsubscribe. Other fixtures exercise invalid input, duplicates, outage and quota exhaustion.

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

## Assets and licenses

The site retains the original Nebulavisory mark and the project-authored globe artwork. Instrument Sans, Geist Mono and Tailwind are self-hosted; their notices are in [public/licenses](public/licenses). GSAP provides the interface motion, and the field study is rendered locally with Canvas. The network is an illustration using public-domain Natural Earth geography, not a live threat map.

[Visual direction](docs/design.md) · [Engineering decisions](docs/architecture.md) · [Research references](docs/references.md) · [Verification](docs/verification.md)
