# Nebulavisory

**See Beyond The Unseen**

Corporate pre-launch preview · V3 · Awaiting founder and TREX review

[Watch the phone preview](docs/motion/phone.webp) · [See the full phone page](docs/previews/phone-full.png) · [Try the offline prototype](docs/previews/Nebulavisory.html)

[![Desktop view of the Nebulavisory preview, with a monochrome network projected over the Mediterranean](docs/previews/desktop.png)](docs/previews/desktop-full.png)

## Review on a phone

| Layout | Opening view | Full page | Motion | Recording |
| --- | --- | --- | --- | --- |
| Phone | [PNG](docs/previews/phone.png) | [PNG](docs/previews/phone-full.png) | [Animated WebP](docs/motion/phone.webp) | [20 s MP4](docs/motion/phone.mp4) |
| Tablet | [PNG](docs/previews/tablet.png) | [PNG](docs/previews/tablet-full.png) | | |
| Desktop | [PNG](docs/previews/desktop.png) | [PNG](docs/previews/desktop-full.png) | [Animated WebP](docs/motion/desktop.webp) | [19 s MP4](docs/motion/desktop.mp4) |

The stills use reduced motion. The recordings show live browser interactions, including the [simulated waitlist](docs/previews/waitlist.png). Choose an animated preview if GitHub offers an MP4 download.

GitHub displays HTML as source. To interact, use **Download raw file** on [Nebulavisory.html](docs/previews/Nebulavisory.html) and open the saved file in a browser that permits local scripts. The file includes the site, artwork, fonts, code and notices. iOS Quick Look may disable scripts.

Try pausing or replaying the network sequence. Choose **Explore research** and switch between topics. **Join the waitlist** opens a simulation. Select `demo@example.test`, grant sample consent, join, simulate confirmation and unsubscribe. Other fixtures exercise repeated registration, a malformed address, outage and quota exhaustion. Closing the dialog clears the simulation. No email is sent. Contact links open the device’s mail app.

## Review decisions

The proposal replaces V2’s three independent scenes with a single corporate narrative. The original SVG and exact tagline lead into systems research, then early access and business contacts. Research examples describe work in progress. They make no availability claims.

The open decisions are the visual identity, the proposed positioning and research language, and whether the eventual invitation should be for early access or launch news. Real registration, production and launch require separate review.

[Design and messaging](docs/Brief.md) · [Engineering decisions](docs/Research.md) · [Sources and licenses](docs/Provenance.md) · [Qualification and limitations](docs/Checks.md)

## Local development

Use Node 24.22.3 and npm 11.19.1.

```sh
npm ci
npm run check
npm run build
npm run offline
npm run review
```

Open [the local review](http://127.0.0.1:4326/). The review server applies the preview headers and listens on loopback. The offline command creates a separate Nebulavisory.html at the repository root.

Run `npm test` after building. Playwright requires its browser dependencies and Chromium, Firefox and WebKit. Use `npx playwright install chromium firefox webkit` if missing. CHROMIUM_PATH can point to a system Chromium binary. With the review server running, `node scripts/profile.mjs` measures activity and `node scripts/capture.mjs` regenerates review media using FFmpeg with libx264 and libwebp_anim.

[Original foundation](https://github.com/T-rex-G/nebulavisory-website/tree/31fae94220ac522a7762a817f3aeb75ad647980d) · [Reviewed V2 baseline](https://github.com/T-rex-G/nebulavisory-website/tree/cc52589071312510c95aa6f6c5810075e43dfb53)
