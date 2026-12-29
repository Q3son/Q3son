// Draws the fixed modules of the control panel, each one in a wide and a phone size.
// No dependencies: node scripts/panel.mjs
import { writeFileSync } from 'node:fs';
import { C, belt, image, lamp, lines, svg } from './kit.mjs';

const W = 880, M = 390;
const save = (name, wide, phone) => {
  writeFileSync(`img/panel/${name}.svg`, wide);
  writeFileSync(`img/panel/${name}-m.svg`, phone);
};

save('status',
  svg(W, 92, 'Open to freelance and remote work. Arequipa, Peru, UTC-5. English and Spanish.',
    lamp(48, 46, C.green)
    + `<text class="h" x="72" y="53" font-size="21" style="font-size:21px">Open to freelance and remote work</text>`
    + `<text x="846" y="52" text-anchor="end">Arequipa, Peru (UTC−5). English and Spanish</text>`, { top: true }),
  svg(M, 112, 'Open to freelance and remote work. Arequipa, Peru, UTC-5. English and Spanish.',
    lamp(30, 40, C.green)
    + `<text class="h" x="50" y="47" style="font-size:16.5px">Open to freelance and remote work</text>`
    + `<text x="50" y="78" style="font-size:15.5px">Arequipa, Peru (UTC−5). English and Spanish</text>`, { top: true }));

// Buttons share one drawing: "main" is the yellow one. Edges say which side of the panel frame they touch.
function button(w, h, label, { main, left, right, bx, small, phone }) {
  const side = small ? 12 : phone ? 22 : 34, gap = small ? 3 : 7, l = left ? (side === 34 ? 26 : side) : gap, r = right ? side : gap, x = bx || l;
  const inner = `${bx ? belt(26, h, 44) : ''}<rect x="${x}" y="6" width="${w - x - r}" height="${h - 20}" rx="6" fill="${main ? C.yellow : C.plate}" stroke="${main ? C.yellow : C.edge}" stroke-width="2"/>`
    + `<text class="h" x="${(x + w - r) / 2}" y="${h / 2 + 2}" text-anchor="middle" style="font-size:${small ? 14 : 17}px;fill:${main ? C.ink : C.paper}">${label}</text>`;
  const s = svg(w, h, label, inner);
  const keep = [left && `M1.5 ${h}V0`, right && `M${w - 1.5} 0V${h}`].filter(Boolean).join('');
  return s.replace(/<path d="M1\.5 [^"]*" fill="none" stroke="#2a3aa8" stroke-width="3"\/>\n<\/svg>/, `${keep ? `<path d="${keep}" stroke="${C.edge}" stroke-width="3"/>` : ''}\n</svg>`);
}

const contact = ['Email me', 'Portfolio', 'CV', 'LinkedIn'];
contact.forEach((label, i) => save(`contact-${i + 1}`,
  button(W / 4, 66, label, { main: i === 0, left: i === 0, right: i === 3 }),
  button(M / 4, 58, label, { main: i === 0, left: i === 0, right: i === 3, small: true })));

const stations = [
  { id: 'factory', name: 'Smart Factory', on: C.green, state: 'Runs in your browser',
    wide: ['PLC program, control panel and digital twin', 'of a sorting cell with 28 sensors. Press the', 'emergency stop and watch it react.'],
    phone: ['PLC program, control panel and digital', 'twin of a sorting cell with 28 sensors.', 'Press the emergency stop.'],
    buttons: ['Run the factory', 'Read the code'] },
  { id: 'ciclatambo', name: 'CiclaTambo', on: C.green, state: 'Demo online',
    wide: ['Tracks rice straw from the field to a public', 'seal that proves it was not burned. First place', 'at Innovathon Mollendo 2026, in a team of five.'],
    phone: ['Tracks rice straw from the field to a', 'public seal that proves it was not burned.', 'First place at Innovathon Mollendo 2026,', 'in a team of five.'],
    buttons: ['Follow a batch', 'See the project'] },
  { id: 'pain', name: 'Pain assessment app', on: C.yellow, state: 'In testing, simulated patients',
    wide: ['Offline Android app that reminds nurses to', 'reassess pain and alerts the doctor. Backed', 'by 191 automated tests.'],
    phone: ['Offline Android app that reminds nurses', 'to reassess pain and alerts the doctor.', 'Backed by 191 automated tests.'],
    buttons: ['See how it works'] },
  { id: 'iris', name: 'IRIS', on: C.green, state: 'Online, takes a minute to wake',
    wide: ['AI agent for bank disputes. Written rules, not', 'the model, decide about money, identity and', 'permissions. Built in a team of three.'],
    phone: ['AI agent for bank disputes. Written rules,', 'not the model, decide about money, identity', 'and permissions. Built in a team of three.'],
    buttons: ['Talk to IRIS', 'Read the code'] },
];

