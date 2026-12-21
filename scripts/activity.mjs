// Cartes « En direct » : calendrier GitHub (contributions privées comprises, anonymes) et flux public de l'orga.
import { readFileSync } from "node:fs";
import { root, esc, r, INK, MUTE, HOT, save, glow } from "./svg.mjs";

const LOGIN = "kappalegoat";
const FEED = "https://lt-elite.github.io/data/activity.json";
const nf = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, " ");
const day = (iso, o) => new Date(iso).toLocaleDateString("fr-FR", { timeZone: "UTC", ...o });

export async function loadActivity() {
  const query = `{user(login:"${LOGIN}"){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}`;
  const [gql, feed] = await Promise.all([
    fetch("https://api.github.com/graphql", { method: "POST", headers: { Authorization: `Bearer ${process.env.GH_TOKEN}` }, body: JSON.stringify({ query }) }),
    fetch(FEED),
  ]);
  if (!gql.ok || !feed.ok) throw new Error(`données indisponibles : GraphQL ${gql.status}, orga ${feed.status}`);
  const body = await gql.json();
  if (body.errors) throw new Error(JSON.stringify(body.errors));
  const cal = body.data.user.contributionsCollection.contributionCalendar;
  const org = await feed.json();
  const seed = JSON.parse(readFileSync(new URL("data/members-seed.json", root), "utf8")).projects;
  return { total: cal.totalContributions, weeks: cal.weeks.map((w) => w.contributionDays), feed: org, mine: org.members?.[LOGIN] ?? seed };
}

export function activity({ total, weeks }) {
  const days = weeks.flat(), counts = days.map((d) => d.contributionCount);
  const active = counts.filter(Boolean).sort((a, b) => a - b);
  // Paliers par quartile : une journée record n'écrase pas toutes les autres.
  const cut = [0.25, 0.5, 0.75].map((q) => active[Math.floor(q * active.length)] ?? 0);
  const ramp = ["#1D1D20", "#5A2512", "#9A3A17", "#DB4C1A", "#FF8A5C"];
  const color = (n) => ramp[n === 0 ? 0 : 1 + cut.filter((c) => n > c).length];
  let run = 0, streak = 0;
  for (const n of counts) streak = Math.max(streak, (run = n ? run + 1 : 0));
  const best = days.reduce((a, b) => (b.contributionCount > a.contributionCount ? b : a));
  const X = 40, Y = 196, P = 15.1;
  let months = "", last = "", lastX = -99;
  const cells = weeks.map((w, i) => {
    const m = w[0].date.slice(0, 7), x = X + i * P;
    if (m !== last && i < weeks.length - 1) {
      if (x - lastX > 34 && i > 0) { months += `<text class="sans" x="${r(x)}" y="${Y - 10}" font-size="11.500" fill="${MUTE}">${day(w[0].date, { month: "short" })}</text>`; lastX = x; }
      last = m;
    }
    return `<g class="w" style="animation-delay:${r(i * 0.05)}s">${w.map((d) => `<rect x="${r(x)}" y="${r(Y + new Date(d.date).getUTCDay() * P)}" width="12.100" height="12.100" rx="3" fill="${color(d.contributionCount)}"/>`).join("")}</g>`;
  }).join("");
  const stat = (x, n, l) => `<text class="sans" x="${x}" y="92" font-size="30" font-weight="700" letter-spacing="-1" fill="${INK}">${n}</text><text class="sans" x="${x}" y="114" font-size="13" fill="${MUTE}">${l}</text>`;
  return save("activity", 880, 346, `${glow("g", 130, 40, 300, 0.2)}
<circle class="lv" cx="45" cy="42" r="4" fill="#22C55E"/><circle cx="45" cy="42" r="4" fill="#22C55E"/><text class="mono" x="58" y="46" font-size="12" fill="${HOT}">MES CONTRIBUTIONS</text>
<text x="38" y="112" fill="${INK}"><tspan class="sans" font-size="60" font-weight="700" letter-spacing="-3">${nf(total)}</tspan><tspan class="serif" font-size="32" fill="${HOT}" dx="12">en un an</tspan></text>
${stat(396, active.length, "jours actifs")}${stat(536, `${streak} j`, "plus longue série")}${stat(696, best.contributionCount, `record, le ${day(best.date, { day: "numeric", month: "short" })}`)}
<line x1="40" x2="840" y1="144" y2="144" stroke="#FFF" stroke-opacity=".08"/>
${months}${cells}
<text class="sans" x="700" y="326" text-anchor="end" font-size="11.500" fill="${MUTE}">moins</text>${ramp.map((c, i) => `<rect x="${708 + i * 16}" y="316" width="12" height="12" rx="3" fill="${c}"/>`).join("")}<text class="sans" x="794" y="326" font-size="11.500" fill="${MUTE}">plus</text>`,
    `.w{animation:w 7s ease-in-out infinite}@keyframes w{0%,16%,to{opacity:1;transform:none}8%{opacity:.6;transform:translateY(-4px)}}
.lv{animation:lv 2s ease-out infinite;transform-origin:45px 42px}@keyframes lv{from{opacity:.9}to{opacity:0;transform:scale(3)}}`);
}

