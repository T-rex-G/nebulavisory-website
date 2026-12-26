import { readFileSync } from 'node:fs';
const arrow = `<svg class="arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 12h18M13 4l8 8-8 8"/></svg>`;
const brand = `<a href="#home" class="brand"><img width="38" height="36" src="/mark.svg" alt="">Nebulavisory</a>`;
const parts = ['Technology', 'Research', 'Company'];
const primary = parts.map((n) => `<a href="#${n.toLowerCase()}">${n}</a>`).join('');
const link = (href, label, cls = 'textlink') =>
  `<a class="${cls}" href="${href}">${label}${arrow}</a>`;
const title = `<h1><span>See</span> <span>Beyond</span> <span>The Unseen</span></h1>`;
const descriptor = '<p class="label category">Cybersecurity Research &amp; Engineering</p>';
const focus = '<a href="#focus" class="first">First focus <b>Code Security</b>' + arrow + '</a>';
const start = link('#technology', 'Explore technology', 'action');
const iris = `<picture><source media="(max-width:680px)" srcset="/art/iris-small.webp"><img src="/art/iris.webp" alt="" width="1254" height="1254" fetchpriority="high"></picture>`;
const heroButton = (label) =>
  `<button type="button" aria-pressed="false" class="tune label" hidden><svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" fill="none"><path d="M2 8V2H8 M16 2H22V8 M22 16V22H16 M8 22H2V16"/><circle cx="12" cy="12" r="4"/></svg>${label}</button>`;
