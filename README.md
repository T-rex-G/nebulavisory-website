# Nebulavisory Corporate Website v0.2 Concept

**See Beyond The Unseen**

Cybersecurity Research & Engineering

[Watch the phone tour](docs/motion/phone-tour.webp) · [Focus the iris](docs/motion/phone.webp) · [Read the full phone page](docs/previews/phone-full.png)

[![Nebulavisory opening with signal-orange optics and a silver iris](docs/previews/desktop.png)](docs/previews/desktop-full.png)

This pre-launch proposal carries one orange path through four questions about intelligent cybersecurity systems. Focus changes the optical illustration. Scrolling takes the viewer from its fibers to relationships between permissions, defenses, agents and recovery.

## Review without a ZIP

| Layout | Opening | Full page | Focus | Browser recording |
| --- | --- | --- | --- | --- |
| Phone | [PNG](docs/previews/phone.png) | [PNG](docs/previews/phone-full.png) | [Animated WebP](docs/motion/phone.webp) | [MP4](docs/motion/phone.mp4) |
| Tablet | [PNG](docs/previews/tablet.png) | [PNG](docs/previews/tablet-full.png) | | |
| Desktop | [PNG](docs/previews/desktop.png) | [PNG](docs/previews/desktop-full.png) | [Animated WebP](docs/motion/desktop.webp) | [MP4](docs/motion/desktop.mp4) |

[Phone research sequence](docs/motion/phone-research.mp4) · [Desktop research sequence](docs/motion/desktop-research.mp4) · [Phone waitlist clip](docs/motion/phone-waitlist.mp4) · [Sharing card](public/share.jpg)

If GitHub offers MP4 as a download, open the **[animated phone tour](docs/motion/phone-tour.webp)**. Full-page screenshots deliberately use the static reading mode so every question appears with its own illustration. The recordings show the live scrolling and morphs.

| Research interest | Phone | Desktop |
| --- | --- | --- |
| Adversarial intelligence | [Exposure paths](docs/previews/phone-01.png) | [Exposure paths](docs/previews/desktop-01.png) |
| Adaptive defense | [Protected system and decoy](docs/previews/phone-02.png) | [Protected system and decoy](docs/previews/desktop-02.png) |
| Trusted autonomy | [Permission boundaries](docs/previews/phone-03.png) | [Permission boundaries](docs/previews/desktop-03.png) |
| Continuous assurance & resilience | [Recovery loop](docs/previews/phone-04.png) | [Recovery loop](docs/previews/desktop-04.png) |

**Landscape** · [568 × 320](docs/previews/landscape-568.png) · [667 × 375](docs/previews/landscape-667.png) · [844 × 390](docs/previews/landscape-844.png)

**Waitlist simulation** · [Sample and consent](docs/previews/waitlist.png) → [Pending](docs/previews/pending.png) → [Confirmation](docs/previews/confirmed.png) → [Withdrawal](docs/previews/unsubscribed.png). Also see [validation](docs/previews/invalid.png) and [outage recovery](docs/previews/unavailable.png).

## Try the interactive website

Use **Download raw file** on the [single-file prototype](docs/previews/Nebulavisory.html) and open the saved file in a browser that permits local scripts. GitHub displays HTML as source. iOS Quick Look may disable scripts. The file contains the site, fonts, artwork and notices. There is no public deployment.

1. Tap **Focus** and **Release**. Pause or replay calibration at the lower right.
2. Select **Explore research** and scroll naturally. Use the four numbers to jump between questions in motion mode.
3. Select **Join the waitlist** at either invitation. Try `demo@example.test`, sample consent, confirmation and removal. Other fixtures cover a repeat, an invalid address, an outage and quota exhaustion. Closing clears the simulation. Only the contact links can open a mail application.

## Review decisions

[Design system and v0.1 comparison](docs/Brief.md) · [Claims and approval register](docs/Claims.md) · [Reference and implementation decisions](docs/Research.md) · [Licenses](docs/Provenance.md) · [Qualification](docs/Checks.md) · [Raw measurements](docs/measurements.json)

Visual identity, research language and invitation remain proposals. Live collection, hosting changes and launch require separate authorization.

## Reproduce

The reference build uses Node 24.22.3 and npm 11.19.1.

```sh
npm ci
npm run check
npm run build
npm run offline
npm run review
```

[Local review](http://127.0.0.1:4326/) applies the preview headers and listens on loopback. The offline command writes Nebulavisory.html at the project root. Use a second shell for the checks below.

- Run `npm test` with Playwright’s Chromium, WebKit and Firefox dependencies installed. Use `npx playwright install chromium firefox webkit` if needed. CHROMIUM_PATH can point to a system Chromium binary.
- Run `node scripts/profile.mjs` for the static build. Pass multiple dist directory paths to compare revisions. Use `node scripts/scroll-profile.mjs` against the review server for the six-second scroll.
- To regenerate optional art with the reference Chromium, run `node scripts/illustrate.mjs` and `node scripts/share.mjs`. Rebuild after changing public assets. The review server supplies the layout for the card.
- With the review server running, `node scripts/capture.mjs` recreates the review media. This needs Playwright recording support, FFprobe and FFmpeg with libx264 and libwebp_anim.
