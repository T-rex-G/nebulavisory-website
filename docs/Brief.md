# Nebulavisory · corporate concept v0.4

**See Beyond The Unseen**
Cybersecurity Research & Engineering

An emerging cybersecurity systems company, with an ambition to connect disciplines that are often discussed separately. The site invites people to examine that direction and its limits. It offers no product or registration.

## What changed

| Visitor need | [v0.3](https://github.com/T-rex-G/nebulavisory-website/tree/c04ead981f46e96d4ded205d955dc32a3a7a4ef1) | v0.4 |
| --- | --- | --- |
| Understand the ambition | Optical focus followed by a narrow security question | The same silver iris leads into an ecosystem vision, illustrated research interests, a distinction between knowledge and authority, and access status. |
| Explore Technology | A decision traced through three checks | Six disciplines share one interactive map. Choose any point to see two relationships. The decision remains as a worked example beneath the engineering philosophy. |
| Read Research | Four expandable questions | A linked index and four illustrated essays. The explanation and caption remain visible when the example is collapsed. Each topic links to another. |
| Understand responsibility | Hand and opened sphere | The original portrait hand holds two separable shells. Signals converge at a proposed conclusion. The vertical line represents independent permission. The caption changes with the picture. Mission and principles address the broader ecosystem. |
| Find a destination | Sparse footer | Grouped links reach individual disciplines, mission and reporting guidance. Trust explains scope, stopping conditions and privacy. Contact separates business from security. Early access states availability and links back to the work. |

## Visual and interaction rules

- **Light and ink.** Use #020202 and neutral graphite underneath silver #C5C5C5 and off-white #F5F5F5. Reserve #FF5427 for optical alignment, selected paths, action and emphasis. Think roughly 50/40/10 by visual weight. On paper, darken fine signal strokes. Use ink on orange. Pair changes of color with position, shape, numbers or text.
- **Type and spacing.** Instrument Sans carries the voice. Use weight 500 and tight tracking on display type. Use Geist Mono for short, spaced indices. Align the masthead, copy and section dividers to the shared gutter, with a width limit on large screens. Let long-form text breathe at about 40em. Give interactive targets at least 44 CSS pixels where possible.
- **Geometry.** Iris ticks reappear on the map, research drawings, the Company sphere and Trust dial. Six projected bands meet at selectable points around the mark. The line density stays in local images. Only the selected relationships need live path drawing. All links are illustrative, never a sequence of operations.
- **Motion.** Native document navigation and scrolling preserve direct links and history. Home uses finite GSAP motion and a single changing diagram. The map draws connections over 850 ms with a short stagger, and text settles in 420 ms. Research switches from a dark index to paper, reversing the figure column on wide screens. On phones the map precedes the explanation and navigation moves above the changing title. Short screens, reduced motion and script-free reading keep the text available.
- **Resources.** The existing hand and iris masters remain unchanged. The live sphere now reuses typed buffers, draws by shade, caps the backing store at 900 × 900 pixels and uses 2,900 or 4,800 samples. Mobile Home draws 68 rows in a 636 px backing width and quantizes pose changes. See the [graphics experiment](Graphics.md) and [actual measurements](Checks.md).

## Architecture and editorial use

Astro builds eight static documents including the 404. Strict TypeScript, Tailwind and scoped CSS share a small shell. Technology uses native buttons, SVG and a polite text region. No client framework, second motion runtime or continuously rendered scene is needed. The publication template requires no browser code.

[Research interests](../src/content/topics) have four stable identifiers and figure numbers. Keep published writing separate. The [publication collection](../src/content/publications.json) starts as an empty object keyed by editorial ID. The [schema](../src/publication.ts) validates type, title, abstract, authors, dates, links to interests, sources, local figures with descriptions, section text and approval. A released item needs evidence sources, an issue date and explicit approval. Check eligibility before generating any future paths. The [template](../src/layouts/Report.astro) independently rejects drafts and future dates. There is no visitor publication route or empty listing.

Drafts and confidential work belong outside this public repository. Schema validation cannot establish rights, source quality or editorial approval. The [local check](../review/publication.mjs) creates a temporary project, validates rejection cases and renders only the approved synthetic entry. A real release would need an editorial decision, route policy change and review of each asset, link, date and claim.
