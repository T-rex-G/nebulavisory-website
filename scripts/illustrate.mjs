// Registration stays fixed during the wipe. Each successive proof changes only what the team knows.
import {
  print,
  black,
  orange,
  line,
  rect,
  text,
  mono,
  group,
  repeat,
  clip,
  sheet,
  file,
  tag,
  stamp,
  shadow,
} from './print.mjs';

const spine = group(
  'translate(36 82) rotate(-8 218 200)',
  file(
    421,
    438,
    mono(18, 39, 21, 'CASE FILE', '#e7e7e7') +
      group(
        'translate(22 68)',
        sheet(
          377,
          336,
          mono(29, 46, 20, 'SOURCE  /  INTERNAL') +
            line('M28 64H348', black, 2) +
            text(28, 107, 28, 'Subject', '#555') +
            text(26, 161, 49, 'Transit', black, 620) +
            line('M28 183H348', '#888') +
            text(28, 226, 28, 'Private note', '#555') +
            tag(27, 246, 'EMBER', 158),
        ),
      ) +
      clip(296, 73, 12),
  ),
);
const archive = group(
  'translate(339 450) rotate(3 150 42)',
  rect(0, 0, 326, 89, 'url(#black)', 4, 'stroke="#aaa"') +
    rect(0, 0, 326, 89, 'url(#weave)', 4) +
    rect(12, 12, 300, 64, 'none', 1, 'stroke="#111" stroke-width="3"') +
    rect(16, 15, 294, 58, 'none', 1, 'stroke="#555"') +
    text(30, 55, 31, 'Archive', '#eee') +
    mono(166, 54, 22, 'UNTESTED', '#ccc'),
  shadow,
);

function report(found) {
  return group(
    'translate(337 67) rotate(6 158 178)',
    sheet(
      324,
      362,
      mono(24, 47, 23, 'PUBLIC REPORT') +
        line('M24 67H300', black, 2.6) +
        text(22, 133, 53, 'Transit', black, 620) +
        repeat(3, (i) => rect(27, 155 + i * 15, i === 2 ? 172 : 266, 4, '#999')) +
        (found
          ? tag(25, 220, 'EMBER', 166) + stamp(69, 295, 231, 'EXACT MATCH', -5)
          : rect(
              25,
              220,
              166,
              49,
              'none',
              0,
              'stroke="#333" stroke-dasharray="6 5" stroke-width="2"',
            ) +
            text(41, 256, 33, '?', black, 620) +
            mono(26, 324, 24, 'NEEDS TEST', '#555')),
      46,
    ),
  );
}
const request = group(
  'translate(307 53) rotate(4 173 237)',
  sheet(
    362,
    459,
    mono(27, 49, 22, 'PROPOSED CHANGE') +
      line('M26 71H336', black, 2) +
      text(24, 135, 49, 'Export filter') +
      text(25, 205, 31, 'Keep') +
      mono(151, 205, 30, 'Transit') +
      line('M26 222H336', '#777') +
      text(25, 267, 31, 'Omit') +
      mono(151, 267, 30, 'EMBER') +
      line('M148 256H252', '#c1390c', 4) +
      mono(27, 347, 21, 'OWNER APPROVAL') +
      line('M27 411H333', '#333', 1.5) +
      stamp(86, 373, 182, 'PENDING', -5),
    50,
  ),
);
const retest = group(
  'translate(311 56) rotate(3 165 223)',
  sheet(
    360,
    458,
    mono(26, 46, 22, 'TEST PLAN') +
      line('M26 66H331', black, 2) +
      text(24, 128, 52, 'Run again') +
      mono(25, 184, 19, 'EXPECTED IN REPORT', '#444') +
      ['Transit stays', 'EMBER absent']
        .map(
          (t, i) =>
            rect(27, 219 + 69 * i, 30, 30, 'none', 1, 'stroke="#222" stroke-width="2"') +
            text(74, 245 + 69 * i, 34, t),
        )
        .join('') +
      line('M26 357H330', '#888') +
      stamp(36, 380, 283, 'NOT YET TESTED', -3),
    46,
  ),
);
const proofs = [report(false) + archive, report(true) + archive, request, retest];
await print(
  proofs.map((proof, i) => ({
    height: 600,
    dark: true,
    art: spine + proof,
    outputs: [
      ['study-' + i, 1440, 90],
      ['study-' + i + '-small', 744, 88],
    ],
  })),
);
