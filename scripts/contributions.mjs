// Draws my last year of GitHub contributions as a gantry robot placing one week at a time.
// Uses the GitHub GraphQL API. No dependencies: GITHUB_TOKEN=... node scripts/contributions.mjs <login> <out.svg>
import { writeFileSync } from 'node:fs';

const [login, out] = process.argv.slice(2);
const query = `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{
  totalContributions weeks{contributionDays{contributionCount contributionLevel weekday date}}}}}}`;

async function calendar() {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${process.env.GITHUB_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables: { login } }),
  });
  const body = await res.json();
  if (!res.ok || body.errors) throw new Error(JSON.stringify(body.errors ?? body));
  return body.data.user.contributionsCollection.contributionCalendar;
}

const LEVEL = { FIRST_QUARTILE: '#5468e0', SECOND_QUARTILE: '#9aa8ff', THIRD_QUARTILE: '#ffe08a', FOURTH_QUARTILE: '#ffc21a' };
const STEP = 14.5, CELL = 11.5, X = 32, Y = 118, BELT = 58, LOOP = 18, TRAVEL = 0.94;

export function draw(cal) {
  const weeks = cal.weeks, w = X * 2 + weeks.length * STEP - 3, h = Y + 7 * STEP + 30;
  const span = weeks.length * STEP;
  let empty = '', filled = '';
  weeks.forEach((wk, i) => {
    const x = (X + i * STEP).toFixed(1);
    let col = '';
    for (const d of wk.contributionDays) {
      const y = (Y + d.weekday * STEP).toFixed(1);
      empty += `<rect x="${x}" y="${y}" width="${CELL}" height="${CELL}" rx="2"/>`;
      const c = LEVEL[d.contributionLevel];
      if (c) col += `<rect x="${x}" y="${y}" width="${CELL}" height="${CELL}" rx="2" fill="${c}"/>`;
    }
    const at = (i / weeks.length) * TRAVEL * LOOP;
    if (col) filled += `<g class="w" style="animation-delay:${(at - LOOP).toFixed(2)}s">${col}</g>`;
  });
  // Parts ride the belt behind the robot: one yellow in four, like the factory in the header.
  let parts = '';
  for (let i = -1; i * BELT / 4 < span + BELT; i++) parts += `<rect x="${(X - 8 + i * BELT / 4).toFixed(1)}" y="64" width="8" height="8" rx="1.5"${i & 3 ? '' : ' fill="#ffc21a"'}/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w.toFixed(0)} ${h.toFixed(0)}" role="img" aria-label="${cal.totalContributions} contributions in the last year">
<style>
text{font-family:-apple-system,"Segoe UI",Helvetica,Arial,sans-serif;fill:#fff}
.w{animation:drop ${LOOP}s linear infinite}
.arm{animation:go ${LOOP}s linear infinite}
.grip{animation:dip ${(LOOP * TRAVEL / weeks.length).toFixed(3)}s ease-in-out infinite}
@keyframes drop{0%{transform:translateY(-34px);opacity:0}.6%{opacity:1}2.4%,98.6%{transform:none;opacity:1}100%{opacity:0}}
@keyframes go{0%{transform:translateX(0)}${TRAVEL * 100}%{transform:translateX(${span.toFixed(0)}px)}97%{transform:translateX(${span.toFixed(0)}px)}100%{transform:translateX(0)}}
@keyframes dip{0%,100%{transform:none}50%{transform:translateY(5px)}}
.belt{animation:run 3.2s linear infinite}
@keyframes run{to{transform:translateX(${BELT}px)}}
@media (prefers-reduced-motion:reduce){.w,.arm,.grip,.belt{animation:none}}
</style>
<rect width="100%" height="100%" rx="8" fill="#000b55"/>
<text x="${X}" y="42" font-size="21" font-weight="700">${cal.totalContributions.toLocaleString('en-US')} contributions in the last year</text>
<clipPath id="b"><rect x="${X - 8}" y="60" width="${(span + 13).toFixed(0)}" height="20"/></clipPath>
<g clip-path="url(#b)"><g class="belt" fill="#c9d1ff">${parts}</g></g>
<rect x="${X - 8}" y="72" width="${(span + 13).toFixed(0)}" height="4" rx="1" fill="#7f90f0"/>
<g fill="#14238a">${empty}</g>${filled}
<g class="arm"><rect x="${X - 7}" y="60" width="26" height="17" rx="2" fill="#ffc21a"/><g class="grip"><rect x="${X + 3.5}" y="77" width="5" height="17" fill="#ffc21a"/><path d="M${X - 3} 104v-10h18v10" fill="none" stroke="#ffc21a" stroke-width="3.5"/></g></g>
</svg>`;
}

if (login && out) writeFileSync(out, draw(await calendar()));
