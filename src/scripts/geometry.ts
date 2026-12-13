// Each diagram is made from the same ordered set of elliptical sections.
// A single transform per section makes interpolation independent of pixel density.
export const count = 48;
export function transform(index: number, mode: number) {
  const t = index / (count - 1);
  const x = mode === 1 ? (t - 0.5) * 219 : 0;
  const y = mode === 2 ? (t - 0.5) * 217 : 0;
  const r = 56 + t * 95;
  const rx = [r, 55, 49 + Math.sin(t * Math.PI) * 96][mode];
  const ry = [r * 0.46, 67 + 27 * Math.cos(t * Math.PI * 2), 32][mode];
  const angle = mode === 0 ? 1.9 * t - 0.8 : 0;
  const c = Math.cos(angle),
    s = Math.sin(angle);
  return (
    'matrix(' +
    [rx * c, rx * s, -ry * s, ry * c, x, y].map((value) => value.toFixed(3)).join(' ') +
    ')'
  );
}
