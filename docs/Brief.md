# Nebulavisory · corporate concept v0.5

**See Beyond The Unseen**
Cybersecurity Research & Engineering

One credential ties the story together. Seeing it near an asset raises a question about exposure. Seeing it at a decoy changes the question. A proposed response needs an independent check, and changing conditions can invalidate a previous conclusion. This is the ambition behind the website’s connected security disciplines. No diagram reports a real event.

## Changes from the [reviewed v0.5](https://github.com/T-rex-G/nebulavisory-website/tree/1eeed946d7fc0e1d810718b394677fcbe6d0fc91)

| Scene | What the visitor can learn |
| --- | --- |
| [Assessment](comparisons/story-adversarial.webp) | Follow the diamond from the credential through a workload to the asset. A plane marks the trust boundary. Dashed connections suggest exposure. The solid path shows what an authorized test could establish. |
| [Defense](comparisons/story-defense.webp) | Two stacks share a route. The service expects the credential. The decoy warrants investigation, including the possibility of ordinary maintenance. |
| [Agent security](comparisons/story-autonomy.webp) | An agent interprets untrusted input. A separate policy check distinguishes a permitted read, a blocked change and an exception for human review. |
| [Assurance](comparisons/story-assurance.webp) | A change interrupts the evidence trail. The lower path isolates the affected route and tests the replacement before restoring access. |
| [Technology](comparisons/technology.webp) | Each of six disciplines explains two connections. Follow any of the twelve paths by name. The [restoration example](comparisons/decision.webp) separates availability, verification and permission. |
| [Research](comparisons/research-defense.webp) | Smaller editorial drawings expand the four questions with examples. The index and disclosures work without scripts. |
| [Company](comparisons/company-open.webp) | A hand holds a sphere that opens into four selectable diagrams. Examine an unfamiliar sign-in without losing the introduction. The mission connects discovery, defense and recovery across providers. |
| [Trust](comparisons/trust.webp), [Contact](comparisons/contact.webp) and [Early access](comparisons/early-access.webp) | Clarify who can stop an assessment, the scope of agents, what to include in a first email and the absence of an opening date. |

## Visual and interaction rules

- **Light and ink.** Use #020202 and neutral graphite underneath silver #C5C5C5 and off-white #F5F5F5. Reserve #FF5427 for optical alignment, selected paths, action and emphasis. Think roughly 50/40/10 by visual weight. On paper, darken fine signal strokes. Use ink on orange. Pair changes of color with position, shape, numbers or text.
- **Type and spacing.** Instrument Sans carries the voice. Use weight 500 and tight tracking on display type. Use Geist Mono for short, spaced indices. Align the masthead, copy and section dividers to the shared gutter, with a width limit on large screens. Let long-form text breathe at about 40em. Give interactive targets at least 44 CSS pixels where possible.
- **Geometry.** Use calibrated marks for observation and explicit boundaries for decisions. Six projected bands meet at selectable points around the mark. The line density stays in local images. Only the selected relationships need live path drawing. All links are illustrative, never a sequence of operations.
- **Motion.** Native document navigation and scrolling preserve direct links and history. The silver Iris and finite GSAP sequence introduce a scroll-linked diagram. The diamond moves along the evidence path. A narrow wipe separates the two sets of labels. On phones each drawing stays above its reading. The map draws connections over 850 ms with a short stagger, and text settles in 420 ms. Research switches from a dark index to paper, reversing the figure column on wide screens. On phones the map precedes the explanation and navigation moves above the changing title. Short screens, reduced motion and script-free reading keep the text available.
- **Resources.** Preserve the Iris master. The sphere reuses buffers and draws in ten shades. The two tiers use 2,450 or 4,000 samples, with 640 and 896 px maximum backing widths. See [graphics](Graphics.md), the [island comparison](React.md) and [measurements](Checks.md).

## Architecture and editorial use

Astro builds eight static documents including the 404. Strict TypeScript, Tailwind and scoped CSS share a small shell. Technology uses native buttons, SVG and a polite text region. No client framework, second motion runtime or continuously rendered scene is needed. The publication template requires no browser code.

[Research interests](../src/content/topics) have four stable identifiers and figure numbers. Keep published writing separate. The [publication collection](../src/content/publications.json) starts as an empty object keyed by editorial ID. The [schema](../src/publication.ts) validates type, title, abstract, authors, dates, links to interests, sources, local figures with descriptions, section text and approval. A released item needs evidence sources, an issue date and explicit approval. Check eligibility before generating any future paths. The [template](../src/layouts/Report.astro) independently rejects drafts and future dates. There is no visitor publication route or empty listing.

Drafts and confidential work belong outside this public repository. Schema validation cannot establish rights, source quality or editorial approval. The [local check](../review/publication.mjs) creates a temporary project, validates rejection cases and renders only the approved synthetic entry. A real release would need an editorial decision, route policy change and review of each asset, link, date and claim.
