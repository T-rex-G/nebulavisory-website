# Runtime and review checks · v0.5

On 19 December 2026 the [Node release index](https://nodejs.org/dist/index.json) and [npm registry](https://registry.npmjs.org/) supported retaining the v0.4 toolchain. Eleven of the twelve direct pins matched the latest stable tags. TypeScript stays on the latest compatible 6.x patch. The review workflow and package version change are separate from the artwork.

| Area | Selection | Reason |
| --- | --- | --- |
| [Node](https://nodejs.org/en/blog/release/v26.15.1) | 26.15.1 Lithium LTS, npm 11.21.3, @types/node 26.6.12 | Latest LTS on the review date. The Linux x64 archive matched the [SHA-256 list](https://nodejs.org/dist/v26.15.1/SHASUMS256.txt). Use [.nvmrc](../.nvmrc) with its bundled npm. Registry npm 12.2.3 would require a separate major upgrade. |
| [Astro](https://registry.npmjs.org/astro/7.5.2) | 7.5.2 | Static routes and content collections. Node and npm meet the declared minimums of 22.23.4 and 9.6.5. |
| [TypeScript](https://registry.npmjs.org/typescript/7.1.2) | 6.0.3, @astrojs/check 0.9.12, language server 2.17.4 | 7.1.2 is stable, but [the Astro checker](https://registry.npmjs.org/@astrojs%2fcheck/0.9.12) supports majors 5 and 6. Keep both Astro diagnostics and TypeScript no-emit with [strict settings](../tsconfig.json). Retest both when the checker accepts 7. |
| Tailwind CSS and @tailwindcss/vite | 4.3.5, transitive Vite 8.4.2 | The plugin accepts Vite 8. Retain Astro’s locked version. [8.4.3–4](https://github.com/vitejs/vite/blob/v8.4.4/packages/vite/CHANGELOG.md) affect bundler dependencies, dev tooling and inline chunk import maps. Revisit with the next build-tool update. |
| GSAP, type and imagery | GSAP 3.15.1, Fontsource Instrument Sans and Geist Mono 5.3.1, Sharp 0.35.6 | One motion runtime, established local font metrics, offline artwork processing. See [graphics](Graphics.md) for the rendering experiments. |
| [Playwright](https://github.com/microsoft/playwright/releases/tag/v1.66.1) and axe | 1.66.1, @axe-core/playwright and axe-core 4.14.1 | Keep browser revisions tied to the lockfile. Both packages accept Node 26. Browser downloads and OS libraries stay outside the repository. |

## Review workflow

`.github/workflows/review.yml` targets pushes to `creative/corporate-v0.5` in the public website repository. It uses one standard Ubuntu 24.04 job, cancels superseded runs, limits execution to 20 minutes and grants read-only contents access. [Checkout 7.0.1](https://github.com/actions/checkout/tree/3d3c42e5aac5ba805825da76410c181273ba90b1) and [setup-node 7.2.0](https://github.com/actions/setup-node/tree/8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce) are MIT-licensed and pinned to the commits verified against their release tags. The actions themselves run under their declared Node 24 runtime. Project commands use Node 26. The workflow disables persisted checkout credentials and package caching. It requests no secrets and has no upload or deployment step.

The job checks Node and npm versions, runs `npm ci --ignore-scripts --no-audit --no-fund`, checks types, builds and verifies preview isolation, then runs Chromium, Firefox, WebKit and the isolated fixtures. Local [qualification](Checks.md) and hosted [Actions runs](https://github.com/T-rex-G/nebulavisory-website/actions) are separate evidence.

## Supply chain

The [lock](../package-lock.json) contains 393 SHA-512-pinned registry packages and six bundled entries. All twelve direct integrity fields matched npm. Only the optional macOS fsevents package flags an install script. The lock returned zero known npm advisories at review time. This scan cannot establish source safety.

In a disposable copy, removing the SVGO override and refreshing the lock with `npm install --package-lock-only --ignore-scripts --no-audit --no-fund` resolved css-what 7.0.0 twice. The audit flagged four packages at moderate severity through [selector escaping](https://github.com/advisories/GHSA-4x64-245j-54h4), [parsing](https://github.com/advisories/GHSA-2xp8-p559-r942) and [serialization](https://github.com/advisories/GHSA-9j36-46c5-8qff) advisories.

Keep css-what 8.1.0 scoped to SVGO. Current SVGO 4.1.0 and its css-select 6.0.0 dependency still request 7.x. This crosses a major version and carries compatibility risk. `npm ls css-what --all` confirmed both paths resolve to 8.1.0. Repeat the isolated audit, build and SVG visual checks when upstream changes.
