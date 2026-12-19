# Runtime and dependency decisions

Release checks on 18–19 December 2026 used the [Node release index](https://nodejs.org/dist/index.json), project changelogs and [npm registry](https://registry.npmjs.org/) package metadata. [24f1c51](https://github.com/T-rex-G/nebulavisory-website/commit/24f1c514f83e4e795b286eff6acab8eedd603b3a) isolates the stack changes from the visual work. All selected direct packages are stable releases.

| Area | Qualified selection | Decision |
| --- | --- | --- |
| [Node](https://nodejs.org/en/blog/release/v26.15.1) | 24.22.3 → 26.15.1 Lithium LTS, 17 Dec | Latest LTS patch at review. Linux x64 archive matched the [SHA-256 list](https://nodejs.org/dist/v26.15.1/SHASUMS256.txt). The project supports Node `>=26.15.1 <27`. Use the exact [.nvmrc](../.nvmrc) for reproduction. |
| npm and Node declarations | npm 11.21.3, @types/node 24.19.5 → 26.6.12 | Pin the package manager bundled with that Node release. Registry npm 12.2.3 is a separate major with no required feature here. No CI workflow in this checkout. |
| [Astro](https://github.com/withastro/astro/blob/astro%407.5.2/packages/astro/CHANGELOG.md) | 7.5.1 → 7.5.2, 15 Dec | Requires Node ≥22.23.4 and npm ≥9.6.5. Fixes null network information during prefetch, inline hydration hashes and large static build finalization. This site uses static documents and its own preview CSP. |
| [TypeScript](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/) | 6.0.3, @astrojs/check 0.9.12, language server 2.17.4 | Native 7.1.2 is stable. [The checker](https://registry.npmjs.org/@astrojs%2fcheck/0.9.12) declares `^5.0.0 || ^6.0.0`. Keep the latest 6.x patch until the checker and editor tooling support 7 together. |
| Tailwind and @tailwindcss/vite | Both 4.3.5, Vite 8.4.2 | The plugin accepts Vite 5.2 through 8. Retain Astro’s locked transitive Vite. [8.4.3–4](https://github.com/vitejs/vite/blob/v8.4.4/packages/vite/CHANGELOG.md) change bundler dependencies, dev tooling and inline chunk import maps. The static output has no import maps. Revisit on the next build-tool update. |
| GSAP and fonts | GSAP 3.15.1, both Fontsource packages 5.3.1 | Current stable versions. Retain the optical animation and tested type metrics. No second motion runtime. |
| Sharp | 0.35.6 | Already locked. Declare the direct import used for offline artwork generation. Requires Node ≥20.9. |
| [Playwright](https://github.com/microsoft/playwright/releases/tag/v1.66.1) and axe | 1.66.0 → 1.66.1, @axe-core/playwright and axe-core 4.14.1 | Browser revisions include Firefox 162.0.1 and WebKit 27.2. The lab used system Chromium 156.0.8078.79. Playwright requires Node ≥20 and the axe adapter ≥22.12. |

## Qualification

The stack-only checkpoint passed Astro diagnostics on 47 files, TypeScript no-emit, an eight-page build with preview isolation checks and the three browser fixture runs. Linux WebKit required the HarfBuzz ICU library on the test host. Browser downloads and host libraries stay outside the repository. Use [Checks](Checks.md) for the integrated candidate.

The project extends Astro’s strict configuration. Astro generates client and content declarations before diagnostics. In a disposable project with the same config, assigning null or undefined to a string produced the expected TS2322 in both a TypeScript module and Astro frontmatter. Run both checkers. Astro’s base config skips checking library declaration internals. No interactive editor session was tested.

## Supply chain

- Compared all 12 direct package integrity values with the registry. The [lock](../package-lock.json) contains 393 registry tarballs pinned with SHA-512 and six entries bundled inside Tailwind’s optional WASI package. The update adds no install hooks. Only the existing optional fsevents entry flags an install script. Install with `npm ci --ignore-scripts --no-audit --no-fund` and run `npm audit` separately.
- The qualified lock returned zero known npm advisories. Removing only the SVGO override in a disposable manifest and refreshing its lock with `npm install --package-lock-only --ignore-scripts --no-audit --no-fund` resolved css-what 7.0.0 twice. The audit then flagged four affected packages through [selector escaping](https://github.com/advisories/GHSA-4x64-245j-54h4), [parsing](https://github.com/advisories/GHSA-2xp8-p559-r942) and [serialization](https://github.com/advisories/GHSA-9j36-46c5-8qff) advisories.
- Keep css-what 8.1.0 scoped to SVGO 4.1.0. Both SVGO and its css-select 6.0.0 dependency request 7.x. This is a deliberate major-version override with compatibility risk. Recheck with `npm ls css-what --all`, audit, build and visual review when upstream changes. An advisory scan cannot establish source safety.
