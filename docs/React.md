# Sphere controls · isolated island trial

> Historical study from the [previous integrated checkpoint](https://github.com/T-rex-G/nebulavisory-website/tree/dc9c88bdc7741e0cd73b15c4994e78a9ab8cbedf/docs). See [Horizon](Brief.md), [graphics](Graphics.md) and [current controls](Controls.md) for the integrated implementation.

**Keep native controls in v0.5.** A single selected layer plus a closed state fit one small controller. React made the pressed states and teardown easy to express, but pointer capture, projection and redraw still needed the same imperative code. Revisit islands if coordination across multiple components becomes a substantial part of the interaction.

## Earlier v0.5 experiment

These measurements are from the original control study. The current [matched renderer comparison](Graphics.md) evaluates the actual cutaway, with the same material data for two rendering paths. The earlier trial below only informs how to bind controls. The selected layer and input belong to one component. Neither path needs cross-component state, a retained scene graph or a second animation scheduler.

A separate Astro 7.5.2 static build used the [official integration](https://docs.astro.build/en/guides/integrations-guide/react/) 7.1.10, React and React DOM 19.3.1, Node 26.15.1 and TypeScript 6.0.3. Two server-rendered islands used state, refs and effect cleanup. An Astro page used native buttons and a module. All three shared an original, demand-drawn Canvas study with 966 perspective samples, draggable rotation, a split shell and four selectable interior rings. This isolates control overhead. It does not benchmark the visitor artwork or GPU.

| Above fold | Requests | Body bytes | Estimated gzip bytes | Ready, median (range) |
| --- | ---: | ---: | ---: | ---: |
| Native | 4 | 2,657 | 1,563 | 127 ms (113–148) |
| React `client:load` | 6 | 228,460 | 72,394 | 210 ms (193–348) |
| React `client:visible` | 6 | 228,705 | 72,490 | 225 ms (131–640) |

Chromium 156 on Linux, emulated 390 × 844 at 2×, four fresh contexts each in alternating order on loopback. Browser resource timings cover HTML, styles and scripts without headers or compression. Gzip is a per-file estimate. Ready means handlers attached and first draw issued, measured from navigation start. Shared host noise makes timing directional. In a separate check 1.5 viewports down, [visible hydration](https://docs.astro.build/en/reference/directives-reference/#clientvisible) deferred the client bundle until scroll (345 vs 222,409 subresource bytes before scroll). It saved no requests for the opening sphere.

## Constraints and verification

- The preview CSP blocked two inline scripts and one inline style generated for each island. Native initialized under the existing policy. The trial server allowed just the generated blocks by content hash for the measurements. No policy changes shipped.
- All variants passed tap to reveal, selection of each layer, Enter to close and touch drag with changed canvas output. In a separate trial, an immediate synthetic tap after rapid drag failed to activate. A paced drag and subsequent tap worked on all three. Hardware touch remains unverified.
- Strict TypeScript and the static build completed. Vite warned about pre-optimizing React and React DOM. This experiment did not qualify development hot reload.
- The three installed React packages carry MIT notices, which must accompany redistribution. No lab dependencies or bundles ship. Registry metadata for [React Three Fiber 9.8.2](https://registry.npmjs.org/@react-three%2ffiber/9.8.2) lists MIT and compatible peers for React 19.3.1 and Three 0.187.0 (MIT). [Demand mode](https://r3f.docs.pmnd.rs/advanced/scaling-performance) can coalesce invalidations, but this scene would still need explicit wake, suspension and resource management. Fiber was investigated through documentation, with no renderer timing inferred.
