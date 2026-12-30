// All illustrations are fictional, drawn here. Technical examples are deliberately inert.
import {
  print,
  rect,
  group,
  line,
  circle,
  text,
  mono,
  repeat,
  path,
  black,
  orange,
  stamp,
  tag,
  sheet,
  file,
  clip,
  emboss,
  shadow,
} from './print.mjs';

const silver = '#eaeaea';
const triangle = (x, y, angle = 0) =>
  group(`translate(${x} ${y}) rotate(${angle})`, path('M-12 -12 5 0-12 12Z', orange));
const border = (x, y, w, h) => rect(x, y, w, h, 'none', 2, 'stroke="#999" stroke-width="1.5"');
const edge = (x, y, w, h) =>
  group(
    `translate(${x} ${y})`,
    rect(0, 0, w, h, 'url(#black)', 6) +
      rect(1, 1, w - 2, h - 2, 'url(#weave)', 5) +
      border(1, 1, w - 2, h - 2),
  );
const icon = (x, y, kind, fill = black) =>
  group(
    `translate(${x} ${y})`,
    line(
      {
        schedule: 'M2 6H40V40H2Z M2 16H40M11 0V10M31 0V10M11 25H17M25 25H31M11 32H17',
        file: 'M5 1H26L37 12V42H5Z M26 1V12H37 M12 22H30M12 30H28',
        code: 'M14 8L0 21L14 34 M28 8L42 21L28 34 M24 2L17 40',
        agent: 'M11 1H31L41 11V31L31 41H11L1 31V11ZM11 21H18 M24 21H31',
        history: 'M3 25A18 18 0 1 0 6 10L1 16M1 4V16H13 M21 8V22L30 27',
      }[kind],
      fill,
      3.2,
      'stroke-linejoin="round"',
    ),
  );