for (const s of stations) {
  const label = `${s.name}. ${s.state}. ${s.wide.join(' ')}`, pic = image(`img/${s.id}.webp`);
  const hm = 326 + s.phone.length * 23;
  save(s.id,
    svg(W, 270, label, belt(26, 270, 44)
      + `<path d="M70 138h26" stroke="${C.edge}" stroke-width="8"/>`
      + `<clipPath id="i"><rect x="94" y="26" width="352" height="220" rx="8"/></clipPath><image href="${pic}" x="94" y="26" width="352" height="220" clip-path="url(#i)"/><rect x="94" y="26" width="352" height="220" rx="8" fill="none" stroke="${C.edge}" stroke-width="3"/>`
      + `<text class="h" x="474" y="66" style="font-size:29px">${s.name}</text>`
      + lamp(483, 97, s.on) + `<text class="p" x="502" y="103">${s.state}</text>`
      + lines(s.wide, 474, 146, 26)),
    svg(M, hm, label,
      `<clipPath id="i"><rect x="22" y="16" width="346" height="216" rx="8"/></clipPath><image href="${pic}" x="22" y="16" width="346" height="216.3" clip-path="url(#i)"/><rect x="22" y="16" width="346" height="216" rx="8" fill="none" stroke="${C.edge}" stroke-width="3"/>`
      + `<text class="h" x="22" y="268" style="font-size:25px">${s.name}</text>`
      + lamp(31, 292, s.on) + `<text class="p" x="48" y="298">${s.state}</text>`
      + lines(s.phone, 22, 326, 23)));
  const one = s.buttons.length === 1;
  s.buttons.forEach((b, i) => save(`${s.id}-${i + 1}`,
    button(one ? W : W / 2, 60, b, { main: i === 0, left: i === 0, right: one || i === 1, bx: i === 0 ? 94 : 0 }),
    button(one ? M : M / 2, 66, b, { phone: true, main: i === 0, left: i === 0, right: one || i === 1 })));
}

const rows = [
  ['rikuy', 'Rikuy Lab', 'A holographic science lab with an AI tutor, for schools without one', ['A holographic science lab with an AI', 'tutor, for schools without one']],
  ['ticketstorm', 'TicketStorm', 'How C++17 threads compete for the same tickets, step by step', ['How C++17 threads compete for the', 'same tickets, step by step']],
  ['minivans', 'Minivan fleet control', 'Payments, expenses and maintenance by license plate', ['Payments, expenses and maintenance', 'by license plate']],
  ['batvision', 'BatVision', 'A vest that warns people with visual impairment by vibration', ['A vest that warns people with visual', 'impairment by vibration']],
];
save('more',
  svg(W, 90, 'More code', belt(26, 90, 44) + `<text class="h" x="94" y="60" style="font-size:24px">More code</text>`),
  svg(M, 62, 'More code', `<text class="h" x="22" y="42" style="font-size:22px">More code</text>`));
const chevron = (x, y) => `<path d="M${x} ${y - 7}l7 7-7 7" fill="none" stroke="${C.yellow}" stroke-width="3"/>`;
for (const [id, name, wide, phone] of rows) {
  save(id,
    svg(W, 60, `${name}: ${wide}`, belt(26, 60, 44) + `<path d="M94 1H846" stroke="${C.slot}" stroke-width="2"/><text class="h" x="94" y="36" style="font-size:18px">${name}</text><text x="322" y="35" style="font-size:16px">${wide}</text>${chevron(834, 30)}`),
    svg(M, 96, `${name}: ${wide}`, `<path d="M22 1H368" stroke="${C.slot}" stroke-width="2"/><text class="h" x="22" y="30" style="font-size:18px">${name}</text>${lines(phone, 22, 54, 21, 'style="font-size:16px"')}${chevron(358, 48)}`));
}

const building = [
  ['WARPIN', ['Social app for university', 'students, live across Peru.', 'Co-founder and developer.'], ['Social app for university students, live', 'across Peru. Co-founder and developer.']],
  ['GEOSENTRY', ['Ground monitoring for mines.', 'Co-founder and technical lead.', 'Won the PERUMEC hackathon.'], ['Ground monitoring for mines. Co-founder', 'and technical lead. Winner of the', 'Mec-Hackathon at PERUMEC 2026.']],
  ['Anovum', ['Farm waste into biochar and', 'energy materials. Founder.', 'First place, Wichariy 2026.'], ['Farm waste turned into biochar and energy', 'materials. Founder. First place at', 'Wichariy 2026.']],
];
const said = 'Building now: ' + building.map(([n, w]) => `${n}. ${w.join(' ')}`).join(' ');
let y = 84;
const stacked = building.map(([n, , p]) => {
  const t = `<text class="h" x="22" y="${y}" style="font-size:18px">${n}</text>` + lines(p, 22, y + 24, 21, 'style="font-size:16px"');
  y += 24 + p.length * 21 + 24;
  return t;
}).join('');
save('building',
  svg(W, 210, said, belt(26, 210, 44) + `<text class="h" x="94" y="56" style="font-size:24px">Building now</text>`
    + building.map(([n, w], i) => `<text class="h" x="${94 + i * 256}" y="98" style="font-size:18px">${n}</text>` + lines(w, 94 + i * 256, 125, 22, 'style="font-size:15.5px"')).join('')),
  svg(M, y - 12, said, `<text class="h" x="22" y="46" style="font-size:22px">Building now</text>` + stacked));
