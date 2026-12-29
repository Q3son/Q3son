// Draws the fixed modules of the control panel, each one in a wide and a phone size.
// No dependencies: node scripts/panel.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { C, STEP, belt, glyph, image, lamp, lines, measure, robot, svg } from './kit.mjs';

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
function button(w, h, label, { main, left, right, bx, small, phone, icon }) {
  const side = small ? 12 : phone ? 22 : 34, gap = small ? 3 : 7, l = left ? (side === 34 ? 26 : side) : gap, r = right ? side : gap, x = bx || l;
  const inner = `${bx ? belt(26, h, 44) : ''}<rect x="${x}" y="6" width="${w - x - r}" height="${h - 20}" rx="6" fill="${main ? C.yellow : C.plate}" stroke="${main ? C.yellow : C.edge}" stroke-width="2"/>`
    + (icon ? glyph(icon, (x + w - r) / 2 - measure(label, 'title', 17) / 2 - 5, h / 2 - 13, 19, { fill: main ? C.ink : C.paper }) : '')
    + `<text class="h" x="${(x + w - r) / 2 + (icon ? 13 : 0)}" y="${h / 2 + 2}" text-anchor="middle" style="font-size:${small ? 14 : 17}px;fill:${main ? C.ink : C.paper}">${label}</text>`;
  const s = svg(w, h, label, inner);
  const keep = [left && `M1.5 ${h}V0`, right && `M${w - 1.5} 0V${h}`].filter(Boolean).join('');
  return s.replace(/<path d="M1\.5 [^"]*" fill="none" stroke="#2a3aa8" stroke-width="3"\/>\n<\/svg>/, `${keep ? `<path d="${keep}" stroke="${C.edge}" stroke-width="3"/>` : ''}\n</svg>`);
}