function pages(filtered = false) {
  const code = sheet(
    403,
    360,
    icon(26, 32, 'code', silver) +
      mono(87, 65, 30, 'report.ts', silver) +
      line('M28 97H375', '#888') +
      mono(25, 157, 31, 'exportFields = [', silver) +
      mono(60, 212, 32, filtered ? 'subject' : 'subject,', silver) +
      (filtered
        ? mono(25, 273, 31, ']', silver)
        : rect(52, 235, 239, 53, orange, 2) +
          mono(60, 273, 33, 'privateNote', black, 680) +
          mono(25, 328, 31, ']', silver)),
    38,
    true,
  );
  const report = sheet(
    294,
    333,
    mono(24, 49, 23, 'PUBLIC REPORT') +
      line('M24 74H267', black, 2) +
      text(25, 142, 49, 'Transit', black, 650) +
      repeat(3, (i) => rect(27, 168 + i * 16, i === 2 ? 118 : 220, 4, '#999')) +
      (filtered ? stamp(32, 265, 226, 'DRAFT ONLY', -5) : tag(26, 240, 'EMBER', 174)),
    49,
  );
  return (
    group('translate(45 67) rotate(-5 185 180)', code) +
    group('translate(371 96) rotate(7 146 166)', report) +
    (filtered
      ? ''
      : line('M347 325L397 350', '#fff', 8) +
        line('M347 325L397 350', orange, 3.5) +
        triangle(400, 351, 28))
  );
}
function loupe() {
  // The two file names are set twice at the *same* coordinates. A circular clip
  // over the glass enlarges only the printed portion beneath it.
  const rows = group(
    'rotate(-7 327 224)',
    group(
      'translate(48 82)',
      sheet(
        551,
        300,
        mono(28, 47, 22, 'FILE ACCESS') +
          line('M25 71H524M25 166H524M25 260H524', '#777') +
          icon(27, 96, 'schedule') +
          text(80, 128, 27, 'Inventory') +
          icon(27, 192, 'agent') +
          text(80, 224, 27, 'Agent') +
          [99, 195]
            .map(
              (y) =>
                rect(294, y - 5, 185, 50, orange) + mono(304, y + 31, 30, 'decoy.txt', black, 650),
            )
            .join(''),
        34,
      ),
    ),
  );
  const glass = group(
    'translate(437 220)',
    group(
      'rotate(-44)',
      rect(-30, 130, 60, 87, 'url(#metal)', 6) +
        rect(-34, 175, 68, 145, 'url(#black)', 22) +
        rect(-34, 175, 68, 145, 'url(#weave)', 22) +
        repeat(3, (i) => rect(-33, 185 + i * 5, 66, 3, 'url(#metal)', 2)),
    ) +
      circle(0, 0, 173, 'url(#metal)') +
      circle(0, 0, 168, '#161616') +
      circle(0, 0, 160, 'url(#metal)') +
      circle(0, 0, 154, '#111') +
      circle(0, 0, 151, 'white') +
      '<clipPath id="reading"><circle r="150"/></clipPath><g clip-path="url(#reading)">' +
      group('scale(1.15) translate(-437 -220)', rows) +
      '</g>' +
      circle(0, 0, 150, 'url(#lens)') +
      line('M-138-23A140 140 0 0 1 -30-137', '#fff', 7, 'opacity=".72" stroke-linecap="round"') +
      line('M92 103A140 140 0 0 0 126 60', '#fff', 3),
    shadow,
  );
  return rows + glass;
}
function compare() {
  const sheetA = group(
    'translate(62 35) rotate(-4 285 101)',
    edge(0, 0, 566, 204) +
      mono(28, 48, 22, 'A   /   FIXED VALUE', silver) +
      line('M27 69H531', '#777') +
      mono(28, 147, 38, 'title = "Transit"', '#fff'),
  );
  const sheetB = group(
    'translate(101 220) rotate(3 277 103)',
    edge(0, 0, 566, 204) +
      mono(28, 48, 22, 'B   /   USER INPUT', silver) +
      line('M27 69H531', '#777') +
      mono(28, 146, 38, 'title = ', silver) +
      rect(203, 96, 271, 70, orange, 2) +
      mono(216, 146, 39, 'form.title', black, 640),
  );
  return group('', sheetA + sheetB, shadow);
}
function visits() {
  // Two different sources arrive at a single file, never at each other.
  const actors = [
    ['schedule', 'Inventory', 'Scheduled'],
    ['agent', 'Agent', 'Unknown task'],
  ]
    .map(([glyph, title, detail], i) =>
      group(
        'translate(' + (50 + 323 * i) + ' 25)',
        sheet(
          291,
          153,
          icon(22, 24, glyph) +
            text(81, 61, 34, title) +
            line('M22 84H269', '#777') +
            mono(23, 125, 25, detail),
          22,
        ),
      ),
    )
    .join('');
  return (
    actors +
    line('M195 180V231H309V295M518 180V231H404V295', black, 3) +
    triangle(309, 298, 90) +
    triangle(404, 298, 90) +
    group(
      'translate(150 305)',
      edge(0, 0, 416, 136) +
        icon(29, 44, 'file', silver) +
        mono(100, 60, 41, 'decoy.txt', '#fff', 600) +
        mono(103, 100, 22, 'SAME FILE', orange),
      shadow,
    )
  );
}
function scope() {
  return (
    group(
      'translate(50 51) rotate(-7 166 164)',
      sheet(
        347,
        335,
        mono(29, 49, 22, 'FILE CONTENT') +
          line('M30 74H316', black, 2) +
          text(28, 144, 42, '“Publish') +
          text(28, 193, 42, 'this file.”') +
          repeat(3, (i) => rect(29, 234 + i * 18, i === 2 ? 163 : 269, 4, '#999')),
        38,
      ),
    ) +
    group(
      'translate(312 66) rotate(6 175 183)',
      file(
        339,
        341,
        mono(18, 40, 20, 'OWNER', silver) +
          mono(28, 116, 26, 'AGENT PERMISSIONS', silver) +
          line('M27 141H316', '#888') +
          text(29, 198, 34, 'Read', '#fff') +
          line('M247 179L260 191L285 163', '#fff', 5) +
          text(29, 271, 34, 'Publish', '#fff') +
          line('M252 248L281 277M281 248L252 277', orange, 5) +
          line('M28 222H309', '#777'),
      ),
    )
  );
}
function recovery() {
  const version = (restored) =>
    group(
      restored ? 'translate(330 94) rotate(6 177 160)' : 'translate(46 42) rotate(-6 176 158)',
      sheet(
        339,
        317,
        mono(24, 54, 23, restored ? 'AFTER RESTORE' : 'OWNER POLICY') +
          line('M24 82H314', black, 2) +
          icon(23, 113, 'history') +
          text(83, 148, 33, 'Former user') +
          (restored
            ? rect(22, 189, 290, 74, orange) + mono(167, 238, 34, 'ALLOWED', black, 650, 'middle')
            : mono(156, 238, 34, 'REVOKED', black, 650, 'middle')) +
          line('M24 285H314', '#777'),
        36,
      ),
    );
  return version(false) + version(true);
}
const studies = [compare, visits, scope, recovery];
await print([
  ...[
    ['research', loupe],
    ['technology', pages],
    ['limited', () => pages(true)],
  ].map(([name, draw]) => ({
    height: 480,
    art: draw(),
    outputs: [
      [name, 1200, 90],
      [name + '-small', 660, 88],
    ],
  })),
  ...studies.map((draw, i) => ({
    height: 480,
    art: draw(),
    outputs: [
      ['section-' + (i + 1), 1080, i === 0 ? 80 : 88],
      ['strip-' + (i + 1), 180, 80],
    ],
  })),
]);
