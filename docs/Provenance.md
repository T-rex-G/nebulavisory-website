# Asset and dependency register

Reviewed 13 December 2026. Public source is limited to the site, its own review evidence, the dependency manifest and permitted notices and assets.

| Resource | Origin, terms and use |
| --- | --- |
| [Official mark](../public/mark.svg) and [favicon](../public/icon.svg) | Existing Nebulavisory assets, unchanged from the reviewed baseline. No new trademark or third-party reuse rights granted. |
| Geography | [Natural Earth land at 1:50m](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/693f11422f4e08d2da4566b854dda53eb7c39fb3/geojson/ne_50m_land.geojson). [Public domain](https://www.naturalearthdata.com/about/terms-of-use/) permits commercial use, modification and redistribution without required credit. Used only for the coastline mask. |
| Art, icons and recordings | Project-authored projection, halftone, light distribution, tracks, diagrams, controls and interaction code. The map is illustrative. No third-party gallery assets, real observations, music, stock photos or premium code. |
| [Instrument Sans](../public/licenses/instrument-sans.txt) and [Geist Mono](../public/licenses/geist-mono.txt) | Unmodified variable Latin WOFF2 from Fontsource 5.3.1. [SIL OFL 1.1](https://openfontlicense.org/ofl-faq/) permits commercial embedding and redistribution with notices. Both notices are included in the site and offline document. |
| [GSAP 3.15.1](https://gsap.com/standard-license/) | Standard license sections I–IV permit commercial website implementation, reproduction and display. Preserve proprietary notices. The offline website embeds its integrated bundle with GSAP and CSSPlugin notices. No standalone GSAP distribution or competing visual builder. |
| [Astro](https://github.com/withastro/astro/blob/main/LICENSE), [Tailwind](https://github.com/tailwindlabs/tailwindcss/blob/main/LICENSE), [TypeScript](https://github.com/microsoft/TypeScript/blob/main/LICENSE.txt) | MIT, MIT and Apache 2.0 build tools. The [Tailwind notice](../public/licenses/tailwind.txt) accompanies the generated CSS. Use the locked packages to reproduce the build. |
| [Playwright](https://github.com/microsoft/playwright/blob/main/LICENSE), [axe-core](https://github.com/dequelabs/axe-core/blob/develop/LICENSE), [FFmpeg](https://ffmpeg.org/legal.html), Lighthouse, NumPy, SciPy and Pillow | Local testing, generation or encoding tools. No tool source or binaries shipped. |

## Reproduce the artwork

The two WebP plates are committed. A normal install or build requires no geography download or Python environment. To regenerate, save the pinned GeoJSON above and run `python scripts/atlas.py /path/to/ne_50m_land.geojson` from the repository root. The script checks SHA-256 before parsing and uses a fixed seed. The reference environment used NumPy 2.3.5, SciPy 1.17.0 and Pillow 13.0.0. Encoder versions can affect compressed bytes.