export function work({ weeks, mine }) {
  const names = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];
  const sums = Array(7).fill(0);
  for (const d of weeks.flat()) sums[(new Date(d.date).getUTCDay() + 6) % 7] += d.contributionCount;
  const max = Math.max(...sums, 1), top = sums.indexOf(max);
  const bars = sums.map((n, i) => {
    const h = Math.max(4, (n / max) * 130), x = 40 + i * 47, on = i === top;
    return `<path d="M${x} 270v${r(-h + 5)}q0-5 5-5h24q5 0 5 5v${r(h - 5)}z" fill="${on ? HOT : "#5A2512"}"/><text class="sans" x="${x + 17}" y="${r(262 - h)}" text-anchor="middle" font-size="12" font-weight="${on ? 700 : 400}" fill="${on ? INK : MUTE}">${n}</text><text class="sans" x="${x + 17}" y="290" text-anchor="middle" font-size="12.500" font-weight="${on ? 700 : 400}" fill="${on ? INK : MUTE}">${names[i].slice(0, 3)}</text>`;
  }).join("");
  const list = Object.entries(mine).map(([label, p]) => ({ label, ...p })).filter((p) => p.commits).sort((a, b) => b.commits - a.commits).slice(0, 5);
  const top5 = Math.max(...list.map((p) => p.commits), 1);
  const rows = list.map((p, i) => {
    const y = 124 + i * 37, w = Math.max(6, (p.commits / top5) * 376);
    return `<text class="sans" x="464" y="${y}" font-size="14" font-weight="700" fill="${INK}">${esc(p.label)}</text><text class="mono" x="840" y="${y}" text-anchor="end" font-size="13" fill="${INK}">${nf(p.commits)}</text><rect x="464" y="${y + 8}" width="376" height="6" rx="3" fill="#1D1D20"/><rect x="464" y="${y + 8}" width="${r(w)}" height="6" rx="3" fill="${HOT}"/><clipPath id="c${i}"><rect x="464" y="${y + 8}" width="${r(w)}" height="6" rx="3"/></clipPath><g clip-path="url(#c${i})"><rect class="fl" style="animation-delay:${r(i * 0.35)}s" x="404" y="${y + 8}" width="60" height="6" fill="#FFD9C9" fill-opacity=".75"/></g>`;
  }).join("");
  const now = [...list].sort((a, b) => (a.last < b.last ? 1 : -1))[0];
  return save("work", 880, 330, `${glow("g", 820, 330, 300, 0.18)}
<text class="mono" x="40" y="46" font-size="12" fill="${HOT}">MON JOUR FORT</text><text class="serif" x="39" y="88" font-size="40" fill="${INK}">le ${names[top]}</text>
${bars}<line x1="40" x2="358" y1="270.500" y2="270.500" stroke="#FFF" stroke-opacity=".15"/><text class="sans" x="40" y="311" font-size="11.500" fill="${MUTE}">contributions par jour de la semaine, sur un an</text>
<line x1="411" x2="411" y1="36" y2="294" stroke="#FFF" stroke-opacity=".08"/>
<text class="mono" x="464" y="46" font-size="12" fill="${HOT}">SUR QUOI JE BOSSE</text>${now ? `<text class="sans" x="464" y="78" font-size="14" fill="${MUTE}">Dernier commit orga : <tspan font-weight="700" fill="${INK}">${esc(now.label)}</tspan>, le ${day(now.last, { day: "numeric", month: "long" })}</text>` : ""}
${rows}<text class="sans" x="464" y="311" font-size="11.500" fill="${MUTE}">mes commits par projet LT | ÉLITE, sur 6 mois</text>`,
    `.fl{animation:fl 5s ease-in-out infinite}@keyframes fl{0%,30%{transform:none}80%,to{transform:translateX(460px)}}`);
}
