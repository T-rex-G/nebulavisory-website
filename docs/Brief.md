# Nebulavisory · v0.3 corporate concept

Start at [v0.2](https://github.com/T-rex-G/nebulavisory-website/tree/e2e46e2cc910d778983bb7a2fbb3bc4519edb12f). The hero, warm optical focus, mark, type and four changing figures stay. Carry the orange signal from the iris to a decision, its supporting evidence and a change in circumstance. Visitors should be able to enter at any point, read the complete argument without animation and leave with a clear sense of what is still an ambition.

Use ordinary linked documents. Keep live Canvas drawing local to Home and Company. Let the other pages move between close views of the same geometry, editorial diagrams and quiet reading surfaces. Start research with genuine questions. Add no empty publications or speculative product pages. Separate the test fixture from every visitor build.

## Map and editorial intent

| Entry | What visitors can do |
| --- | --- |
| [Home](../src/pages/index.astro) | Focus and release the iris, inspect the four moving figures or go straight to Technology. Compare [v0.2](https://github.com/T-rex-G/nebulavisory-website/blob/e2e46e2cc910d778983bb7a2fbb3bc4519edb12f/docs/previews/phone.png) with [v0.3](previews/phone-home.webp). |
| [Technology](../src/pages/technology.astro) | Follow a proposed change through evidence, authority and review. Compare the roles of deterministic checks, agents and people. |
| [Research](../src/pages/research.astro) | Open four questions with illustrated scenarios. Intelligence runs through assessment and defense. The agent question belongs under trusted autonomy. |
| [Company](../src/pages/company.astro) | Open the sphere above the hand. Read the mission, the wider ambition and three principles for shaping systems. |
| [Trust](../src/pages/trust.astro) | Jump to security reporting, research ethics, privacy or legal information. |
| [Contact](../src/pages/contact.astro) | Choose the right email address and see what to leave out of an initial report. |
| [Early access](../src/pages/early-access.astro) | Check that registration is closed. There is no field, queue or date. |
| [404](../src/pages/404.astro) | Return to Home from a broken route. |

## Design and motion

- Instrument Sans at 500 for the two headline phrases, 400 for prose and 600 for actions. Geist Mono at 500 for labels. Gutter 5.55% on desktop and 6% on portrait phones. Use the [base styles](../src/styles/site.css) and [shared shell](../src/styles/shell.css) for type, rules and focus.
- Ink #020202 and graphite #0B0B0B carry roughly half of the visual weight. Silver #C5C5C5, white #F5F5F5 and reading surfaces #E9E9E9 carry roughly 40%. Reserve the remaining emphasis for #FF5427. Keep text off the warm fibers. The diagram on paper uses darker #BD370C for contrast.
- On compact displays the optical rim fits between the header and the controls. On wide displays the text and artwork share a maximum width that grows from 1580 to 2320 CSS pixels. This keeps the signal line and the title apart as the screen widens.
- The optical wave clears the rim in 1.34 seconds. The rosette resolves at 1.83 seconds. Calibration runs for 9 or 12 seconds, then stops. Pausing stops the scroll morphs too. Article links, menu and status stay available throughout.
- One SVG signal crosses three decision points on Technology. Research moves from four nodes on an orbit to labelled schematics on paper. The line splits for Contact, stops at Early access and breaks at the missing page.
- On Company, a [hand made of points](previews/phone-company.webp) holds the same orange signal. Each point follows the [underlying hand mesh](Provenance.md) as the wrist turns and the fingers flex. The sphere opens around a [silver core](previews/phone-company-open.webp). The image represents our belief that people should set the limits on automation. On phones the illustration sits below the introduction. Tap or use the keyboard to toggle it. Reduced motion switches directly between poses. Static images preserve the composition without scripting.
- On Company, the sphere lifts and shrinks, its calibration marks turn and the hand draws back. The mission heading settles before the paragraphs. These effects use native CSS scroll timelines where supported, with a minimum viewport height of 540 px and motion enabled. All text stays readable without them.
- Each incoming page owns its 320 ms reveal. A fine orange line travels under the header and fades in 620 ms. History and anchors stay native. Reduced motion removes CSS transitions and replaces the home canvas with four static figures. Short viewports use the same reading layout. JavaScript-free Technology displays the three explanations together.

## Editing and future publication

[The collection schema](../src/content.config.ts) validates [Markdown interests](../src/content/topics) at build time. Each filename supplies the fragment, the figure number selects a mathematical pose and the summary feeds Home. The expanded text and [captioned model](../src/components/Model.astro) belong to Research. Keep four figures until the art changes with them. For approved work, use a separate publication collection with a reviewed title, author, date, sources, topic references and release decision. No speculative article routes are generated.

This is a static Astro project. Native document loads keep scripts route-specific. The homepage suspends GSAP and releases the drawing surface on page exit. A restored page reconnects observers once. The mobile menu closes on Escape, outside focus, navigation or entry into the desktop layout. The isolated fixture has its own origin and entry point.

Only a separately authorized launch change may introduce a public build. Keep the default preview locked. Require a reviewed origin, route allowlist, final copy and sharing image, canonical URLs and a sitemap excluding the error page. Check redirects, real status codes, HTTP headers and hosted social previews before approving any change to robots directives or search submission. Keep the fixture outside all website builds. Any mailing or data processing needs separate authorization.
