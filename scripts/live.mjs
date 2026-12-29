// Draws the live modules: the readouts and the robot that places my last year of contributions.
// No dependencies: GITHUB_TOKEN=... node scripts/live.mjs <login> <out dir>
import { readFileSync, writeFileSync } from 'node:fs';
import { C, belt, glyph, svg } from './kit.mjs';

const [login, dir, sample] = process.argv.slice(2);
const REPOS = ['Concurso_PLC', 'rikuy-lab', 'ticketstorm', 'minivanes-control', 'BatVision', 'Q3son.github.io'];
const MARKUP = ['HTML', 'CSS'];
// GitHub reads the PLC sources (.st, IEC 61131-3 Structured Text) as Smalltalk.
const NAMES = { Smalltalk: 'PLC (ST)' };
const query = `query($login:String!){user(login:$login){createdAt
  merged:pullRequests(states:MERGED){totalCount}
  worked:repositoriesContributedTo(contributionTypes:[COMMIT,PULL_REQUEST],includeUserRepositories:true){totalCount}
  contributionsCollection{totalCommitContributions contributionCalendar{
  totalContributions weeks{contributionDays{contributionCount contributionLevel weekday date}}}}
  ${REPOS.map((r, i) => `r${i}:repository(name:"${r}"){languages(first:20){edges{size node{name}}}}`).join(' ')}}}`;

async function load() {
  if (sample) return JSON.parse(readFileSync(sample, 'utf8'));
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${process.env.GITHUB_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables: { login } }),
  });
  const body = await res.json();
  if (!res.ok || !body.data?.user) throw new Error(JSON.stringify(body.errors ?? body));
  return body.data.user;
}

const LEVEL = { FIRST_QUARTILE: '#5468e0', SECOND_QUARTILE: '#9aa8ff', THIRD_QUARTILE: '#ffe08a', FOURTH_QUARTILE: '#ffc21a' };

function floor(cal, W, X, right, weeks, bottomBelt) {
  const step = (W - X - right) / weeks.length, cell = step * 0.8, Y = 128, h = Math.round(Y + 7 * step + 28);
  const span = weeks.length * step, loop = 18, travel = 0.94, slot = 58;
  let empty = '', filled = '';
  weeks.forEach((wk, i) => {
    const x = (X + i * step).toFixed(1);
    let col = '';
    for (const d of wk.contributionDays) {
      const y = (Y + d.weekday * step).toFixed(1), box = `<rect x="${x}" y="${y}" width="${cell.toFixed(1)}" height="${cell.toFixed(1)}" rx="2"`;
      empty += `${box}/>`;
      if (LEVEL[d.contributionLevel]) col += `${box} fill="${LEVEL[d.contributionLevel]}"/>`;
    }
    const at = (i / weeks.length) * travel * loop;
    if (col) filled += `<g class="w" style="animation-delay:${(at - loop).toFixed(2)}s">${col}</g>`;
  });
  let parts = '';
  for (let i = -4; i * slot / 4 < span + slot; i++) parts += `<rect x="${(X + i * slot / 4).toFixed(1)}" y="70" width="8" height="8" rx="1.5"${i & 3 ? '' : ` fill="${C.yellow}"`}/>`;
  const n = weeks.flatMap((w) => w.contributionDays).reduce((s, d) => s + d.contributionCount, 0);
  const title = weeks.length === cal.weeks.length ? `${cal.totalContributions.toLocaleString('en-US')} contributions in the last year` : `${n.toLocaleString('en-US')} contributions in ${weeks.length} weeks`;
  const mid = X + cell / 2;
  const css = `.w{animation:drop ${loop}s linear infinite}.arm{animation:go ${loop}s linear infinite}
.grip{animation:dip ${(loop * travel / weeks.length).toFixed(3)}s ease-in-out infinite}.feed{animation:feed 3.2s linear infinite}
@keyframes drop{0%{transform:translateY(-34px);opacity:0}.6%{opacity:1}2.4%,98.6%{transform:none;opacity:1}100%{opacity:0}}
@keyframes go{0%,100%{transform:none}${travel * 100}%,97%{transform:translateX(${(span - step).toFixed(1)}px)}}
@keyframes dip{50%{transform:translateY(5px)}}@keyframes feed{to{transform:translateX(${slot}px)}}`;
  const body = (bottomBelt ? belt(26, 82, 44) : '')
    + `<text class="h" x="${X}" y="46" style="font-size:${W > 500 ? 24 : 21}px">${title}</text>`
    + `<clipPath id="b"><rect x="${bottomBelt ? 26 : X}" y="60" width="${W - right - (bottomBelt ? 26 : X)}" height="24"/></clipPath><g clip-path="url(#b)"><g class="feed" fill="${C.blue}">${parts}</g></g>`
    + `<rect x="${bottomBelt ? 26 : X}" y="78" width="${W - right - (bottomBelt ? 26 : X)}" height="4" fill="${C.edge}"/>`
    + `<g fill="${C.slot}">${empty}</g>${filled}`
    + `<g class="arm"><rect x="${mid - 13}" y="66" width="26" height="17" rx="2" fill="${C.yellow}"/><g class="grip"><rect x="${mid - 2.5}" y="83" width="5" height="17" fill="${C.yellow}"/><path d="M${mid - 9} 110v-10h18v10" fill="none" stroke="${C.yellow}" stroke-width="3.5"/></g></g>`;
  return svg(W, h, title, body, { css });
}

