# Nebulavisory · Horizon

**See Beyond The Unseen**

Cybersecurity Research & Engineering

[**Phone tour**](docs/horizon/phone.mp4) · [Phone review and time index](docs/Phone.md) · [Desktop tour](docs/horizon/desktop.mp4) · [WebGL recording](docs/horizon/field.mp4)

| Focus the Iris | Follow the evidence | Inspect the Company illustration |
|---|---|---|
| [![Focus identifies the private field and its sample value](docs/horizon/iris.webp)](docs/horizon/phone-focus.webp) | [![An illustrative public report and an untested archive](docs/horizon/change.webp)](docs/horizon/phone-still.webp) | [![The Company sphere opens on four case sheets](docs/horizon/sphere.webp)](docs/horizon/phone-inspection.webp) |

[Phone](docs/horizon/phone-home.webp) · [Tablet](docs/horizon/tablet-home.webp) · [Desktop](docs/horizon/desktop-home.webp) · [Reporting](docs/horizon/phone-trust.webp) · [Contact](docs/horizon/phone-contact.webp)

The first screen introduces the company and its initial focus in Code Security. The story follows a fictional private note into a public report. A separate archive remains untested. In [Technology](docs/horizon/export.webp), exclude the private field and compare a draft with the original export. [Research](docs/horizon/phone-research.webp) asks what a decoy contact can establish. [Company](docs/horizon/phone-company.webp) connects exposure, independent checks and human authority.

**Gate B candidate.** The website is a local review build. Early access is closed. Registration, analytics, production hosting and product integrations are inactive. The material is provisional and subject to founder and TREX review.

## Run locally

Use the [pinned Node version](.nvmrc) and npm 11.21.3. Start from the repository root.

```sh
node scripts/inventory.mjs
npm ci --ignore-scripts --no-audit --no-fund
npm run check
./node_modules/.bin/tsc --noEmit
npm run build
npm run review
```

Visit [the local server](http://127.0.0.1:4326/). Open Technology, Research, Company, Trust and Contact from navigation. Early access appears in the footer. An unknown path such as [this local example](http://127.0.0.1:4326/missing/page/) exercises the 404. The server reads only the compiled artifact and applies its preview headers. GitHub displays the evidence and source without running the interactive website.

```sh
./node_modules/.bin/playwright install --with-deps chromium firefox webkit
npm test -- --workers=1 --forbid-only
npm run test:fixtures
node scripts/negative-controls.mjs
node scripts/browser-controls.mjs
```

The browser tests reuse the local server or start one. Fixture checks run separately. Use `npm run dev` for edits, then rebuild and verify the compiled site. Keep `dist`, disposable fixtures and raw captures separate.

## Review

[**Artwork before and after**](docs/Art.md) · [Original export](docs/horizon/phone-technology.webp) · [Draft](docs/horizon/phone-draft.webp) · [Recheck permissions](docs/horizon/phone-assurance.webp)

- [Judgment and open decisions](docs/Findings.md) · [Design and reference applications](docs/Brief.md) · [Public claim register](docs/Claims.md)
- [Qualification and limitations](docs/Checks.md) · [Comparison](docs/horizon/Comparison.md) · [Media checksums](docs/horizon/evidence.tsv)
- [Architecture and graphics](docs/Graphics.md) · [Threats, dependencies and CI](docs/Controls.md) · [Rights and provenance](docs/Provenance.md) · [Inactive release prerequisites](docs/Launch.md)
- [Gate A](studies/gate-a/README.md) · [Previous integrated implementation and evidence](https://github.com/T-rex-G/nebulavisory-website/tree/dc9c88bdc7741e0cd73b15c4994e78a9ab8cbedf)

Public source visibility confers no general project license. Retain all [third-party notices](public/licenses/). Report potential issues to security@nebulavisory.com without private data or sensitive details. General inquiries go to contact@nebulavisory.com. This notice grants no permission to test systems.
