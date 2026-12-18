# Nebulavisory

**See beyond the noise. — V4 research preview**

A corporate pre-launch website with an interactive signal field, scroll-linked research chapters, tactile capability cards, and an architectural specimen viewer. The waitlist is a local simulation only: it collects no registrations, sends no email, and uses no trackers or cookies.

## V4 review

![Desktop preview of the Nebulavisory V4 landing page](docs/previews/v4-desktop.png)

[Desktop](docs/previews/v4-desktop.png) · [Mobile](docs/previews/v4-mobile.png) · [Full desktop](docs/previews/v4-desktop-full.png) · [Full mobile](docs/previews/v4-mobile-full.png)

## Explore V4

- Move across the hero to disturb the simulated signal field.
- Scroll through **Research** to move between Connect, Verify, and Act.
- Use the architectural study tabs or previous/next controls to change the specimen.
- Use **Pause motion** to stop the animation layer. Reduced-motion preferences are respected.
- Try the early access flow with `demo@example.test`, grant sample consent, join, simulate confirmation, and unsubscribe. Other fixtures exercise invalid input, duplicates, outage, and quota exhaustion.

The earlier design and review material remains in [docs](docs). The V4 interaction and design notes are in [docs/v4.md](docs/v4.md).

## Run locally

Use Node 24.22.3 and npm 11.19.1 with the checked-in lockfile.

```sh
npm ci
npm run check
npm run build
npm run offline
npm run review
```

The final command serves the static output at http://127.0.0.1:4326 with the supplied preview headers. Stop it with Ctrl+C. The offline command produces `Nebulavisory.html` at the project root.

For browser tests, install the required system libraries and run `npx playwright install chromium firefox webkit` followed by `npm test` after building. Set `CHROMIUM_PATH` to use a local Chromium binary.

## Assets and licenses

The site retains the original Nebulavisory mark and the project-authored architectural illustrations. Instrument Sans, Instrument Serif, and Geist Mono are self-hosted under the SIL Open Font License; their notices are in [public/licenses](public/licenses). GSAP and ScrollTrigger provide the motion layer. The research copy describes work in development and does not promise availability, access, or a launch date.
