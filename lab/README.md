# Isolated motion studies

After `npm ci`, open lab/index.html locally with its parent node_modules directory available. No server or accounts needed. The studies run together for four seconds and replay on demand. The reduced motion default is a still frame. The lab is separate from Astro's output.

| Trial | Review | Decision |
| --- | --- | --- |
| GSAP SplitText | Masked type can establish tempo, but cascading every letter impedes reading, especially on narrow screens. SplitText shares the GSAP license. | Use a short hand-grouped reveal over static words and reserve the engine for coordinating related layers. |
| SVG paths | A coherent strand is easy to follow and works by touch. Repeated SVG attribute writes and path strings scale with the number of lines. | Retain the traced path idea. Use one canvas for the dense field and one native control. |
| ASCII and halftone | Character density makes fine detail ambiguous at phone size. The dot version preserves the silhouette and is cheaper than filling thousands of glyphs. | Keep projected points for the emblem. Avoid an ASCII treatment on text or controls. |
| WebGL ring | A small original fragment shader produced intricate interference, but regular bands felt mechanical and software WebGL was a weak baseline. Shader-only rendering needs a second path for context loss. | Use a detailed original iris plate and vector optics, with a composited focus interaction. |
