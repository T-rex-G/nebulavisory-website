# Asset and dependency register

Reviewed 13 December 2026. Public source is limited to the site, its own review evidence, the dependency manifest and permitted notices and assets.

| Resource | Origin, terms and use |
| --- | --- |
| [Official mark](../public/mark.svg) and [favicon](../public/icon.svg) | Existing Nebulavisory assets, unchanged from the reviewed baseline. No new trademark or third-party reuse rights granted. |
| [Iris master](../studies/iris.png), [small](../public/art/iris-small.webp) and [large](../public/art/iris.webp) | Byte-identical to the [reviewed V2 assets](https://github.com/T-rex-G/nebulavisory-website/blob/cc52589071312510c95aa6f6c5810075e43dfb53/docs/Provenance.md). Original generated macro illustration, no stock model or identifiable subject. [OpenAI terms](https://openai.com/policies/terms-of-use/) and [services agreement](https://openai.com/policies/services-agreement/) assign available output rights to the user or customer, subject to applicable terms and law. No exclusivity claimed. |
| Artwork, interface and recordings | Site-specific optical scales, rosette, projected circle diagrams, engraving, icons and motion. Stills and silent recordings show the site alone. No globe, external gallery media, audio, paid templates or premium code. |
| [Instrument Sans](../public/licenses/instrument-sans.txt) and [Geist Mono](../public/licenses/geist-mono.txt) | Unmodified variable Latin WOFF2 from Fontsource 5.3.1. [SIL OFL 1.1](https://openfontlicense.org/ofl-faq/) permits commercial embedding and redistribution with notices. Both notices are included in the site and offline document. |
| [GSAP 3.15.1](https://gsap.com/standard-license/) | Standard license sections I–IV permit commercial website implementation, reproduction and display. Preserve proprietary notices. The offline website embeds its integrated bundle with GSAP and CSSPlugin notices. No standalone GSAP distribution or competing visual builder. |
| [Astro](https://github.com/withastro/astro/blob/main/LICENSE), [Tailwind](https://github.com/tailwindlabs/tailwindcss/blob/main/LICENSE), [TypeScript](https://github.com/microsoft/TypeScript/blob/main/LICENSE.txt) | MIT, MIT and Apache 2.0 build tools. The [Tailwind notice](../public/licenses/tailwind.txt) accompanies the generated CSS. Use the locked packages to reproduce the build. |
| [Playwright](https://github.com/microsoft/playwright/blob/main/LICENSE), [axe-core](https://github.com/dequelabs/axe-core/blob/develop/LICENSE), [FFmpeg](https://ffmpeg.org/legal.html), [Lighthouse](https://github.com/GoogleChrome/lighthouse/blob/main/LICENSE) | Local testing or encoding tools. No tool source or binaries shipped. |

No new dependency or outside asset was introduced. Both the [manifest](../package.json) and [lockfile](../package-lock.json) match the reviewed V3 baseline. See [engineering decisions](Research.md) for third-party techniques considered.
