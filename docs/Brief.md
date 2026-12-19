# Nebulavisory · corporate concept v0.5

**See Beyond The Unseen**
Cybersecurity Research & Engineering

The signature question is what we can learn from a signal, and who should decide what follows. The Iris introduces observation. On Company, a hand holds the consequences of a decision. The four layers use an unfamiliar sign-in to explain how different answers can follow from the same observation.

## What changed since [v0.4](https://github.com/T-rex-G/nebulavisory-website/tree/b62fa1a998b88383191146c33206f13cdad7027e)

| Page | Earlier treatment | Candidate |
| --- | --- | --- |
| Home | A broad statement about connecting disciplines | The unchanged silver Iris leads into converging paths. A finding can change a defense and an incident can change a test. The text distinguishes testing with agents, protecting agents and anticipating their misuse. |
| Technology | Six points and a short explanation | Each point names two consequences and links to a research example. A restoration decision follows the evidence through authorization and review. |
| Research | Repeated rings and four expandable essays | Four distinct drawings trace combined permissions, a decoy, delegated authority and requalification. Captions and examples work without scripting. |
| Company | Hover and one toggle. The explanation displaced the company introduction | A new palm, horizontal rotation, local displacement and a four-plane cutaway. The selected plane widens and lights up. The introduction stays on the page. [Matched hand crops](previews/hand-comparison.webp) show the old source above the new one. |
| Trust, Contact, Early access | Related studies in curved lines | A defined scope, a fork in correspondence and a rising horizon. All communication uses existing email links. The closed status leads back to the vision and research. |
| Navigation | Shared masthead and directory | Preserve native destinations, history and mobile menu. Close each page with a calibrated line and the official tagline. A broken line identifies missing pages. |

## Visual and interaction rules

- **Light and ink.** Use #020202 and neutral graphite underneath silver #C5C5C5 and off-white #F5F5F5. Reserve #FF5427 for optical alignment, selected paths, action and emphasis. Think roughly 50/40/10 by visual weight. On paper, darken fine signal strokes. Use ink on orange. Pair changes of color with position, shape, numbers or text.
- **Type and spacing.** Instrument Sans carries the voice. Use weight 500 and tight tracking on display type. Use Geist Mono for short, spaced indices. Align the masthead, copy and section dividers to the shared gutter, with a width limit on large screens. Let long-form text breathe at about 40em. Give interactive targets at least 44 CSS pixels where possible.
- **Geometry.** Use calibrated marks for observation and explicit boundaries for decisions. Six projected bands meet at selectable points around the mark. The line density stays in local images. Only the selected relationships need live path drawing. All links are illustrative, never a sequence of operations.
- **Motion.** Native document navigation and scrolling preserve direct links and history. Home uses finite GSAP motion and a single changing diagram. The map draws connections over 850 ms with a short stagger, and text settles in 420 ms. Research switches from a dark index to paper, reversing the figure column on wide screens. On phones the map precedes the explanation and navigation moves above the changing title. Short screens, reduced motion and script-free reading keep the text available.
- **Resources.** Preserve the Iris master. The new sphere reuses buffers and draws in ten shades. The two tiers use 2,450 or 4,000 samples, with 640 and 896 px maximum backing widths. See [graphics](Graphics.md), the [island comparison](React.md) and [measurements](Checks.md).

## Architecture and editorial use

Astro builds eight static documents including the 404. Strict TypeScript, Tailwind and scoped CSS share a small shell. Technology uses native buttons, SVG and a polite text region. No client framework, second motion runtime or continuously rendered scene is needed. The publication template requires no browser code.

[Research interests](../src/content/topics) have four stable identifiers and figure numbers. Keep published writing separate. The [publication collection](../src/content/publications.json) starts as an empty object keyed by editorial ID. The [schema](../src/publication.ts) validates type, title, abstract, authors, dates, links to interests, sources, local figures with descriptions, section text and approval. A released item needs evidence sources, an issue date and explicit approval. Check eligibility before generating any future paths. The [template](../src/layouts/Report.astro) independently rejects drafts and future dates. There is no visitor publication route or empty listing.

Drafts and confidential work belong outside this public repository. Schema validation cannot establish rights, source quality or editorial approval. The [local check](../review/publication.mjs) creates a temporary project, validates rejection cases and renders only the approved synthetic entry. A real release would need an editorial decision, route policy change and review of each asset, link, date and claim.