function readouts(user, W, X, right) {
  const days = user.contributionsCollection.contributionCalendar.weeks.flatMap((w) => w.contributionDays);
  const month = days.slice(-30).reduce((s, d) => s + d.contributionCount, 0);
  const size = {};
  REPOS.forEach((_, i) => user[`r${i}`]?.languages.edges.filter((e) => !MARKUP.includes(e.node.name)).forEach((e) => { const name = NAMES[e.node.name] ?? e.node.name; size[name] = (size[name] ?? 0) + e.size; }));
  const all = Object.values(size).reduce((a, b) => a + b, 0);
  const top = Object.entries(size).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => [k, v / all]);
  const rest = 1 - top.reduce((s, [, v]) => s + v, 0);
  if (rest > 0.005) top.push(['Other', rest]);

  const wide = W > 500, w = W - X - right, gap = 14;
  const dials = [[String(month), 'contributions in 30 days'], ['378', 'of 8,682 teams, IEEEXtreme'], ['4', 'first places in 2026']];
  const cw = wide ? (w - gap * 2) / 3 : w, ch = wide ? 98 : 54;
  let out = `<text class="h" x="${X}" y="${wide ? 52 : 44}" style="font-size:${wide ? 24 : 22}px">Readouts</text>`;
  dials.forEach(([n, t], i) => {
    const x = wide ? X + i * (cw + gap) : X, y = wide ? 74 : 62 + i * (ch + 10);
    out += `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="6" fill="${C.plate}" stroke="${C.edge}" stroke-width="2"/>`
      + `<text class="h" x="${x + 16}" y="${y + (wide ? 47 : 36)}" style="font-size:${wide ? 36 : 27}px;fill:${C.yellow}">${n}</text>`
      + `<text x="${x + (wide ? 16 : 88)}" y="${y + (wide ? 78 : 33)}" style="font-size:16px">${t}</text>`;
  });
  // Second plate: what GitHub itself counts.
  const hub = [[user.merged.totalCount, 'pull requests merged'], [user.contributionsCollection.totalCommitContributions, 'commits in a year'], [user.worked.totalCount, 'repositories worked on'], [user.createdAt.slice(0, 4), 'on GitHub since']];
  const hy = wide ? 186 : 258, hh = wide ? 84 : 176;
  out += `<rect x="${X}" y="${hy}" width="${w}" height="${hh}" rx="6" fill="${C.plate}" stroke="${C.edge}" stroke-width="2"/>` + glyph('github', wide ? X + 44 : X + 34, wide ? hy + 20 : hy + 14, wide ? 44 : 34)
    + (wide ? '' : `<text class="h" x="${X + 62}" y="${hy + 38}" style="font-size:18px">On GitHub</text>`);
  hub.forEach(([n, t], i) => {
    const x = wide ? X + 96 + i * 166 : X + 16 + (i % 2) * 168, y = wide ? hy + 40 : hy + 84 + Math.floor(i / 2) * 58;
    out += `<text class="h" x="${x}" y="${y}" style="font-size:25px">${n}</text><text x="${x}" y="${y + 23}" style="font-size:14px">${t}</text>`;
  });
  const tone = [C.yellow, C.blue, '#5468e0', C.paper, '#ffe08a', '#3a4bc4'];
  let y = wide ? 304 : 466, x = X;
  out += `<text class="p" x="${X}" y="${y}" style="font-size:16px">${wide ? 'Programming languages in the public projects above' : 'Languages in the projects above'}</text>`;
  top.forEach(([, v], i) => { out += `<rect x="${x.toFixed(1)}" y="${y + 14}" width="${Math.max(v * w - 2, 1).toFixed(1)}" height="14" fill="${tone[i]}"/>`; x += v * w; });
  const per = wide ? 5 : 2;
  top.forEach(([k, v], i) => {
    const lx = X + (i % per) * (w / per), ly = y + 54 + Math.floor(i / per) * 25;
    out += `<rect x="${lx}" y="${ly - 10}" width="10" height="10" fill="${tone[i]}"/><text x="${lx + 16}" y="${ly}" style="font-size:15px">${k} ${Math.round(v * 100)}%</text>`;
  });
  const h = Math.ceil((y + 54 + (Math.ceil(top.length / per) - 1) * 25 + 20) / 30) * 30;
  const label = `${hub.map((d) => d.join(' ')).join('. ')}. ${dials.map((d) => d.join(' ')).join('. ')}. Languages: ${top.map(([k, v]) => `${k} ${Math.round(v * 100)}%`).join(', ')}`;
  return svg(W, h, label, (wide ? belt(26, h, 44) : '') + out);
}

const user = await load(), cal = user.contributionsCollection.contributionCalendar;
writeFileSync(`${dir}/readouts.svg`, readouts(user, 880, 94, 34));
writeFileSync(`${dir}/readouts-m.svg`, readouts(user, 390, 22, 22));
writeFileSync(`${dir}/floor.svg`, floor(cal, 880, 94, 34, cal.weeks, true));
writeFileSync(`${dir}/floor-m.svg`, floor(cal, 390, 22, 22, cal.weeks.slice(-26), false));
