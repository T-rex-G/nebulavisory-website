# Frontend decisions

Astro produces a static HTML page with strict TypeScript and Tailwind through Vite. There is no server renderer or client framework runtime. Build-time components keep the artwork, dialogs and waitlist separate from the page composition.

## Client layers

- `src/scripts/main.ts` coordinates native scrolling, scroll progress, IntersectionObserver reveals, navigation, dialogs, motion preferences, research progress and the WebGL lifecycle. Research content stays in normal document flow at every viewport size.
- `src/scripts/aperture.ts` owns the contained Three.js hero renderer. It uses deterministic geometry, capped pixel density and visibility-aware animation. The project-generated WebP poster remains the no-script and WebGL-failure fallback.
- `src/scripts/waitlist.ts` contains only fixture-driven simulation behavior. It does not submit forms, use a provider, persist signups or send email.
- `src/pages/index.astro` and `src/styles/site.css` provide the inline SVG diagrams, responsive layout and reduced-motion/no-JavaScript alternatives. The current interaction layer does not require GSAP or Lenis at runtime.

The production build preserves dependency license notices in `astro.config.mjs`. The Vite server allows preview hosts so the sandbox preview can load the site.

## Preview capture

`scripts/capture.mjs` records reduced-motion stills for narrow phone, phone, tablet, desktop and wide desktop, plus desktop and phone interaction videos. `scripts/scroll-capture.mjs` records dedicated actual-scroll sequences as MP4 and animated WebP files. Both use the local review server and require Playwright's Chromium and FFmpeg video support.

## Delivery and privacy

Assets and fonts are local. The page sets `noindex`, applies the supplied CSP and security headers, and makes no analytics or cookie requests. `scripts/offline.mjs` creates an independent single-file review copy with inline assets and a restrictive CSP. Real registration, production hosting and launch require separate review.
