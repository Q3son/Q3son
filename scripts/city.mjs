// Closes the panel with a pixel drawing of Arequipa at night: the Misti, the sillar arches and a late robot.
// No dependencies: node scripts/city.mjs
import { writeFileSync } from 'node:fs';
import { C, svg } from './kit.mjs';

const P = 5, ROWS = 50;
const SKY = ['#020a3a', '#04104a', '#07175c', '#0b2070', '#122b86'];
const noise = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };

function scene(cols, mid) {
  const px = [];
  const dot = (x, y, w, h, fill) => px.push(`<path d="M${x * P} ${y * P}h${w * P}v${h * P}h${-w * P}z" fill="${fill}"/>`);
  const out = (s) => px.push(s);

  // Sky in flat bands, with a checkered row between one tone and the next.
  SKY.forEach((c, i) => {
    dot(0, i * 7, cols, i === 4 ? 14 : 7, c);
    if (i) out(`<path d="${Array.from({ length: Math.ceil(cols / 2) }, (_, k) => `M${k * 2 * P} ${(i * 7 - 1) * P}h${P}v${P}h${-P}z`).join('')}" fill="${c}"/>`);
  });
  for (let i = 0; i < cols * 0.32; i++) {
    const x = Math.floor(noise(i, 1) * cols), y = Math.floor(noise(i, 2) * 21);
    out(`<rect class="star" style="animation-delay:${(-noise(i, 3) * 5).toFixed(1)}s" x="${x * P}" y="${y * P}" width="${P}" height="${P}" fill="${i % 5 ? C.soft : C.yellow}"/>`);
  }
  const mx = Math.round(cols * 0.86);
  [[2, 5], [1, 7], [0, 9], [0, 9], [0, 9], [0, 9], [0, 9], [1, 7], [2, 5]].forEach(([o, w], i) => dot(mx - 4 + o, 4 + i, w, 1, '#ffe9b0'));
  dot(mx - 2, 6, 2, 2, '#f2cf80'); dot(mx + 1, 9, 2, 1, '#f2cf80'); dot(mx + 2, 5, 1, 1, '#f2cf80');

  // Chachani and Pichu Pichu behind, and the Misti cone in front, lit from the moon's side.
  const ridge = (x0, x1, base, amp, seed, fill) => {
    let d = '';
    for (let x = Math.max(0, x0); x < Math.min(cols, x1); x++) {
      const t = (x - x0) / (x1 - x0), y = Math.round(base - amp * Math.sin(Math.PI * t) - 2.2 * Math.sin(t * 19 + seed) - noise(x >> 1, seed));
      d += `M${x * P} ${y * P}h${P}V${41 * P}h${-P}z`;
    }
    out(`<path d="${d}" fill="${fill}"/>`);
  };
  ridge(-12, mid - 14, 34, 13, 2, '#1a2f8a');
  ridge(mid + 16, cols + 14, 36, 11, 5, '#1a2f8a');
  const shade = {};
  for (let y = 8; y < 41; y++) {
    const half = Math.round(4 + (y - 8) * 0.95 + ((y - 8) ** 2) * 0.026);
    for (let x = mid - half; x <= mid + half; x++) {
      if (x < 0 || x >= cols) continue;
      const lit = x > mid + Math.round((noise(3, y) - 0.5) * 4), snow = y < 13 + Math.round(noise(x, 9) * 5) - (Math.abs(x - mid) > 7 ? 1 : 0);
      const fill = snow ? (lit ? '#f4f6ff' : '#aab6f5') : lit ? ((x + y) % 7 === 0 ? '#5a6fe0' : '#4457c9') : ((x * 3 + y) % 11 === 0 ? '#3447b4' : '#2a3aa0');
      (shade[fill] ??= []).push([x, y]);
    }
  }
  for (const [fill, cells] of Object.entries(shade)) {
    let d = '', prev = null, run = 0;
    const flush = () => { if (prev) d += `M${prev[0] * P} ${prev[1] * P}h${run * P}v${P}h${-run * P}z`; };
    for (const [x, y] of cells) {
      if (prev && y === prev[1] && x === prev[0] + run) run++;
      else { flush(); prev = [x, y]; run = 1; }
    }
    flush();
    out(`<path d="${d}" fill="${fill}" shape-rendering="crispEdges"/>`);
  }

  // White sillar houses with arches; some windows switch on and off.
  let x = -2, i = 0;
  while (x < cols) {
    const w = 7 + Math.floor(noise(i, 11) * 7), h = 5 + Math.floor(noise(i, 12) * 6), top = 43 - h, tone = i % 3 === 1 ? '#c3cbf2' : i % 3 ? '#dfe4fb' : '#aeb9ee';
    if (Math.abs(x + w / 2 - mid) > 15) {
      dot(x, top, w, h, tone); dot(x, top - 1, w, 1, '#8f9dff'); dot(x + w - 1, top, 1, h, '#8d9be0');
      for (let k = x + 2; k + 2 < x + w; k += 4) {
        const glow = noise(k, 21) > 0.35;
        out(`<rect x="${k * P}" y="${(top + 2) * P}" width="${2 * P}" height="${2 * P}" fill="${C.ink}"/>`);
        if (glow) out(`<rect class="win" style="animation-delay:${(-noise(k, 22) * 14).toFixed(1)}s" x="${k * P}" y="${(top + 2) * P}" width="${2 * P}" height="${2 * P}" fill="${C.yellow}"/>`);
      }
    }
    x += w; i++;
  }
  // The cathedral: two towers and a row of arches.
  dot(mid - 15, 35, 31, 8, '#f4f6ff'); dot(mid - 15, 34, 31, 1, '#c3cbf2');
  for (let k = 0; k < 6; k++) { const a = mid - 10 + k * 4 - (k > 2 ? 0 : 1); dot(a, 38, 2, 5, '#1c2f9f'); dot(a, 37, 1, 1, '#1c2f9f'); dot(a + 1, 37, 1, 1, '#1c2f9f'); }
  for (const t of [mid - 14, mid + 9]) {
    dot(t, 27, 6, 16, '#f4f6ff'); dot(t + 5, 27, 1, 16, '#c3cbf2'); dot(t - 1, 32, 8, 1, '#c3cbf2'); dot(t - 1, 27, 8, 1, '#c3cbf2');
    dot(t + 1, 24, 4, 3, '#dfe4fb'); dot(t + 2, 21, 2, 3, '#c3cbf2'); dot(t + 2, 29, 2, 3, C.yellow); dot(t + 2, 35, 2, 3, '#1c2f9f');
  }

  // The street, with a minivan and a robot taking one more box to the belt.
  dot(0, 43, cols, 1, '#8f9dff'); dot(0, 44, cols, 6, '#0a1759');
  out(`<path d="${Array.from({ length: Math.ceil(cols / 8) }, (_, k) => `M${k * 8 * P} ${47 * P}h${4 * P}v${P}h${-4 * P}z`).join('')}" fill="#3a4bc4"/>`);
  const sprite = (rows, key) => rows.map((r, y) => [...r].map((c, sx) => (key[c] ? `<rect x="${sx * P}" y="${y * P}" width="${P + 0.3}" height="${P + 0.3}" fill="${key[c]}"/>` : '')).join('')).join('');
  const key = { w: '#f4f6ff', b: '#1c2f9f', y: C.yellow, k: '#020a3a', s: '#c3cbf2', r: '#ff5a4f', g: C.green, o: '#c98f0a' };
  const van = sprite(['.wwwwwwwwww...', '.wbbwbbwbbw..', '.wbbwbbwbbbw.', 'rwwwwwwwwwwww', 'ryyyyyyyyyyyy', '.wkkwwwwwkkww', '..kk.....kk..'], key);
  const bot = (legs) => sprite(['..r.....', '.www....', '.wkgw...', '.www.yyy', 'sssssyoy', '.sss.yyy', legs], key);
  out(`<g class="van"><g transform="translate(${-16 * P} ${41 * P})">${van}</g></g>`);
  out(`<g class="bot"><g transform="translate(${-10 * P} ${43 * P})"><g class="a">${bot('.k.k....')}</g><g class="b">${bot('..kk....')}</g></g></g>`);
  return px.join('');
}