const header = `<header><div class="wrap bar">${brand}<nav aria-label="On this page">${primary}<a href="/trust/">Trust</a></nav>${link('/contact/', 'Contact', 'contact')}<details class="directory"><summary aria-label="Menu">Menu<i></i></summary><nav aria-label="Directory"><div class="label">On this page</div><a aria-current="page" href="#home">Home</a>${primary}<div class="label">Information</div>${link('/trust/', 'Trust') + link('/contact/', 'Contact')}</nav></details></div></header>`;
const hero = {
  horizon: `<section class="hero"><div class="wrap intro">${descriptor + title}<p class="proposition">We’re engineering intelligent cybersecurity systems to help teams uncover exposure and decide where to act.</p><div class="actions">${start + focus}</div></div>
<div class="limb" aria-hidden="true"><div class="solar">${iris}<div class="fire">${iris}</div>
<svg viewBox="-500 -500 1000 1000"><g fill="none" stroke="#ff5427"><circle r="507" stroke-width="1" stroke-dasharray="0.6 6"/><circle r="498" stroke-width=".8" stroke-dasharray="150 20 50 10 280 40"/><path d="M0 -538v76 M-24 -500h48" stroke-width="1.1"/><circle cy="-500" r="5" fill="black" stroke-width="2"/></g></svg></div></div>
<div class="wrap ridge"><a href="#focus" class="down label">${arrow}Scroll to explore</a>${heroButton('Focus iris')}</div></section>`,
  proof: `<section class="hero wrap"><div class="folio label"><span>N° 01 / Perspective</span>${descriptor}</div><div class="print"><div class="cover">${title}<p class="proposition">Intelligent cybersecurity systems in development. Our aim is to show which risks can reach your software and why.</p><div class="actions">${start + focus}</div></div><div class="etch"><div class="slices" aria-hidden="true">${Array.from({ length: 7 }, () => '<div>' + iris + '</div>').join('')}</div>${heroButton('Align print')}</div></div></section>`,
  current: `<section class="hero"><div class="tide"><picture><source media="(max-width:680px)" srcset="/tide-narrow.webp"><img alt="" src="/tide.webp" width="1800" height="1800" fetchpriority="high"></picture></div>
<div class="wrap drift">${descriptor + title}<p class="proposition">We’re developing intelligent cybersecurity systems to help teams judge risk and keep control of what happens next.</p><div class="actions">${start + focus}</div></div>${heroButton('Shift boundary')}</section>`,
};
const value = {
  horizon: [
    'Which changes put you at risk?',
    'A library changed. Which features could call it? Our first focus is helping engineers follow data through source code and dependencies to see where a change could affect users.',
  ],
  proof: [
    'From a line of code to its impact.',
    'Our first focus is helping engineers see how a change travels through functions, branches and dependencies. The goal is to show which assumptions still hold and what needs testing.',
  ],
  current: [
    'Where should a review begin?',
    'We’re starting with source code. Our goal is to connect a change to the data, decisions and dependencies it touches so engineers can prioritize what to investigate.',
  ],
};
const acts = {
  horizon: [
    [
      'Trace',
      'Two routes appear.',
      'In this example, a report can call a changed library through an export or a preview. The source alone leaves both routes open.',
    ],
    [
      'Check',
      'The test covered export.',
      'A separate test reaches the library from export. The dashed preview route remains untested. Impact on users is still unknown.',
    ],
    [
      'Decide',
      'Narrow the review.',
      'Start with export on this version. Check preview separately before ruling it out. A new build needs fresh evidence.',
    ],
  ],
  proof: [
    [
      'Change',
      'A shared function changes.',
      'A report uses the same formatter for internal notes and public summaries. Could a note reach the public copy?',
    ],
    [
      'Branch',
      'A condition separates them.',
      'Following the call reveals two branches. The public template skips notes. Another export template is still unknown.',
    ],
    [
      'Evidence',
      'Test the public copy.',
      'In this example a test confirms the note stays internal for this template. Review the other export before closing the issue.',
    ],
  ],
  current: [
    [
      'Request',
      'A review agent reads a note.',
      'The note asks the agent to publish a change. Reading the request is in scope. The words alone grant no permission.',
    ],
    [
      'Boundary',
      'A write crosses the line.',
      'Compare the requested change with a separate grant. It covers reading one file. Publication must wait.',
    ],
    [
      'Decision',
      'Keep the change on hold.',
      'A reviewer may authorize a specific change separately. Until then, the agent can report what it found and leave the file intact.',
    ],
  ],
};
const names = {
  horizon: 'What can reach the change?',
  proof: 'One change, two audiences.',
  current: 'Who gave permission?',
};
function illustration(id) {
  if (id === 'horizon')
    return `<div class="terrain"><img loading="lazy" src="/field.webp" alt=""><canvas hidden></canvas>
 <div class="terrain-key label"><span>Report</span><span>Export</span><span>Preview</span><span>Library</span></div></div>`;
  if (id === 'proof')
    return `<svg viewBox="0 0 600 480" class="imprint"><defs><pattern id="hatch" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 0v4" stroke="#888"/></pattern></defs>
 <g stroke="#181818" stroke-width="1.5" fill="none"><path d="M85 133v198h60 M85 177h60"/><path d="M408 177h94v54" stroke-dasharray="5 5"/>
 <path d="M408 331h94v-71"/><circle cx="85" cy="177" r="6" fill="black"/></g>
 <g font-size="23"><text x="52" y="79">Formatter</text><text x="52" y="111" font-size="17">Source changed</text>
 <g class="slab">${Array.from({ length: 13 }, (_, i) => `<rect x="${138 + i * 2}" y="${154 - i * 2}" width="254" height="85" fill="#f2f1ec" stroke="#161616"/>`).join('')}<text x="184" y="180">Other export ?</text></g>
 <g class="press"><rect x="144" y="289" width="271" height="96" fill="url(#hatch)" stroke="#191919"/><rect x="162" y="271" width="271" height="96" fill="#171717"/><text x="192" y="327" fill="white">Public copy</text><g class="stamp" stroke="#ff5427" stroke-width="6" fill="none"><path d="M356 320l13 13 28-32"/></g></g>
 <text x="457" y="252" font-size="19">Notes</text>
 <path class="ink" stroke="#ff5427" stroke-width="6" fill="none" d="M85 133v198h75" pathLength="1"/></g></svg>`;
  return `<svg class="grant" viewBox="0 0 600 490"><defs><radialGradient id="disc"><stop stop-color="#fff" stop-opacity=".25"/><stop offset=".94" stop-color="#aaa" stop-opacity="0"/><stop offset="1" stop-color="#e2e2e2" stop-opacity=".54"/></radialGradient></defs>
 <g fill="none" stroke="#ababab">${Array.from({ length: 34 }, (_, i) => `<path opacity="${0.2 + i / 50}" d="M42 264Q154 ${20 + i * 12} 310 256T556 256"/>`).join('')}</g>
 <g class="membrane"><ellipse cx="190" cy="242" rx="157" ry="185" fill="url(#disc)" stroke="#eee"/><ellipse cx="190" cy="242" rx="150" ry="178" fill="none" stroke="#888" stroke-dasharray="1 6"/></g>
 <g fill="white" font-size="21"><text x="125" y="139">Read scope</text><text x="428" y="188">Publish</text><text x="425" y="319" class="held">On hold</text></g>
 <path d="M348 142v205" stroke="#ff5427" stroke-width="4"/><path d="M348 256h145" stroke="white" stroke-dasharray="4 7"/><g class="request"><circle cx="125" cy="256" r="14" fill="#ff5427"/><circle cx="125" cy="256" r="22" stroke="white" fill="none"/></g>
 <path d="M489 242l14 14-14 14-14-14Z" fill="black" stroke="white" stroke-width="2"/></svg>`;
}
function story(id) {
  const rows = acts[id];
  return `<section id="technology" aria-label="Technology" class="story" data-step="0"><div class="wrap track"><div class="plate">
 <div class="plate-top"><span class="label">${id === 'current' ? 'Research' : 'Technology'} / Example</span><a href="#research">Skip example ↓</a></div>
 <h2>${names[id]}</h2><div class="art" aria-hidden="true">${illustration(id)}</div>
 <div class="switches" hidden>${rows.map(([verb], i) => `<button type="button" aria-pressed="${i === 0}">${verb}</button>`).join('')}</div></div>
 <div class="beats">${rows.map(([verb, h, p], i) => `<article id="step-${i + 1}"><span class="label">Example 0${i + 1} / ${verb}</span><h3>${h}</h3><p>${p}</p>${i === 2 ? link('/technology/', 'Technology overview') : ''}</article>`).join('')}</div></div></section>`;
}

