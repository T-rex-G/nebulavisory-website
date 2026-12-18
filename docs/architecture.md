# Frontend decisions

Astro produces a static HTML page with strict TypeScript and Tailwind through Vite. There is no server renderer or client framework runtime. Build-time components keep the artwork, dialogs and waitlist separate from the page composition.

## Client layers

- `src/scripts/main.ts` coordinates the finite GSAP timeline, disclosures, dialogs, motion preference and scroll feedback.
- `src/scripts/field.ts` owns the local Canvas renderer. It uses deterministic geometry, capped pixel density and a roughly 30 fps decorative animation loop. The existing image remains the no-script fallback.
- `src/scripts/waitlist.ts` contains only fixture-driven simulation behavior. It does not submit forms, use a provider, persist signups or send email.
- `src/scripts/geometry.ts` supplies the research diagram’s deterministic positions.

The production build preserves the GSAP license notices in `astro.config.mjs`. The Vite server allows preview hosts so the sandbox preview can load the site.

## Delivery and privacy

Assets and fonts are local. The page sets `noindex`, applies the supplied CSP and security headers, and makes no analytics or cookie requests. `scripts/offline.mjs` creates an independent single-file review copy with inline assets and a restrictive CSP. Real registration, production hosting and launch require separate review.
