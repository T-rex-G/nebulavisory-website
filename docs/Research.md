# Engineering decisions

The [Iris lab and reference review](https://github.com/T-rex-G/nebulavisory-website/blob/cc52589071312510c95aa6f6c5810075e43dfb53/docs/Research.md) and [V3 component trials](https://github.com/T-rex-G/nebulavisory-website/blob/9f0ec6af21c3b7d30b72c467c1fc074370ed6f84/docs/Research.md) informed these choices. No external design assets or component code added.

| Design problem | Choice in v0.1 |
| --- | --- |
| A detailed image needs to respond without covering the message. | Apply the localized response seen in React Bits Topography and the stable center in Originkit Cursor Ring Field. The photograph-like plate stays inside a fixed aperture. Only fine pointers on larger, less constrained devices can displace the assembly, up to seven pixels per axis. A separate fixed button handles keyboard and touch. |
| The opening must work on the first frame. | Morphin’s shader startup cost and Wensity’s premium lens made poor fits. Astro ships the responsive image and SVG scales in HTML. Focus crossfades the magnified fibers with a repeating curve. The offline copy embeds both image sizes for portability. |
| A dense drawing must survive a small screen. | Adapt the line-spacing principle from the Codrops ink study. Compound tick paths and reused SVG curves avoid a particle loop. Non-scaling research strokes preserve line weight. Each topic interpolates six values per circle with the same [geometry function](../src/scripts/geometry.ts) used at build time. |
| The site needs a single predictable motion owner. | [GSAP](../src/scripts/main.ts) orchestrates independent finite timelines. Two phrase spans preserve the exact heading break without SplitText. IntersectionObserver gates visibility without scroll scrubbing or ScrollTrigger. Matrix interpolation avoids MorphSVG path normalization. Hidden tabs, modal dialogs and page exit suspend the art. Returning from the page cache restores observation. |

## Runtime boundary

One static Astro route and strict TypeScript. Tailwind utilities handle layout primitives. Custom CSS owns the palette, composition and breakpoints. Native dialogs manage modal focus and Escape. Native disclosures, contacts and the positioning remain available without JavaScript. The sample picker uses ephemeral DOM state only.

The V3 manifest and lockfile are unchanged. GSAP already provides the required sequencing. React islands, Motion, OGL, Three.js and React Three Fiber would introduce additional hydration or graphics lifecycles without a scene, shader or shared application state that needs them. No Canvas, WebGL, polling or permanent animation loop.

The load-time motion budget uses viewport width and reported processor count as rough signals. At 720 px or narrower, or four or fewer reported processors, the site disables pointer following and uses the shorter sequence. Reduced motion independently disables autoplay, smooth scrolling and animated state changes. An explicit Play command can still run the calibration.
