// Draws the fixed modules of the control panel, each one in a wide and a phone size.
// No dependencies: node scripts/panel.mjs
import { readFileSync, writeFileSync } from 'node:fs';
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

save('more',
  svg(W, 90, 'More projects', belt(26, 90, 44) + `<text class="h" x="94" y="60" style="font-size:24px">More projects</text>`),
  svg(M, 58, 'More projects', `<text class="h" x="22" y="42" style="font-size:22px">More projects</text>`));

// Two projects have no public screens, so they get a drawing of what they do. Both scenes are 400 x 225.
const vest = () => {
  // The vest has a 3 x 3 matrix of motors: the closer the obstacle, the stronger they shake.
  let motors = '';
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    motors += `<circle cx="${84 + c * 36}" cy="${84 + r * 36}" r="12" fill="${C.slot}"/><circle class="m" style="animation-delay:${(2 - c) * 0.35 - 6}s" cx="${84 + c * 36}" cy="${84 + r * 36}" r="12" fill="${C.yellow}"/>`;
  }
  const waves = [0, 1, 2].map((i) => `<path class="s" style="animation-delay:${i * 0.6 - 3}s" d="M192 96a32 32 0 0 1 0 48" fill="none" stroke="${C.blue}" stroke-width="5" stroke-linecap="round"/>`).join('');
  return `<rect width="400" height="225" fill="#00135f"/><path d="M58 30h34a29 22 0 0 0 56 0h34l12 34a40 40 0 0 0-6 30v112H52V94a40 40 0 0 0-6-30z" fill="#1c2f9f" stroke="${C.blue}" stroke-width="3" stroke-linejoin="round"/>${motors}${waves}`
    + `<g class="o"><rect x="316" y="40" width="44" height="166" rx="4" fill="#c3cbf2"/><path d="M316 82h44M316 124h44M316 166h44M338 40v42M338 124v42" stroke="#00135f" stroke-width="3"/></g><path d="M0 206h400" stroke="${C.edge}" stroke-width="4"/>`;
};
const van = () => `<rect width="400" height="225" fill="#00135f"/><path d="M0 176h400v49H0z" fill="${C.panel}"/><g class="road" stroke="${C.yellow}" stroke-width="5"><path d="M-80 201h600" stroke-dasharray="44 36"/></g>`
  + `<g class="van"><path d="M70 160V74q0-22 22-22h150q14 0 24 12l34 42 28 8q12 4 12 16v30z" fill="${C.paper}"/><path d="M84 66h46v40H84zM140 66h50v40h-50zM200 66h38q7 0 12 6l27 34h-77z" fill="#1c2f9f"/><path d="M70 122h262" stroke="${C.yellow}" stroke-width="7"/><path d="M195 66v94" stroke="#c3cbf2" stroke-width="3"/><rect x="322" y="130" width="18" height="12" rx="3" fill="${C.yellow}"/></g>`
  + [118, 282].map((x) => `<circle cx="${x}" cy="162" r="25" fill="${C.ink}"/><circle cx="${x}" cy="162" r="13" fill="#c3cbf2"/><g class="wheel" style="transform-origin:${x}px 162px"><path d="M${x} 151v22M${x - 11} 162h22" stroke="${C.ink}" stroke-width="4"/></g>`).join('');
const MOTION = `.m{opacity:.15;animation:buzz 6s ease-in-out infinite}.s{opacity:0;animation:wave 1.8s linear infinite}.o{animation:near 6s ease-in-out infinite}
@keyframes buzz{0%,100%{opacity:.12}50%{opacity:1}}@keyframes wave{0%{opacity:0;transform:none}20%{opacity:1}100%{opacity:0;transform:translateX(74px)}}@keyframes near{50%{transform:translateX(-42px)}}
.road{animation:road .9s linear infinite}.wheel{animation:spin 1.2s linear infinite}.van{animation:bob .9s ease-in-out infinite}
@keyframes road{to{transform:translateX(-80px)}}@keyframes spin{to{transform:rotate(360deg)}}@keyframes bob{50%{transform:translateY(-1.5px)}}`;

