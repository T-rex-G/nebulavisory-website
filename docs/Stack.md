# Runtime and review checks · v0.5

On 22 December 2026 we checked the local runtime, the [Node release index](https://nodejs.org/dist/index.json) and [npm registry](https://registry.npmjs.org/) metadata for each direct dependency. Ten of twelve pins matched their latest tags. Retain the complete lock, including Astro and TypeScript for the reasons below.

| Area | Selection | Reason |
| --- | --- | --- |
| [Node](https://nodejs.org/en/blog/release/v26.15.1) | 26.15.1 Lithium LTS, npm 11.21.3, @types/node 26.6.12 | Latest LTS on the review date. Use [.nvmrc](../.nvmrc) with its bundled npm. Registry npm 12.2.3 would require a separate major upgrade. |
| [Astro](https://registry.npmjs.org/astro/7.5.2) | 7.5.2 | Static routes and content collections. Node and npm meet its engine ranges. [7.5.3](https://github.com/withastro/astro/releases/tag/astro%407.5.3) fixes issues including unused image imports, client routing under CSP and adapter query strings. The site uses local media, ordinary page navigation and no adapter. Recheck with the next build-tool update. |
| [TypeScript](https://registry.npmjs.org/typescript/7.1.2) | 6.0.3, @astrojs/check 0.9.12, language server 2.17.4 | [The Astro checker](https://registry.npmjs.org/@astrojs%2fcheck/0.9.12) supports majors 5 and 6. TypeScript 7.1.2 is outside that range. Keep both Astro diagnostics and TypeScript no-emit with [strict settings](../tsconfig.json). Retest both when the checker accepts 7. Leave transitive language server 2.17.5 for a checker update. |
| Tailwind CSS and @tailwindcss/vite | 4.3.5, transitive Vite 8.4.2 | The plugin accepts Vite 8. Retain Astro’s locked version. [8.4.3–5](https://github.com/vitejs/vite/blob/v8.4.5/packages/vite/CHANGELOG.md) include bundler, watch mode and CSS updates. Retest with Astro’s next dependency update. |
| GSAP, type and imagery | GSAP 3.15.1, Fontsource Instrument Sans and Geist Mono 5.3.1, Sharp 0.35.6 | One motion runtime, established local font metrics, offline artwork processing. See [graphics](Graphics.md) for the rendering experiments. |
| [Playwright](https://github.com/microsoft/playwright/releases/tag/v1.66.1) and axe | 1.66.1, @axe-core/playwright and axe-core 4.14.1 | Keep browser revisions tied to the lockfile. Both packages accept Node 26. Browser downloads and OS libraries stay outside the repository. |

Keep copy, links and diagrams available in static HTML. Per-scene controls and local drawing state fit native browser APIs. A React island would be worth testing for shared editing or coordinated state across several interactive surfaces. The [earlier small island comparison](React.md) measured hydration overhead for one controller only. It cannot predict graphics quality or decide the renderer. See [graphics](Graphics.md) and [asset provenance](Provenance.md).

## Review workflow

`.github/workflows/review.yml` targets pushes to `creative/corporate-v0.5` in the public website repository. It uses one standard Ubuntu 24.04 job, cancels superseded runs, limits execution to 20 minutes and grants read-only contents access. [Checkout 7.0.1](https://github.com/actions/checkout/tree/3d3c42e5aac5ba805825da76410c181273ba90b1) and [setup-node 7.2.0](https://github.com/actions/setup-node/tree/8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce) are MIT-licensed and pinned to the commits verified against their release tags. The actions themselves run under their declared Node 24 runtime. Project commands use Node 26. The workflow disables persisted checkout credentials and package caching. It requests no secrets and has no upload or deployment step.

The job checks the project Node and npm versions explicitly after setup, runs `npm ci --ignore-scripts --no-audit --no-fund`, checks types, builds and verifies preview isolation, then runs Chromium, Firefox, WebKit and the isolated fixtures. The [previous public run](https://github.com/T-rex-G/nebulavisory-website/actions/runs/50615620588) passed on [0f905e1](https://github.com/T-rex-G/nebulavisory-website/commit/0f905e19c28a80a73379c8856c8e0f88d22b46c0). Confirm the current push by matching the exact commit on [Actions](https://github.com/T-rex-G/nebulavisory-website/actions) and checking that the job and its steps ran. [Local qualification](Checks.md) is separate evidence.

## Supply chain

The [lock](../package-lock.json) contains 393 SHA-512-pinned registry packages and six bundled entries. All twelve direct integrity fields matched npm. Registry licenses agree with the [provenance register](Provenance.md). The [GSAP standard license](https://gsap.com/standard-license/) permits commercial website use and requires retaining proprietary notices. Only the optional macOS fsevents package flags an install script. Running `npm audit --ignore-scripts` on the candidate lock reported zero known advisories at review time. This scan cannot establish source safety.

### Why the SVG tooling has two overrides

[SVGO 4.1.0](https://registry.npmjs.org/svgo/4.1.0) still requests css-what 7 and css-select 6. The project overrides only SVGO's subtree. The site accepts no uploaded SVG. These packages process local content at build time.

- Keep [css-what 8.1.0](https://registry.npmjs.org/css-what/8.1.0). Without this override the earlier isolated lock resolved 7.0.0, affected by advisories for [escaping](https://github.com/advisories/GHSA-4x64-245j-54h4), [parsing](https://github.com/advisories/GHSA-2xp8-p559-r942) and [serialization](https://github.com/advisories/GHSA-9j36-46c5-8qff).
- On 23 December, a fresh audit of the previous dependency tree flagged four packages in the same chain, including [two](https://github.com/advisories/GHSA-42h4-gpjh-8xhf) [high-severity advisories](https://github.com/advisories/GHSA-67qx-9g9r-35qr) in domutils. Updating only domutils to 4.1.2 cleared the audit but broke the default adapter of css-select 6.0.0. It expected an isTag export that domutils 4 no longer supplies.
- Select [css-select 7.0.0](https://registry.npmjs.org/css-select/7.0.0), which supports css-what 8 and [domutils 4](https://registry.npmjs.org/domutils/4.1.2). The lock resolves domutils 4.1.2 with no duplicate parser tree. Both the default adapter and SVGO's own adapter pass the [compatibility fixture](../review/selectors.mjs). Nine selectors cover classes, IDs, attributes, combinators, child positions and negation. The isolated build matched all 58 previously measured files byte for byte.

Both overrides cross a declared major-version boundary. The tests cannot establish general SVG compatibility. Recheck on an Astro or SVGO upgrade, especially with untested selector syntax. Prefer the upstream dependency ranges once they provide patched versions. A suggested downgrade to Astro 5.15.9 would change the framework and was rejected.
