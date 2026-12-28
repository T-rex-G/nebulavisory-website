# Build and runtime decisions

> Historical study from the [previous integrated checkpoint](https://github.com/T-rex-G/nebulavisory-website/tree/dc9c88bdc7741e0cd73b15c4994e78a9ab8cbedf/docs). See [Horizon](Brief.md), [graphics](Graphics.md) and [current controls](Controls.md) for the integrated implementation.

24 December 2026 UTC · Compared [the last review](https://github.com/T-rex-G/nebulavisory-website/commit/4f0e8de006155a5ac2757276239c652fecde5164) with isolated lockfiles. Checked published registry metadata, release notes, engines, declared licenses and integrity hashes. Reproduce with [.nvmrc](../.nvmrc), [manifest](../package.json) and [lockfile](../package-lock.json).

| Choice | Evidence and trade-off |
| --- | --- |
| Node 26.15.1, bundled npm 11.21.3 | Current [LTS](https://nodejs.org/en/about/previous-releases) in the [release index](https://nodejs.org/dist/index.json). Node 27 was alpha. npm 12.2.3 would require a separate major upgrade. |
| Astro 7.5.3, Vite 8.4.5 | [Astro’s patch](https://github.com/withastro/astro/releases/tag/astro%407.5.3) fixes content map collisions between dev and build and missing CSS for symlinked roots. The [Vite patch](https://github.com/vitejs/vite/blob/v8.4.6/packages/vite/CHANGELOG.md) stays within Astro’s range and shares Rolldown 1.5.1 with Astro and its plugin. Vite remains transitive. |
| TypeScript 6.0.3, @astrojs/check 0.9.12 | [Checker peers](https://registry.npmjs.org/@astrojs%2fcheck/0.9.12) accept majors 5 and 6. Defer 7.1.2. Keep strict no-emit and Astro diagnostics. |
| Tailwind and Vite plugin 4.3.5, GSAP 3.15.1, Sharp 0.35.6 | The [plugin](https://registry.npmjs.org/@tailwindcss%2fvite/4.3.5) accepts Vite 8. One motion library. Sharp only prepares local imagery. Fontsource Instrument Sans and Geist Mono 5.3.1 stay local with [notices](Provenance.md). |
| Playwright 1.66.1, axe adapter 4.14.1, @types/node 26.6.12 | Preserve the locked browser revisions and Node types. These tools stay outside client files. |

## What changed in the lock

The previous lock included 399 entries excluding the root and two copies of Rolldown. Updating Astro alone, or using latest [Vite 8.4.6](https://registry.npmjs.org/vite/8.4.6) with it, resolved **418 entries and three copies**. The latter requires Rolldown 1.6 while Astro requests 1.5. The selected [Vite 8.4.5](https://registry.npmjs.org/vite/8.4.5) resolved **382 entries and one copy**, with no new override. Revisit when Astro’s and Vite’s ranges align again.

376 registry entries have SHA-512 integrity and six are bundled. All twelve direct hashes and changed registry entries matched npm. Changed packages declare MIT or ISC and no installation hooks. Only optional macOS fsevents declares an install script in the lock. Eleven direct versions matched latest tags. Retain original license notices for any future redistribution of dependencies. The repository contains dependency references, with client notices for integrated assets.

## SVG build chain

[SVGO 4.1.0](https://registry.npmjs.org/svgo/4.1.0) still requests css-what 7 and css-select 6. Removing both scoped overrides in an isolated copy of the previous lock resolved css-what 7.0.0 and domutils 3.2.2. A fresh npm audit then flagged five package entries, two high and three moderate. See [parser](https://github.com/advisories/GHSA-4x64-245j-54h4) and [tree processing](https://github.com/advisories/GHSA-42h4-gpjh-8xhf) advisories. The selected lock returned zero known vulnerabilities. Audits have limited coverage.

Keep css-what 8.1.0 and [css-select 7.0.0](https://registry.npmjs.org/css-select/7.0.0) under SVGO. The latter accepts domutils 4.1.2. Changing domutils alone previously broke the old adapter. These overrides cross declared major boundaries. The [fixture](../review/selectors.mjs) exercises both the default adapter and nine SVG selectors. In disposable copies a wrong target ID and a wrong expected element each produced the intended assertion failure. Recheck with every SVG tool update and retire overrides when upstream supports the patched chain. Only project SVGs enter this build.

## Browser architecture

- [Astro islands](https://docs.astro.build/en/concepts/islands/) keep reading and links in HTML. [React hydration](https://docs.astro.build/en/guides/integrations-guide/react/) would be useful for several surfaces sharing editable state. Current controls can use the DOM. The [small island trial](React.md) measures one control, without a complex scene.
- [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) offers timeline alignment and teardown. [Native progress timelines](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll-driven_animations) handle simple transitions. Preserve document scrolling and keep full content outside the animation.
- [Three.js](https://threejs.org/docs/), [OGL](https://github.com/oframe/ogl) and [React Three Fiber](https://r3f.docs.pmnd.rs/advanced/scaling-performance) informed geometry batching and on-demand drawing. [WebGL guidance](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices) supports limiting pixel count and draw calls. See [renderer choices](Graphics.md). Software rasterization cannot establish performance on physical GPUs.
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) includes alternatives for dragging. [Web Vitals](https://web.dev/articles/vitals) evaluates real page loads at the 75th percentile. [Local checks](Checks.md) cover selected states and lab samples.

## Hosted review

[Checkout 7.0.1](https://github.com/actions/checkout/tree/3d3c42e5aac5ba805825da76410c181273ba90b1) and [setup-node 7.2.0](https://github.com/actions/setup-node/tree/8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce) matched release refs. Both use MIT and Node 24 for the actions. Project commands use Node 26. The [workflow](../.github/workflows/review.yml) checks public visibility and repository identity, grants read-only contents, disables persisted credentials and package caching, and uses one Ubuntu 24.04 runner. It checks versions, installs with scripts disabled, runs diagnostics, build isolation, three browser engines and isolated fixtures. No deployment or artifact upload.
