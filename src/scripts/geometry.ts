// Three projections of the same family of circles. The six matrix values
// interpolate without a path parser or a permanent drawing loop.
export const count = 96;
export function transform(index: number, mode: number) {
  const t = index / count;
  const phase = 2 * Math.PI * t;
  const radial = [86, 62, 74][mode];
  const x = radial * Math.cos(phase);
  const y = radial * Math.sin(phase);
  const twist = Math.sin(phase * 3);
  const rx = [65 + 12 * Math.cos(phase * 2), 89 + 10 * twist, 62][mode];
  const ry = [24, 18 + 8 * Math.cos(phase * 3), 32 + 9 * twist][mode];
  const angle = phase + [0.61, Math.PI * 0.49 + 0.32 * twist, 0.27 * twist][mode];
  const c = Math.cos(angle),
    s = Math.sin(angle);
  return (
    'matrix(' + [rx * c, rx * s, -ry * s, ry * c, x, y].map((v) => v.toFixed(2)).join(' ') + ')'
  );
}