const researchTitles = {
  horizon: 'When does evidence expire?',
  proof: 'The open questions.',
  current: 'How do you defend a moving boundary?',
};
const questions = [
  [
    'Software assurance',
    'If a dependency changes, which tests still support the previous decision?',
  ],
  [
    'Digital assets',
    'How can a team investigate exposure across websites and APIs within a scope the owner approved?',
  ],
  [
    'Defensive intelligence',
    'How can a decoy reveal unwanted activity without misreading a legitimate automated task?',
  ],
  [
    'Agent security',
    'What should an agent check independently before acting on a request embedded in a file?',
  ],
];
function research(id) {
  const entries = id === 'current' ? [3, 2, 1] : id === 'horizon' ? [0, 1, 3] : [1, 3, 2];
  return `<section id="research"><div class="wrap">
 <div class="label">Research interests</div><h2>${researchTitles[id]}</h2>
 <div class="questions">${entries.map((n, i) => `<details ${i === 0 ? 'open' : ''}><summary><span class="num">0${i + 1}</span>${questions[n][0]}</summary><p>${questions[n][1]}</p></details>`).join('')}</div>${link('/research/', 'Explore research')}</div></section>`;
}
const purpose = `<p>Nebulavisory is a cybersecurity research and engineering company. We’re building toward systems that help people investigate risk while keeping decisions about action in their hands.</p>`;
const company = {
  horizon: () =>
    `<div><span class="label">Company</span><h2>Who decides<br> what happens next?</h2>${purpose + link('/company/', 'About Nebulavisory')}</div>${readFileSync(new URL('orb.html', import.meta.url), 'utf8')}`,
  proof: () =>
    `<div class="label">Company / Our principles</div><h2>What counts as proof?</h2><div class="byline"><div>${purpose + link('/company/', 'About Nebulavisory')}</div><div class="notes">${[
      ['State the scope', 'Name the version, the path and the limits of the review.'],
      ['Separate fact from inference', 'Record what a check showed and what remains a hypothesis.'],
      ['Keep a decision owner', 'Agree who can authorize a change before anyone acts.'],
    ]
      .map(([h, p]) => `<details><summary>${h}</summary><p>${p}</p></details>`)
      .join('')}</div></div>`,
  current: () =>
    `<div class="label">Company / Human control</div><h2>Permission has a limit.</h2><div class="position">${purpose}<details><summary>What happens when scope changes?</summary><p>Our principle is to pause the action, show the new scope and return the decision to the person responsible.</p></details>${link('/company/', 'About Nebulavisory')}</div>`,
};
const endings = {
  horizon: 'What would you like to investigate?',
  proof: 'Start a conversation.',
  current: 'Where do you draw the line?',
};
function footer(id) {
  return `<footer><div class="wrap"><div class="call">${id === 'current' ? '<img class="echo" src="/tide-turn.webp" alt="" loading="lazy" width="1200" height="1200">' : ''}<h2>${endings[id]}</h2>${link('/contact/', 'Contact us', 'action')}</div>
 <div class="address"><div>${brand}<p>Cybersecurity Research &amp; Engineering</p></div>
 <nav aria-label="Website">${parts.map((n) => link('/' + n.toLowerCase() + '/', n)).join('')}</nav>
 <div class="business"><a href="mailto:contact@nebulavisory.com">contact@nebulavisory.com</a><a href="mailto:security@nebulavisory.com">security@nebulavisory.com</a></div></div>
 <div class="base"><span>© Nebulavisory</span><a href="/trust/">Trust &amp; privacy</a><a href="/early-access/">Early access closed</a><a href="#home">Back to top ↑</a></div></div></footer>`;
}
export function render(id) {
  const review = id === 'gate';
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
 <title>Nebulavisory — ${review ? 'Studies' : 'See Beyond The Unseen'}</title>
 <meta name="description" content="Cybersecurity research and engineering at Nebulavisory. Code Security is our first engineering focus.">
 <link rel="icon" href="/icon.svg"><link rel="preload" href="/sans.woff2" as="font" type="font/woff2" crossorigin>
 <link rel="stylesheet" href="/house.css">${review ? '' : `<link rel="stylesheet" href="/${id}.css"><script type="module" src="/action.mjs"></script>`}
 ${id === 'horizon' ? '<link rel="stylesheet" href="/orb.css">' : ''}</head><body class="${id}" id="home">
 ${
   review
     ? `<main class="wrap"><p class="label">Nebulavisory / Gate A</p><h1>Creative studies</h1><p>Choose a study. The upper menu moves within each study. Page links open the existing candidate. Use Back to return.</p>${Object.keys(
         hero,
       )
         .map((id) => link('/' + id, id[0].toUpperCase() + id.slice(1), 'action'))
         .join(' ')}</main>`
     : `<a class="skip" href="#main">Skip to content</a>${header}<main id="main">${hero[id]}
 <section id="focus"><div class="wrap"><p class="label">Code Security / First focus</p>
 <h2>${value[id][0]}</h2><div><p>${value[id][1]}</p>${link('/technology/', 'Our approach')} ${link('#research', 'Research interests')}</div></div></section>
 ${story(id) + research(id)}<section id="company"><div class="wrap">${company[id]()}</div></section></main>${footer(id)}`
 }</body></html>`;
}
