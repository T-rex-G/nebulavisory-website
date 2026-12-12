# Nebulavisory

Phases A and B of the corporate website prototype. The waitlist uses only fictional addresses. It stores no registrations and sends no email.

[![Desktop preview of Nebulavisory with the original mark and architectural study](docs/previews/Desktop.png)](docs/previews/Desktop.png)

[Desktop](docs/previews/Desktop.png) · [Tablet](docs/previews/Tablet.png) · [Mobile](docs/previews/Mobile.png) · [Visual review PDF](docs/Review.pdf)

## Review the prototype

Download [Nebulavisory.html](docs/previews/Nebulavisory.html) using GitHub’s **Download raw file** button and open it locally in a browser. Select `demo@example.test`, check consent, and try the confirmation and unsubscribe actions. The other options simulate a duplicate, validation failure, provider outage and quota exhaustion.

- [Visual direction, typography and asset credits](docs/design.md)
- [Journal](docs/previews/journal.jpg) and [Section drawing](docs/previews/diagram.jpg) are static alternatives.
- [Reference observations](docs/references.md)
- [Frontend comparison](docs/architecture.md)
- [Prototype checks and limitations](docs/verification.md)

## Run locally

Use Node 24.22.3 and npm 11.19.1 with the checked-in lockfile.

```sh
npm ci
npm run check
npm run build
npm run offline
npm run review
```

The final command serves the static output at http://127.0.0.1:4326 with the supplied preview headers. Stop it with Ctrl+C. The offline command produces `Nebulavisory.html` at the project root. Compare it with the archived copy in `docs/previews`.

For browser tests, install the required system libraries and run `npx playwright install chromium firefox webkit` followed by `npm test` after building. Set `CHROMIUM_PATH` to use a local Chromium binary.

## Assets

The site uses the original Nebulavisory mark. Architectural illustrations are generated artwork. The masters are in [studies/artwork](studies/artwork) and the original composition studies are in [studies/directions.html](studies/directions.html). The build loads local [Geist](public/licenses/geist.txt) and [Geist Mono](public/licenses/geist-mono.txt) under the SIL Open Font License. These font licenses apply only to the fonts.