const photo = (id) => () => `<image href="${image(`img/${id}.webp`)}" width="400" height="225"/>`;
const cards = [
  ['rikuy', 'Rikuy Lab', photo('rikuy'), ['Holographic science lab with an AI tutor', 'for schools without a laboratory.'], ['Holographic', 'science lab']],
  ['ticketstorm', 'TicketStorm', photo('ticketstorm'), ['Shows step by step how C++17 threads', 'compete for the same tickets.'], ['C++ threads,', 'step by step']],
  ['minivans', 'Minivan fleet control', van, ['Payments, expenses and maintenance', 'of each van by license plate.'], ['Costs and care', 'by plate']],
  ['batvision', 'BatVision', vest, ['Vest that turns distance into vibration', 'for people with visual impairment.'], ['Vest that turns', 'space into touch']],
];
cards.forEach(([id, name, scene, wide, phone], i) => {
  const left = i % 2 === 0, label = `${name}. ${wide.join(' ')}`;
  const pic = (px, py, w, h) => `<svg x="${px}" y="${py}" width="${w}" height="${h}" viewBox="0 0 400 225" preserveAspectRatio="xMidYMid slice">${scene()}</svg><rect x="${px}" y="${py}" width="${w}" height="${h}" rx="4" fill="none" stroke="${C.edge}" stroke-width="3"/>`;
  const frame = (w, h, l) => `<path d="M${l ? 1.5 : w - 1.5} 0V${h}" stroke="${C.edge}" stroke-width="3"/>`;
  const f = left ? 94 : 7, fw = left ? 339 : 399;
  save(id,
    svg(W / 2, 300, label, (left ? belt(26, 300, 44) : '') + pic(f, 8, fw, 192)
      + `<text class="h" x="${f}" y="230" style="font-size:20px">${name}</text>` + lines(wide, f, 255, 21, 'style="font-size:15.5px"') + frame(W / 2, 300, left), { side: true, css: MOTION }),
    svg(M / 2, 196, label, pic(left ? 22 : 5, 6, 168, 98)
      + `<text class="h" x="${left ? 22 : 5}" y="128" style="font-size:${name.length > 14 ? 14 : 16}px">${name}</text>` + lines(phone, left ? 22 : 5, 148, 18, 'style="font-size:14px"') + frame(M / 2, 196, left), { side: true, css: MOTION }));
});

// The rack: what I work with, grouped by the kind of work.
const ICONS = JSON.parse(readFileSync(new URL('icons.json', import.meta.url), 'utf8'));
const rack = [
  ['Web', [['typescript', 'TypeScript'], ['react', 'React'], ['nextdotjs', 'Next.js'], ['astro', 'Astro'], ['threedotjs', 'Three.js'], ['tailwindcss', 'Tailwind']]],
  ['Mobile', [['react', 'React Native'], ['expo', 'Expo'], ['kotlin', 'Kotlin'], ['android', 'Android'], ['mediapipe', 'MediaPipe'], ['sqlite', 'SQLite']]],
  ['Backend and AI', [['nodedotjs', 'Node.js'], ['python', 'Python'], ['fastapi', 'FastAPI'], ['postgresql', 'PostgreSQL'], ['supabase', 'Supabase'], ['googlegemini', 'Gemini API']]],
  ['Industry and IoT', [['ladder', 'CODESYS'], ['conveyor', 'Factory I/O'], ['cplusplus', 'C++'], ['espressif', 'ESP32'], ['raspberrypi', 'Raspberry Pi'], ['arduino', 'Arduino']]],
  ['Tools', [['git', 'Git'], ['githubactions', 'Actions'], ['vitest', 'Vitest'], ['vite', 'Vite'], ['blender', 'Blender'], ['docker', 'Docker']]],
];
const tile = ([icon, name], x, y, w, h, i) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${C.plate}" stroke="${C.slot}" stroke-width="2"/>`
  + `<rect class="on" style="animation-delay:${(i * 0.4 - 12).toFixed(1)}s" x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="none" stroke="${C.yellow}" stroke-width="2.5"/>`
  + `<path d="${ICONS[icon]}" fill="${C.paper}" transform="translate(${x + w / 2 - 14} ${y + 13})scale(1.1667)"/>`
  + `<text class="p" x="${x + w / 2}" y="${y + h - 12}" text-anchor="middle" style="font-size:14px">${name}</text>`;
const LIGHT = '.on{opacity:0;animation:on 12s linear infinite}@keyframes on{0%,9%,100%{opacity:0}2%,5%{opacity:1}}';
const tools = `What I work with. ${rack.map(([g, t]) => `${g}: ${t.map((e) => e[1]).join(', ')}`).join('. ')}`;
const SHORT = { 'Backend and AI': 'Backend, AI', 'Industry and IoT': 'Industrial' };
const tw = 98, th = 70, sx = 846 - 6 * tw - 5 * 8;
let row = 62;
const phoneRack = rack.map(([g, t], r) => {
  const out = `<text class="h" x="22" y="${row + 16}" style="font-size:17px">${g}</text>` + t.map((e, c) => tile(e, 22 + (c % 3) * 117.5, row + 28 + Math.floor(c / 3) * 78, 111, 70, r * 6 + c)).join('');
  row += 28 + 156 + 16;
  return out;
}).join('');
save('tools',
  svg(W, 480, tools, belt(26, 480, 44) + `<text class="h" x="94" y="56" style="font-size:24px">What I work with</text>`
    + rack.map(([g, t], r) => `<text class="h" x="94" y="${80 + r * 78 + 41}" style="font-size:16px">${SHORT[g] ?? g}</text>` + t.map((e, c) => tile(e, sx + c * (tw + 8), 80 + r * 78, tw, th, r * 6 + c)).join('')).join(''), { css: LIGHT }),
  svg(M, row, tools, `<text class="h" x="22" y="42" style="font-size:22px">What I work with</text>` + phoneRack, { css: LIGHT }));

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