function draw(W, cols, mid, big) {
  const H = ROWS * P + 52, span = (cols + 30) * P;
  const css = `.star{animation:tw 5s steps(2) infinite}.win{animation:win 14s steps(1) infinite}
.van{animation:drive 13s steps(${cols + 30}) infinite}.bot{animation:drive 34s steps(${cols + 30}) -14s infinite}
.a{animation:step .5s steps(1) infinite}.b{animation:step .5s steps(1) -.25s infinite}
@keyframes tw{50%{opacity:.25}}@keyframes win{0%,68%{opacity:1}69%,100%{opacity:.12}}@keyframes drive{to{transform:translateX(${span}px)}}@keyframes step{0%{opacity:1}50%,100%{opacity:0}}`;
  const body = `<svg width="${W}" height="${ROWS * P}" viewBox="0 0 ${cols * P} ${ROWS * P}" preserveAspectRatio="xMidYMin slice"><g shape-rendering="crispEdges">${scene(cols, mid)}</g></svg>`
    + `<text class="h" x="${big ? 34 : 22}" y="${ROWS * P + 33}" style="font-size:${big ? 18 : 16}px">Made in Arequipa, Peru</text>`
    + (big ? `<text x="${W - 34}" y="${ROWS * P + 33}" text-anchor="end" style="font-size:16px">Tell me what you need built</text>` : '');
  return svg(W, H, 'Pixel drawing of Arequipa at night: the Misti volcano, the cathedral and white stone houses. A minivan and a small robot carrying a box cross the street.', body, { bottom: true, css });
}
writeFileSync('img/panel/city.svg', draw(880, 176, 78, true));
writeFileSync('img/panel/city-m.svg', draw(390, 78, 36, false));