const contact = [['Email me', 'mail'], ['Portfolio', 'globe'], ['CV', 'page'], ['LinkedIn', 'people']];
contact.forEach(([label, icon], i) => save(`contact-${i + 1}`,
  button(W / 4, 66, label, { icon, main: i === 0, left: i === 0, right: i === 3 }),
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

// The racks: what my projects run on.
const LIGHT = '.on{opacity:0;animation:on 12s linear infinite}@keyframes on{0%,9%,100%{opacity:0}2%,5%{opacity:1}}';
const said2 = (title, groups) => `${title}. ${groups.map(([g, , t]) => `${g}: ${t.map((e) => e[1]).join(', ')}`).join('. ')}`;

const core = [
  ['Web', 'Web', [['typescript', 'TypeScript'], ['react', 'React'], ['nextdotjs', 'Next.js'], ['astro', 'Astro'], ['threedotjs', 'Three.js'], ['tailwindcss', 'Tailwind']]],
  ['Mobile', 'Mobile', [['react', 'React Native'], ['expo', 'Expo'], ['kotlin', 'Kotlin'], ['jetpackcompose', 'Compose'], ['android', 'Android'], ['mediapipe', 'MediaPipe']]],
  ['Backend and AI', 'Backend, AI', [['nodedotjs', 'Node.js'], ['python', 'Python'], ['fastapi', 'FastAPI'], ['postgresql', 'PostgreSQL'], ['supabase', 'Supabase'], ['googlegemini', 'Gemini API']]],
  ['Industry and IoT', 'Industrial', [['ladder', 'CODESYS'], ['conveyor', 'Factory I/O'], ['cplusplus', 'C++'], ['espressif', 'ESP32'], ['raspberrypi', 'Raspberry Pi'], ['arduino', 'Arduino']]],
];
const more = [
  ['Front end', 'Front end', [['vuedotjs', 'Vue'], ['nuxt', 'Nuxt'], ['svelte', 'Svelte'], ['angular', 'Angular'], ['solid', 'SolidJS'], ['shadcnui', 'shadcn/ui'], ['tanstack', 'TanStack']]],
  ['Apps', 'Apps', [['swift', 'Swift'], ['flutter', 'Flutter'], ['capacitor', 'Capacitor'], ['ionic', 'Ionic'], ['webassembly', 'WebAssembly'], ['webgpu', 'WebGPU'], ['godotengine', 'Godot']]],
  ['Vision and data', 'Vision, data', [['opencv', 'OpenCV'], ['ultralytics', 'YOLO'], ['tensorflow', 'LiteRT'], ['pytorch', 'PyTorch'], ['scikitlearn', 'scikit-learn'], ['pandas', 'pandas'], ['jupyter', 'Jupyter']]],
  ['AI and models', 'AI, models', [['claude', 'Claude API'], ['modelcontextprotocol', 'MCP'], ['huggingface', 'Hugging Face'], ['ollama', 'Ollama'], ['mlflow', 'MLflow'], ['numpy', 'NumPy'], ['polars', 'Polars']]],
  ['Back end', 'Back end', [['go', 'Go'], ['rust', 'Rust'], ['django', 'Django'], ['nestjs', 'NestJS'], ['graphql', 'GraphQL'], ['firebase', 'Firebase'], ['mongodb', 'MongoDB']]],
  ['Databases', 'Databases', [['prisma', 'Prisma'], ['sqlite', 'SQLite'], ['neon', 'Neon'], ['turso', 'Turso'], ['appwrite', 'Appwrite'], ['convex', 'Convex'], ['mysql', 'MySQL']]],
  ['Cloud', 'Cloud', [['docker', 'Docker'], ['kubernetes', 'Kubernetes'], ['cloud', 'AWS'], ['vercel', 'Vercel'], ['railway', 'Railway'], ['githubactions', 'Actions'], ['turborepo', 'Turborepo']]],
  ['Hardware and 3D', 'Hardware, 3D', [['waves', 'LoRaWAN'], ['autodesk', 'Fusion 360'], ['cube', 'SolidWorks'], ['openscad', 'OpenSCAD'], ['freecad', 'FreeCAD'], ['bambulab', 'Bambu Lab'], ['blender', 'Blender']]],
];
const tile = ([icon, name], x, y, w, h, size, font, i, tint) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${C.plate}" stroke="${C.slot}" stroke-width="2"/>`
  + (tint ? `<rect class="on" style="animation-delay:${(i * 0.5 - 12).toFixed(1)}s" x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="none" stroke="${C.yellow}" stroke-width="2.5"/>` : '')
  + glyph(icon, x + w / 2, y + (h - size - font - 5) / 2, size, { tint })
  + (font ? `<text class="p" x="${x + w / 2}" y="${y + h - (h - size - font - 5) / 2 - 1}" text-anchor="middle" style="font-size:${font}px">${name}</text>` : '');

function shelf(id, title, note, groups, wide, phone, tint) {
  const label = said2(title, groups), per = groups[0][2].length, sx = 212, tw = (846 - sx - (per - 1) * 8) / per;
  const top = 96, H = Math.ceil((top + groups.length * (wide.h + 8) + 16) / 30) * 30;
  const pw = (346 - (phone.per - 1) * 6) / phone.per;
  let y = 82;
  const stack = groups.map(([g, , t], r) => {
    const out = `<text class="h" x="22" y="${y + 14}" style="font-size:16px">${g}</text>`
      + t.map((e, c) => tile(e, 22 + (c % phone.per) * (pw + 6), y + 25 + Math.floor(c / phone.per) * (phone.h + 6), pw, phone.h, phone.size, phone.font, r * per + c, tint)).join('');
    y += 25 + Math.ceil(per / phone.per) * (phone.h + 6) + 14;
    return out;
  }).join('');
  save(id,
    svg(W, H, label, belt(26, H, 44) + `<text class="h" x="94" y="50" style="font-size:24px">${title}</text><text x="94" y="76" style="font-size:16px">${note}</text>`
      + groups.map(([, g, t], r) => `<text class="h" x="94" y="${top + r * (wide.h + 8) + wide.h / 2 + 5}" style="font-size:15px">${g}</text>` + t.map((e, c) => tile(e, sx + c * (tw + 8), top + r * (wide.h + 8), tw, wide.h, wide.size, wide.font, r * per + c, tint)).join('')).join(''), { css: LIGHT }),
    svg(M, y, label, `<text class="h" x="22" y="40" style="font-size:22px">${title}</text><text x="22" y="64" style="font-size:15px">${note}</text>` + stack, { css: LIGHT }));
}
shelf('tools', 'What I work with', 'What my projects run on', core, { h: 74, size: 32, font: 14 }, { per: 3, h: 72, size: 30, font: 14 }, true);
shelf('toolbox', 'Also in my toolbox', 'I pick these up fast when a project needs them', more, { h: 56, size: 22, font: 12.5 }, { per: 4, h: 56, size: 21, font: 12 }, false);

const skills = [
  ['Web apps and internal tools', ['Booking, billing and tracking', 'systems that replace the', 'spreadsheet you outgrew.'], ['Booking, billing and tracking systems', 'that replace the spreadsheet you outgrew.']],
  ['AI agents you can audit', ['Assistants for WhatsApp or web', 'with written rules on anything', 'sensitive.'], ['Assistants for WhatsApp or the web, with', 'written rules on anything sensitive.']],
  ['Industrial and IoT systems', ['Sensors, controllers and the', 'software that turns readings', 'into decisions.'], ['Sensors, controllers and the software', 'that turns their readings into decisions.']],
];
const skillLabel = 'What I can build for you. ' + skills.map(([n, w]) => `${n}: ${w.join(' ')}`).join(' ');
save('skills',
  svg(W, 210, skillLabel, belt(26, 210, 44) + `<text class="h" x="94" y="54" style="font-size:24px">What I can build for you</text>`
    + skills.map(([n, w], i) => { const x = 94 + i * 256; return `<rect x="${x}" y="78" width="240" height="116" rx="6" fill="${C.plate}" stroke="${C.edge}" stroke-width="2"/><rect x="${x}" y="78" width="240" height="6" rx="3" fill="${C.yellow}"/><text class="h" x="${x + 14}" y="111" style="font-size:14.500px">${n}</text>` + lines(w, x + 14, 137, 20, 'style="font-size:14.5px"'); }).join('')),
  svg(M, 334, skillLabel, `<text class="h" x="22" y="42" style="font-size:22px">What I can build for you</text>`
    + skills.map(([n, , p], i) => { const y = 62 + i * 90; return `<rect x="22" y="${y}" width="346" height="80" rx="6" fill="${C.plate}" stroke="${C.edge}" stroke-width="2"/><rect x="22" y="${y}" width="6" height="80" rx="3" fill="${C.yellow}"/><text class="h" x="40" y="${y + 25}" style="font-size:16px">${n}</text>` + lines(p, 40, y + 47, 20, 'style="font-size:15px"'); }).join('')));

// Trophy case, in pixels. g and d are the metal, w the shine.
const ART = {
  cup: ['..ggggggg..', 'gggwgggdggg', 'g.gwgggdg.g', 'g.gwgggdg.g', '.ggwgggdgg.', '...ggggd...', '....ggd....', '.....g.....', '.....d.....', '...ggggd...', '..bbbbbbb..'],
  chip: ['..g..g..g..', '.ggggggggg.', '.gbbbbbbbg.', 'ggbwbbbwbgg', '.gbbwbbbbg.', '.gbbbwbbbg.', 'ggbbwbbbbgg', '.gbwbwwwbg.', '.gbbbbbbbg.', '.ggggggggg.', '..g..g..g..'],
  book: ['...........', '.ggggdgggg.', 'gwwwwdwwwwg', 'gwbbwdwbbwg', 'gwwwwdwwwwg', 'gwbbwdwbbwg', 'gwwwwdwwwwg', 'gwbbwdwbbwg', 'gwwwwdwwwwg', '.ggggdgggg.', '.....d.....'],
};
const METAL = { gold: { g: '#ffc21a', d: '#c98f0a', w: '#fff1c2', b: '#2a3aa8' }, silver: { g: '#c3cbf2', d: '#8391d6', w: '#ffffff', b: '#2a3aa8' }, blue: { g: '#8f9dff', d: '#5468e0', w: '#f4f6ff', b: '#14238a' } };
const pixels = (art, metal, x, y, p) => `<g shape-rendering="crispEdges">${ART[art].map((r, j) => [...r].map((c, i) => (METAL[metal][c] ? `<rect x="${x + i * p}" y="${y + j * p}" width="${p}" height="${p}" fill="${METAL[metal][c]}"/>` : '')).join('')).join('')}</g>`;
const wins = [
  ['cup', 'gold', 'First place', ['Innovathon', 'Mollendo 2026']],
  ['cup', 'gold', 'First place', ['Mec-Hackathon', 'PERUMEC 2026']],
  ['cup', 'gold', 'First place', ['Cuscontest 2026', 'Elite category']],
  ['cup', 'gold', 'First place', ['Wichariy 2026', 'with Anovum']],
  ['cup', 'gold', 'First place', ['GreenTech Challenge', 'with NextTrip, 2025']],
  ['cup', 'silver', 'Second place', ['Hackatón IDEA', '2026, with NEXO+']],
  ['chip', 'blue', '378 of 8,682', ['IEEEXtreme 20.0', 'competing alone']],
  ['book', 'blue', 'Harvard alumni', ['Aspire Leadership', 'Program']],
];
const winLabel = 'Trophy case. ' + wins.map(([, , a, b]) => `${a}: ${b.join(' ')}`).join('. ');
// Every cup hops when its turn comes, a glint crosses the metal and two sparks pop beside it.
const SHOW = `.t{animation:hop 8s ease-out infinite}.glint{animation:glint 8s linear infinite}.sp{opacity:0;animation:spark 8s steps(1) infinite}
@keyframes hop{0%,9%,100%{transform:none}2.5%{transform:translateY(-9px)}5%{transform:none}7%{transform:translateY(-3px)}}
@keyframes glint{0%,3%{transform:translateX(-50px)}13%,100%{transform:translateX(80px)}}
@keyframes spark{0%,100%{opacity:0}4%{opacity:1}7%{opacity:0}10%{opacity:1}14%{opacity:0}}
.walk{animation:walk 26s linear -9s infinite}@keyframes walk{to{transform:translateX(var(--go))}}${STEP}`;
const spark = (x, y, p, wait) => `<path class="sp" style="animation-delay:${wait}s" d="M${x} ${y - p}h${p}v${p}h${p}v${p}h${-p}v${p}h${-p}v${-p}h${-p}v${-p}h${p}z" fill="#fff1c2" shape-rendering="crispEdges"/>`;
const win = ([art, metal, a, b], i, x, y, w, h, fs) => {
  const px = x + w / 2 - 27.5, py = y + 16, wait = i - 8;
  const shape = ART[art].map((r, j) => [...r].map((c, n) => (c === '.' || (art === 'cup' && c === 'b') ? '' : `M${px + n * 5} ${py + j * 5}h5v5h-5z`)).join('')).join('');
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${C.plate}" stroke="${metal === 'gold' ? '#8a6d1f' : C.edge}" stroke-width="2"/>`
    + `<clipPath id="k${i}"><path d="${shape}"/></clipPath><g class="t" style="animation-delay:${wait}s">${pixels(art, metal, px, py, 5)}<g clip-path="url(#k${i})"><path class="glint" style="animation-delay:${wait}s" d="M${px} ${py}h12l-20 55h-12z" fill="#fff" fill-opacity=".75"/></g></g>`
    + spark(px - 18, py + 12, 4, wait) + spark(px + 68, py + 26, 4, wait + 0.3) + spark(px + 60, py - 2, 3, wait + 0.6)
    + `<text class="h" x="${x + w / 2}" y="${y + 97}" text-anchor="middle" style="font-size:${fs + 1.5}px;fill:${metal === 'gold' ? C.yellow : C.paper}">${a}</text>`
    + b.map((t, k) => `<text x="${x + w / 2}" y="${y + 117 + k * 18}" text-anchor="middle" style="font-size:${fs}px">${t}</text>`).join('');
};
// The robot walks along the top of the case, bringing the next cup.
const walker = (from, to, ground) => `<svg x="${from}" y="${ground - 32}" width="${to - from}" height="32" overflow="hidden"><g class="walk" style="--go:${to - from + 40}px"><g transform="translate(-36 4)">${robot(4, 'cup')}</g></g></svg>`;
save('wins',
  svg(W, 420, winLabel, belt(26, 420, 44) + `<text class="h" x="94" y="54" style="font-size:24px">Trophy case</text>` + walker(270, 846, 77)
    + wins.map((e, i) => win(e, i, 94 + (i % 4) * 190.7, 78 + Math.floor(i / 4) * 164, 180, 152, 14.5)).join(''), { css: SHOW }),
  svg(M, 726, winLabel, `<text class="h" x="22" y="42" style="font-size:22px">Trophy case</text>` + walker(170, 368, 61)
    + wins.map((e, i) => win(e, i, 22 + (i % 2) * 177, 62 + Math.floor(i / 2) * 163, 169, 153, 15)).join(''), { css: SHOW }));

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
