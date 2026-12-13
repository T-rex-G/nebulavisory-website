# Nebulavisory · Identity studies

Three interactive pre-launch directions for founder review. The artwork responds to a tap, pointer or keyboard. All signups are fictional. No provider, deployment or live registration is connected.

[![Three prototype directions](docs/previews/review-desktop.png)](docs/previews/review-phone.png)

## Review on a phone

Choose an **animated preview** to watch the real browser interactions without running the prototype. The clips include motion and the registration simulation. The stills show the reduced-motion defaults.

| Study | Animated preview | Screenshots | H.264 recordings |
| --- | --- | --- | --- |
| Iris | [Watch Iris](docs/motion/iris.webp) | [Phone](docs/previews/iris-phone.png) · [Desktop](docs/previews/iris-desktop.png) | [Phone](docs/motion/iris-phone.mp4) · [Desktop](docs/motion/iris-desktop.mp4) |
| Trace | [Watch Trace](docs/motion/trace.webp) | [Phone](docs/previews/trace-phone.png) · [Desktop](docs/previews/trace-desktop.png) | [Phone](docs/motion/trace-phone.mp4) · [Desktop](docs/motion/trace-desktop.mp4) |
| Formation | [Watch Formation](docs/motion/formation.webp) | [Phone](docs/previews/formation-phone.png) · [Desktop](docs/previews/formation-desktop.png) | [Phone](docs/motion/formation-phone.mp4) · [Desktop](docs/motion/formation-desktop.mp4) |

GitHub may show a download option for MP4. Its HTML viewer displays source. For the working comparison use **Download raw file** on [Nebulavisory.html](docs/previews/Nebulavisory.html) and open the saved file in a browser that runs local JavaScript. iOS Files Quick Look may block scripts. No ZIP, network connection or account is required. All images, fonts, notices and scripts are embedded. The app opens on the comparison. Choose a scene, then use the four-square control or wordmark to return.

For signup, choose `demo@example.test`, consent, join, simulate confirmation and unsubscribe. The other samples exercise repeat requests, validation, provider outage and quota exhaustion. Closing the dialog clears the simulation. Contact links open your mail application.

## What to compare

**Iris · See the unseen.** Tap Focus to move from the cool outer iris into the warm inner pattern. The optical scales turn independently of the artwork, with a small counter-movement under the pointer. Instrument Sans keeps the message readable against a detailed field. This has the strongest immediate focal point. An eye can suggest surveillance, so test that association with prospective readers.

**Trace · Follow the signal.** Move through the band or activate its center. One continuous orange filament survives a change in the surrounding geometry. Anton compresses the heading into a single printed line on wide screens. On mobile the line breaks above the moving field. This is the most legible direction and the easiest to apply to diagrams. A wave alone is less distinctive as a brand asset.

**Formation · Order from noise.** Tap Disperse and then Reform. Particles return to the four planes of the existing mark. Newsreader’s italic draws the eye down into the quiet region of the scene. On phones the emblem moves above the copy, with both actions at thumb height.

**Recommendation for review — Formation.** The test is whether the visual story still belongs to this company with the wordmark covered. Here the answer is in the geometry itself. The transformation connects recognition and recovery to cybersecurity without presenting a fictitious product interface. The particle field has the largest rendering budget. Test sustained use on physical iPhones before considering it for a permanent site. No direction has been approved.

## Engineering

Astro pre-renders the text, controls and still artwork. TypeScript scopes a GSAP timeline to the active scene. GSAP coordinates the short type entrance, focus response, geometry changes and dialog entrance. The 1.65-second assembly runs alongside usable content. Stopping motion resolves transitions to a stable state. Switching scenes removes ticker callbacks, input listeners and observers, and releases inactive canvas buffers. The lab used SplitText, but the three headings need only hand-grouped phrases.

The [Astro React integration](https://docs.astro.build/en/guides/integrations-guide/react/) can hydrate an interactive island with client:load. The selected interactions use a small set of native controls and a frame loop. None of the studied React components was adopted. React reconciliation, Motion and React Three Fiber would add dependencies without owning a distinct job here. Three.js or OGL would make sense for a shader pipeline requiring a camera, materials or depth buffers. The [lab](lab/README.md) instead led to SVG optics, a Canvas 2D line field and a mathematical perspective projection. They work without WebGL. Tailwind supplies common utilities and the custom CSS controls the typography and responsive composition.

[Component and reference findings](docs/Research.md) · [Asset and license register](docs/Provenance.md) · [Measurements and limitations](docs/Checks.md)

## Local review

Use Node 24.22.3 and npm 11.19.1. Run in a clean checkout of this branch.

```sh
npm ci
npm run check
npm run build
npm run offline
npm run review
```

Visit [comparison](http://127.0.0.1:4326/#review), [Iris](http://127.0.0.1:4326/#iris), [Trace](http://127.0.0.1:4326/#trace) or [Formation](http://127.0.0.1:4326/#formation). Stop the loopback server with Ctrl+C. The offline command writes Nebulavisory.html at project root.

With Playwright browsers and their system libraries installed, run `npm test` after the static build. Use `npx playwright install chromium firefox webkit` to obtain the browsers. CHROMIUM_PATH may point to a system Chromium binary. While the review server runs, `node scripts/profile.mjs` samples frame callbacks and loading. `node scripts/posters.mjs` captures artwork fallbacks from the running scenes. Build again after changing them. `node scripts/capture.mjs` records stills and videos using FFmpeg with libx264 and libwebp_anim.

[Recoverable earlier work](https://github.com/T-rex-G/nebulavisory-website/tree/31fae94220ac522a7762a817f3aeb75ad647980d) remains separate on main.
