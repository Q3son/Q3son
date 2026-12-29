// Shared pieces of the control panel: lettering, frame, lamps and the conveyor that crosses every module.
import { readFileSync } from 'node:fs';

const b64 = (p) => readFileSync(new URL(p, import.meta.url)).toString('base64');
// Archivo (SIL Open Font License) as outlines, so the lettering never waits for a font to load.
const GLYPHS = JSON.parse(readFileSync(new URL('glyphs.json', import.meta.url), 'utf8'));

export const C = {
  panel: '#020a3a', plate: '#0a1759', edge: '#2a3aa8', slot: '#14238a',
  paper: '#f4f6ff', soft: '#c3cbf2', yellow: '#ffc21a', blue: '#8f9dff', green: '#4fd68a', ink: '#0c1238',
};
const ICONS = JSON.parse(readFileSync(new URL('icons.json', import.meta.url), 'utf8'));
// An icon centred on x; tint uses the brand colour when it reads well on the panel.
export const glyph = (icon, x, y, size, { tint, fill } = {}) =>
  `<path d="${ICONS[icon][0]}" fill="${fill ?? ((tint && ICONS[icon][1]) || C.paper)}" transform="translate(${x - size / 2} ${y})scale(${(size / 24).toFixed(4)})"/>`;

// The house robot, 8 x 7 pixels, carrying a box or a cup. It walks with the .a and .b frames.
const LOAD = { box: ['   ', '   ', '   ', 'yyy', 'yoy', 'yyy'], cup: ['   ', '   ', 'yyy', 'yyo', '.y.', 'yyy'] };
export function robot(p, load = 'box') {
  const key = { w: '#f4f6ff', k: '#020a3a', s: '#c3cbf2', r: '#ff5a4f', g: C.green, y: C.yellow, o: '#c98f0a' };
  const body = ['..r..', '.www.', '.wkgw', '.www.', 'sssss', '.sss.'].map((r, i) => r + LOAD[load][i]);
  const frame = (legs) => [...body, legs].map((r, y) => [...r].map((c, x) => (key[c] ? `<rect x="${x * p}" y="${y * p}" width="${p + 0.3}" height="${p + 0.3}" fill="${key[c]}"/>` : '')).join('')).join('');
  return `<g class="a">${frame('.k.k....')}</g><g class="b">${frame('..kk....')}</g>`;
}
export const STEP = '.a{animation:step .5s steps(1) infinite}.b{animation:step .5s steps(1) -.25s infinite}@keyframes step{0%{opacity:1}50%,100%{opacity:0}}';

export const image = (p) => `data:image/webp;base64,${b64('../' + p)}`;
export const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

export const measure = (s, face, size) => [...s].reduce((n, c) => n + GLYPHS[face][c][0], 0) * size / 1000;

export const lines = (rows, x, y, step, attrs = '') =>
  rows.map((r, i) => `<text x="${x}" y="${y + i * step}" ${attrs}>${esc(r)}</text>`).join('');

export const lamp = (x, y, color) =>
  `<circle cx="${x}" cy="${y}" r="9" fill="${C.slot}"/><circle class="lamp" cx="${x}" cy="${y}" r="5.5" fill="${color}"/>`;

// Turns every <text> into shapes. Class h is the title cut; p is the bright body colour.
function outlines(body) {
  const used = new Map();
  const drawn = body.replace(/<text ([^>]*)>([^<]*)<\/text>/g, (_, attrs, raw) => {
    const get = (re, or) => attrs.match(re)?.[1] ?? or;
    const cls = get(/class="(\w)"/), face = cls === 'h' ? 'title' : 'text';
    const size = +get(/font-size:([\d.]+)px/, 17), fill = get(/fill:(#\w+)/, cls ? C.paper : C.soft);
    const chars = [...raw.replace(/&lt;/g, '<').replace(/&quot;/g, '"').replace(/&amp;/g, '&')];
    const k = size / 1000, width = chars.reduce((n, c) => n + GLYPHS[face][c][0], 0) * k;
    const anchor = get(/text-anchor="(\w+)"/), shift = anchor === 'end' ? width : anchor === 'middle' ? width / 2 : 0;
    let x = 0, out = '';
    for (const c of chars) {
      const id = `${face === 'title' ? 'h' : 't'}${c.codePointAt(0)}`, [adv, d] = GLYPHS[face][c];
      if (d) { used.set(id, d); out += `<use href="#${id}" x="${x}"/>`; }
      x += adv;
    }
    return `<g fill="${fill}" transform="translate(${(+get(/\bx="([\d.]+)"/) - shift).toFixed(2)} ${get(/\by="([\d.]+)"/)})scale(${k})">${out}</g>`;
  });
  return `<defs>${[...used].map(([id, d]) => `<path id="${id}" d="${d}"/>`).join('')}</defs>${drawn}`;
}

// A vertical stretch of conveyor. Parts move one slot per loop, so every module lines up with the next.
export function belt(x, h, w) {
  const slot = 30, s = 18;
  let parts = '';
  for (let y = -slot * 4, i = 0; y < h + slot; y += slot, i++) {
    parts += `<rect x="${(w - s) / 2}" y="${y + (slot - s) / 2}" width="${s}" height="${s}" rx="2"${i % 4 ? '' : ` fill="${C.yellow}"`}/>`;
  }
  return `<rect x="${x}" width="${w}" height="${h}" fill="${C.slot}"/><svg x="${x}" width="${w}" height="${h}" overflow="hidden"><g class="belt" fill="${C.blue}">${parts}</g></svg>`
    + `<path d="M${x} 0v${h}M${x + w} 0v${h}" stroke="${C.edge}" stroke-width="3"/><rect x="${x}" width="${w}" height="5" fill="${C.edge}"/>`;
}

export function svg(w, h, label, body, { top = false, bottom = false, side = false, css = '' } = {}) {
  const r = 14, a = top ? r : 0, b = bottom ? r : 0;
  const outline = (i) => `M${i} ${h - b}V${a}${top ? `Q${i} ${i} ${a} ${i}H${w - a}Q${w - i} ${i} ${w - i} ${a}` : `M${w - i} 0`}V${h - b}`
    + (bottom ? `Q${w - i} ${h - i} ${w - b} ${h - i}H${b}Q${i} ${h - i} ${i} ${h - b}` : '');
  const clip = `<clipPath id="c"><path d="M0 ${a}Q0 0 ${a} 0H${w - a}Q${w} 0 ${w} ${a}V${h - b}Q${w} ${h} ${w - b} ${h}H${b}Q0 ${h} 0 ${h - b}Z"/></clipPath>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">
<style>
.belt{animation:run 7s linear infinite}
.lamp{animation:glow 3s ease-in-out infinite}
@keyframes run{to{transform:translateY(120px)}}
@keyframes glow{50%{opacity:.75}}
${css}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
${top || bottom ? clip : ''}<g${top || bottom ? ' clip-path="url(#c)"' : ''}><rect width="${w}" height="${h}" fill="${C.panel}" shape-rendering="crispEdges"/>${outlines(body)}</g>
${side ? '' : `<path d="${outline(1.5)}" fill="none" stroke="${C.edge}" stroke-width="3"/>`}
</svg>
`;
}
