# Nebulavisory · Gate A

**Awaiting founder/TREX creative approval**

### Start on a phone

| Study | Opening | In motion | Full scroll |
| --- | --- | --- | --- |
| Horizon | [Phone](review/horizon/phone.webp) | [Loop](review/horizon/phone-motion.webp) | [26 s MP4](review/horizon/phone.mp4) |
| Proof | [Phone](review/proof/phone.webp) | [Loop](review/proof/phone-motion.webp) | [22 s MP4](review/proof/phone.mp4) |
| Current | [Phone](review/current/phone.webp) | [Loop](review/current/phone-motion.webp) | [22 s MP4](review/current/phone.mp4) |

GitHub displays the saved evidence and may offer video as a download. Run the local comparison below to interact. No preview hosting or visitor integration.

## Decision for the founder and TREX

**My recommendation is Horizon**, with the compact closing directory from Proof. The strongest reason is the connection between what a team sees, what a test establishes and who can act. Keep the optical opening and branching code example on Home. Give the complete hand interaction its own space on Company. Use Current’s read versus publish example under agent research. This combination needs approval and has not been integrated.

1. **Direction.** Choose one study or name the parts to combine. The three visual approaches and their tradeoffs are below.
2. **Architecture.** Approve or revise the [proposed seven destinations and 404](Positioning.md). Lead with cybersecurity research and engineering. Put Code Security first within Technology and keep the wider research questions separate from available capabilities.
3. **Treatment.** Decide on the opening artwork, optical focus, scroll depth, Company interaction, navigation and footer. Review the provisional claims before any integration.

After a decision, the proposed work is to translate the selected composition to shared Astro sections and strict TypeScript, integrate the approved page hierarchy and copy, complete the route-specific graphics and fallbacks, then qualify the integrated candidate against the unchanged baseline. No time commitment, hosting or launch is included.

### Horizon · what does the evidence support?

[![Horizon opening](review/horizon/desk.webp)](review/horizon/desk.mp4)

The iris becomes a landscape. A change could travel along two paths, and one receives independent evidence. The hand returns for a question about authority. This connects most directly to the existing identity. Two complex illustrations may compete on Home, and software rendering leaves physical GPU behavior unresolved.

### Proof · who sees the change?

[![Proof opening](review/proof/desk.webp)](review/proof/desk.mp4)

Align the separated print. Follow a shared formatter into two templates, one tested and one still uncertain. The editorial layout makes the source example and directory easy to scan. The fractured print may look accidental to some readers and the closing principles need less page space than the optical study.

### Current · what can an agent do?

[![Current opening](review/current/desk.webp)](review/current/desk.mp4)

A deforming boundary becomes an explicit distinction between reading a request and having permission to publish. This is the clearest autonomy story. It could make AI look like the company’s entire focus and has the largest wide hero asset.

## Original-size evidence

**Horizon** · [Tablet](review/horizon/tablet.webp) · [Laptop](review/horizon/laptop.webp) · [Ultrawide](review/horizon/wide.webp) · [Desktop MP4](review/horizon/desk.mp4)

Phone · [Menu](review/horizon/phone-menu.webp) · [Activation](review/horizon/phone-active.webp) · [Example](review/horizon/phone-example.webp) · [Company](review/horizon/phone-company.webp) · [Close](review/horizon/phone-close.webp) · [Full page](review/horizon/phone-full.webp)

Desktop · [Menu](review/horizon/desk-menu.webp) · [Activation](review/horizon/desk-active.webp) · [Example](review/horizon/desk-example.webp) · [Company](review/horizon/desk-company.webp) · [Close](review/horizon/desk-close.webp) · [Full page](review/horizon/desk-full.webp)

**Proof** · [Tablet](review/proof/tablet.webp) · [Laptop](review/proof/laptop.webp) · [Ultrawide](review/proof/wide.webp) · [Desktop MP4](review/proof/desk.mp4)

Phone · [Menu](review/proof/phone-menu.webp) · [Activation](review/proof/phone-active.webp) · [Example](review/proof/phone-example.webp) · [Company](review/proof/phone-company.webp) · [Close](review/proof/phone-close.webp) · [Full page](review/proof/phone-full.webp)

Desktop · [Menu](review/proof/desk-menu.webp) · [Activation](review/proof/desk-active.webp) · [Example](review/proof/desk-example.webp) · [Company](review/proof/desk-company.webp) · [Close](review/proof/desk-close.webp) · [Full page](review/proof/desk-full.webp)

**Current** · [Tablet](review/current/tablet.webp) · [Laptop](review/current/laptop.webp) · [Ultrawide](review/current/wide.webp) · [Desktop MP4](review/current/desk.mp4)

Phone · [Menu](review/current/phone-menu.webp) · [Activation](review/current/phone-active.webp) · [Example](review/current/phone-example.webp) · [Company](review/current/phone-company.webp) · [Close](review/current/phone-close.webp) · [Full page](review/current/phone-full.webp)

Desktop · [Menu](review/current/desk-menu.webp) · [Activation](review/current/desk-active.webp) · [Example](review/current/desk-example.webp) · [Company](review/current/desk-company.webp) · [Close](review/current/desk-close.webp) · [Full page](review/current/desk-full.webp)

## Review documents

- [Positioning, proposed route map, messaging and claims](Positioning.md) · [Storyboards, motion, design system and assets](Design.md)
- [Reference decisions](Research.md) · [Native versus React](React.md) · [WebGL versus Canvas](Graphics.md)
- [Enterprise audit, priorities, licensing and governance](Audit.md) · [Inactive workflow proposal](review.yml.txt) · [Baseline component inventory](baseline.cdx.json)
- [Actual checks and limitations](Checks.md) · [Evidence hashes](evidence.tsv) · [Baseline tree](baseline-tree.tsv)

**Release blockers remain.** Human and physical-device evaluation, disclosure and rights review, legal and privacy decisions, account protections and deployment controls are outstanding. No production integration, real registration or data collection.

## Local comparison

From the repository root with Node 26.15.1 and npm 11.21.3, use

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run build
node studies/gate-a/serve.mjs
```

Visit `http://127.0.0.1:4387/gate`. The local server exposes the three studies, required assets and built pages only. The section menu stays inside a study. Full page links open the previous visitor implementation. Use browser Back to return.

With the matching Playwright browsers available, run `node studies/gate-a/verify.mjs` in a second terminal. The runner prints a temporary results path. An installed Chromium can be selected via `CHROMIUM_PATH`. To recreate stills use `node studies/gate-a/still.mjs` with the server open. To regenerate the procedural fabric, run `node loom.mjs` from this folder. Browser rasterization can vary. From the root use `node studies/gate-a/capture.mjs` and add `--motion` for MP4 and WebP loops with FFmpeg on PATH. Generation replaces local review outputs. Recheck hashes before retaining new evidence.

[Visitor baseline](https://github.com/T-rex-G/nebulavisory-website/tree/dc9c88bdc7741e0cd73b15c4994e78a9ab8cbedf) · [Isolated source](https://github.com/T-rex-G/nebulavisory-website/tree/ca34218c22c95966ef146adaf066fb5de7f8faff/studies/gate-a)
