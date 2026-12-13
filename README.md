# Nebulavisory Corporate Website v0.1 Concept

**See Beyond The Unseen**

[Watch the phone preview](docs/motion/phone.webp) · [See the full phone page](docs/previews/phone-full.png) · [Open the review guide](docs/Brief.md)

[![Nebulavisory opening view with the original iris and monochrome calibration scales](docs/previews/desktop.png)](docs/previews/desktop-full.png)

One proposal for the founder and TREX. The original Iris illustration now opens onto a pattern of curves. That pattern changes as the reader explores three research questions. A separate early-access invitation leads to the same simulated waitlist as the opening action.

## Review on a phone

| Screen | Opening | Full page | Focus | Motion | Recording |
| --- | --- | --- | --- | --- | --- |
| Phone | [PNG](docs/previews/phone.png) | [PNG](docs/previews/phone-full.png) | [PNG](docs/previews/phone-focused.png) | [WebP](docs/motion/phone.webp) | [MP4](docs/motion/phone.mp4) |
| Tablet | [PNG](docs/previews/tablet.png) | [PNG](docs/previews/tablet-full.png) | | | |
| Desktop | [PNG](docs/previews/desktop.png) | [PNG](docs/previews/desktop-full.png) | [PNG](docs/previews/desktop-focused.png) | [WebP](docs/motion/desktop.webp) | [MP4](docs/motion/desktop.mp4) |

The animated WebP files show the browser interactions if GitHub offers the MP4 as a download. Opening and full-page stills show the reduced-motion view.

**Waitlist walkthrough** · [Consent](docs/previews/waitlist.png) → [Pending](docs/previews/pending.png) → [Confirmation](docs/previews/confirmed.png) → [Withdrawal](docs/previews/unsubscribed.png). Also see [validation](docs/previews/invalid.png) and [outage recovery](docs/previews/unavailable.png).

## Try the interactive version

GitHub shows HTML as source. Use **Download raw file** on the [single-file prototype](docs/previews/Nebulavisory.html) and open it in a browser that permits local scripts. It contains artwork, code, fonts and notices. iOS Quick Look may disable scripts. No public site was deployed.

1. Tap **Focus** in the iris, then **Release**. Pause or replay the calibration with the lower-right button.
2. Choose **Explore research** and open each question. The same set of curves changes shape.
3. Use **Join the waitlist** at either invitation. Select the fixture `demo@example.test`, grant sample consent, join, simulate confirmation and unsubscribe. The other samples demonstrate duplicate, invalid, unavailable and quota states. Closing the dialog clears the simulation. No real registration or email delivery is possible. The separate contact links open the device’s mail app.

## Review materials

[Design system and comparison](docs/Brief.md) · [Public wording and claim register](docs/Claims.md) · [Engineering choices](docs/Research.md) · [Asset and license register](docs/Provenance.md) · [Tests, measurements and limitations](docs/Checks.md)

The visual identity, research wording and invitation remain proposals. Any live collection, integration or launch requires separate review and authorization.

## Local development

Use Node 24.22.3 and npm 11.19.1.

```sh
npm ci
npm run check
npm run build
npm run offline
npm run review
```

[Local review](http://127.0.0.1:4326/) binds to loopback and applies the preview headers. The offline command creates a separate Nebulavisory.html at the repository root.

Run `npm test` after building. Playwright needs the browser dependencies and Chromium, Firefox and WebKit. Use `npx playwright install chromium firefox webkit` if missing. CHROMIUM_PATH can select a system Chromium binary. Run `node scripts/profile.mjs` to measure the build, or pass the paths of multiple dist directories for comparison. With the review server running, `node scripts/capture.mjs` regenerates the review media using Playwright video and FFmpeg with libx264 and libwebp_anim.

[Original foundation](https://github.com/T-rex-G/nebulavisory-website/tree/31fae94220ac522a7762a817f3aeb75ad647980d) · [Iris V2](https://github.com/T-rex-G/nebulavisory-website/tree/cc52589071312510c95aa6f6c5810075e43dfb53) · [V3 engineering baseline](https://github.com/T-rex-G/nebulavisory-website/tree/9f0ec6af21c3b7d30b72c467c1fc074370ed6f84)
