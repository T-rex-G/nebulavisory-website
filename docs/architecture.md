# Frontend decision

**Use Astro static output, strict TypeScript and Tailwind via Vite.** No server renderer, React runtime or hydration framework is needed for this page. Build-time components separate artwork, the waitlist and reusable dialogs. The three client scripts together are 2,822 bytes before compression. Keep business rules off the client.

| Candidate | Consequences |
|---|---|
| [Astro 7.5.1](https://docs.astro.build/en/basics/astro-components/) | HTML and metadata are present at first response. Shared layouts can extend to future static pages and [islands](https://docs.astro.build/en/concepts/islands/) let a complex widget opt into React later. Useful conventions at the cost of framework upgrades. The artifact is portable. |
| React + TypeScript + [Vite](https://vite.dev/guide/build) + Tailwind | Also static-hostable. Familiar for state-heavy applications. A client-rendered shell would add React and rendering work. Matching complete first-response HTML requires prerendering or hand-authored HTML. Limited benefit for this interaction set. |
| [Eleventy](https://www.11ty.dev/) or plain HTML | Excellent static delivery and low runtime risk. Simple for one template. Typed component inputs and an integrated TypeScript/CSS asset pipeline would require more conventions or another build step. |

[Astro strict configuration](https://docs.astro.build/en/guides/typescript/) uses TypeScript 6.0.3 with a separate checker. The [official Tailwind integration](https://tailwindcss.com/docs/installation/framework-guides/astro) uses Tailwind and its Vite plugin at 4.3.5. Utilities cover layout and tokens. CSS handles the focal point, typography and responsive behavior. The lockfile pins the dependency tree. Use the recorded Node version. Confirm support windows at launch.
