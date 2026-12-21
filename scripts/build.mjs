// Génère les visuels du README dans le style de jackh.lelite.ovh.
// Usage : node scripts/build.mjs  → écrit assets/*.svg (réseau requis : Google Fonts)
import { readFileSync, writeFileSync } from "node:fs";

const root = new URL("..", import.meta.url);
const b64 = (p) => readFileSync(new URL(p, root)).toString("base64");
const jpg = (p) => `data:image/jpeg;base64,${b64(p)}`;
const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const r = (n) => +n.toFixed(3);

const BG = "#0A0A0B", INK = "#F4F1EA", MUTE = "#9B978F", HOT = "#FF5A1F";

const projects = [
  { id: "lbm", cat: "E-COMMERCE", name: "Le Baiser de la Mariée", tag: "Bijoux de mariée, de la vitrine à l'atelier.", url: "lebaiserdelamariee.com" },
  { id: "nelly", cat: "SITE VITRINE", name: "Les Mots de Nelly", tag: "Officiante de cérémonies laïques.", url: "lesmotsdenelly.fr" },
  { id: "techrider", cat: "E-COMMERCE", name: "TechRider", tag: "Accessoires et équipements moto.", url: "techrider.fr" },
  { id: "praetorian", cat: "DISCORD & BOTS", name: "Praetorian", tag: "Le bot tout-en-un, et son dashboard.", url: "praetorian.lelite.ovh", wip: true },
  { id: "humanqueen", cat: "SITE VITRINE", name: "HumanQueen", tag: "Une bio personnelle en orbite.", url: "humanqueen.space" },
  { id: "kappa", cat: "EXPÉRIENCE", name: "Kappa OS", tag: "Ma bio, version système d'exploitation.", url: "kappa.lelite.ovh" },
];

// GitHub sert les SVG en <img> : aucune ressource externe, donc polices réduites aux glyphes utiles et intégrées.
async function fonts(body) {
  const text = [...new Set(body.replace(/<style>[\s\S]*?<\/style>|<[^>]+>/g, "").replace(/&amp;/g, "&"))].join("");
  const families = { sans: "Inter:wght@400..800", serif: "Instrument+Serif:ital@1", mono: "JetBrains+Mono:wght@500" };
  const faces = await Promise.all(Object.entries(families).filter(([k]) => body.includes(`class="${k}`)).map(async ([k, f]) => {
    const get = async (u) => {
      const res = await fetch(u, { headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36" } });
      if (!res.ok) throw new Error(`${res.status} ${u}`);
      return res;
    };
    const css = await (await get(`https://fonts.googleapis.com/css2?family=${f}&text=${encodeURIComponent(text)}`)).text();
    const url = css.match(/url\((.+?)\) format\('woff2'\)/)?.[1];
    if (!url) throw new Error(`woff2 introuvable : ${f}`);
    const data = Buffer.from(await (await get(url)).arrayBuffer()).toString("base64");
    return `@font-face{font-family:f-${k};font-weight:100 900;src:url(data:font/woff2;base64,${data}) format("woff2")}`;
  }));
  return faces.join("");
}

async function save(name, W, H, body, css = "") {
  const style = `${await fonts(body)}
.sans{font-family:f-sans,Inter,system-ui,sans-serif}.serif{font-family:f-serif,Georgia,serif;font-style:normal}.mono{font-family:f-mono,ui-monospace,monospace;font-weight:500}
${css}
@media (prefers-reduced-motion:reduce){*{animation-play-state:paused!important}.in{animation:none!important}}`;
  writeFileSync(new URL(`assets/${name}.svg`, root),
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<style>${style}</style>
<defs><clipPath id="frame"><rect width="${W}" height="${H}" rx="22"/></clipPath></defs>
<g clip-path="url(#frame)"><rect width="${W}" height="${H}" fill="${BG}"/>
${body}
</g><rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="21.5" fill="none" stroke="#FFF" stroke-opacity=".1"/>
</svg>\n`);
}

const glow = (id, cx, cy, rad, o) => `<radialGradient id="${id}"><stop stop-color="${HOT}" stop-opacity="${o}"/><stop offset="1" stop-color="${HOT}" stop-opacity="0"/></radialGradient><circle cx="${cx}" cy="${cy}" r="${rad}" fill="url(#${id})"/>`;

// ---------- hero : anneau d'écrans en vraie projection 3D, cuite en keyframes ----------
const RING = { cx: 690, cy: 232, R: 262, tilt: 0.3, D: 1000, w: 236, h: 148, T: 36 };
function project(deg, dy = 0) {
  const { cx, cy, R, tilt, D } = RING, a = (deg * Math.PI) / 180;
  const k = D / (D - R * Math.cos(a)), c = Math.sqrt(1 - tilt ** 2);
  return { x: cx + k * R * Math.sin(a), y: cy + k * (R * Math.cos(a) * tilt + dy * c), k, a, c };
}
const matrix = (deg) => {
  const { x, y, k, a, c } = project(deg);
  return `matrix(${[k * Math.cos(a), -k * Math.sin(a) * RING.tilt, 0, k * c, x, y].map(r).join(",")})`;
};
function keyframes(name, from, to, peak) {
  // `from`..`to` en degrés ; la carte n'est visible que dans cet arc, jamais au passage par la tranche.
  let out = "";
  const pct = (d) => r(((d - from) / 360) * 100);
  for (let d = from; d <= to; d += 4) out += `${pct(d)}%{transform:${matrix(d)};opacity:${d === from || d === to ? 0 : peak}}`;
  return `@keyframes ${name}{${out}100%{transform:${matrix(to)};opacity:0}}`;
}
function rail(dy, from, to) {
  let d = "";
  for (let a = from; a <= to; a += 5) { const p = project(a, dy); d += `${d ? "L" : "M"}${r(p.x)} ${r(p.y)}`; }
  return d;
}
function hero() {
  const { w, h, T } = RING, W = 880, H = 500;
  const defs = projects.map((p, i) => `<g id="s${i}"><rect x="${-w / 2 - 4}" y="${-h / 2 - 4}" width="${w + 8}" height="${h + 8}" rx="9" fill="#26262A"/><image href="${jpg(`data/shots/${p.id}-s.jpg`)}" x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" preserveAspectRatio="none" clip-path="url(#scr)"/></g>`).join("");
  // Délais négatifs : chaque écran démarre décalé d'un sixième de tour ; l'arc avant part de -88°, l'arrière de 92°.
  const layer = (cls, start) => projects.map((_, i) => `<g class="${cls}" style="animation-delay:${r(-(((i * 60 - start + 720) % 360) / 360) * T)}s"><use href="#s${i}"/></g>`).join("");
  const stat = (x, n, l) => `<text class="sans" x="${x}" y="446" font-size="28" font-weight="700" fill="${INK}" letter-spacing="-1">${n}</text><text class="sans" x="${x}" y="467" font-size="13" fill="${MUTE}">${l}</text>`;
  const body = `<defs><clipPath id="scr"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="6"/></clipPath>${defs}
<linearGradient id="scrim"><stop stop-color="${BG}"/><stop offset=".7" stop-color="${BG}" stop-opacity=".9"/><stop offset="1" stop-color="${BG}" stop-opacity="0"/></linearGradient></defs>
${glow("g1", 700, 330, 330, 0.2)}
<path d="${rail(-94, 90, 270)}M${rail(94, 90, 270).slice(1)}" fill="none" stroke="${HOT}" stroke-opacity=".28" stroke-width="1.2"/>
${layer("b", 92)}
${layer("f", -88)}
<path d="${rail(-94, -90, 90)}M${rail(94, -90, 90).slice(1)}" fill="none" stroke="${HOT}" stroke-opacity=".75" stroke-width="1.8"/>
<path class="spark" pathLength="100" d="${rail(94, -90, 90)}" fill="none" stroke="#FFD9C9" stroke-width="3" stroke-linecap="round" stroke-dasharray="3 200"/>
<rect width="540" height="${H}" fill="url(#scrim)"/>
<rect x="40" y="34" width="34" height="34" rx="9" fill="${HOT}"/><text class="serif" x="57" y="59" text-anchor="middle" font-size="25" fill="${BG}">J</text>
<text class="sans" x="86" y="57" font-size="16" font-weight="700" fill="${INK}">Jack H.</text><text class="mono" x="152" y="57" font-size="13" fill="${MUTE}">@kappalegoat</text>
<rect x="40.5" y="98.5" width="280" height="31" rx="15.5" fill="#141416" stroke="#FFF" stroke-opacity=".1"/><circle class="live" cx="58" cy="114" r="4" fill="#22C55E"/><circle cx="58" cy="114" r="4" fill="#22C55E"/><text class="sans" x="72" y="118.500" font-size="13" fill="${MUTE}">Disponible pour de nouveaux projets</text>
<g class="in"><text class="sans" x="37" y="194" font-size="55" font-weight="700" fill="${INK}" letter-spacing="-2.600">Je construis</text></g>
<g class="in d1"><text class="sans" x="37" y="252" font-size="55" font-weight="700" fill="${INK}" letter-spacing="-2.600">des sites qui</text></g>
<g class="in d2"><text class="serif" x="38" y="313" font-size="66" fill="${HOT}" letter-spacing="-1.500">tiennent la route.</text></g>
<text class="sans" x="40" y="356" font-size="15.500" fill="${MUTE}">Dév web à Marseille. E-commerce, bots Discord et infra</text>
<text class="sans" x="40" y="379" font-size="15.500" fill="${MUTE}">auto-hébergée, du premier pixel au serveur derrière.</text>
${stat(40, "6", "projets en ligne")}${stat(170, "20+", "bots en production")}${stat(325, "30+", "services auto-hébergés")}`;
  return save("hero", W, H, body, `.f{animation:f ${T}s linear infinite}.b{animation:b ${T}s linear infinite}
${keyframes("f", -88, 88, 1)}${keyframes("b", 92, 268, 0.3)}
.spark{animation:spark 6s ease-in-out infinite}@keyframes spark{from{stroke-dashoffset:4}60%,to{stroke-dashoffset:-101}}
.live{animation:live 2s ease-out infinite;transform-origin:58px 114px}@keyframes live{from{opacity:.9}to{opacity:0;transform:scale(3)}}
.in{animation:in .9s cubic-bezier(.2,.8,.2,1) both}.d1{animation-delay:.12s}.d2{animation-delay:.24s}@keyframes in{from{transform:translateY(16px)}}`);
}

// ---------- cartes projet (une image par carte : c'est ce qui rend chacune cliquable) ----------
const card = (p, i) => save(`p-${p.id}`, 432, 396, `
<image href="${jpg(`data/shots/${p.id}.jpg`)}" x="0" y="0" width="432" height="270"/>
<linearGradient id="sh"><stop stop-color="#FFF" stop-opacity="0"/><stop offset=".5" stop-color="#FFF" stop-opacity=".2"/><stop offset="1" stop-color="#FFF" stop-opacity="0"/></linearGradient><rect class="sh" style="animation-delay:${i * 0.7}s" x="-160" y="-20" width="110" height="290" fill="url(#sh)"/>
<linearGradient id="fade" x2="0" y2="1"><stop offset=".6" stop-color="${BG}" stop-opacity="0"/><stop offset="1" stop-color="${BG}"/></linearGradient><rect width="432" height="271" fill="url(#fade)"/>
<text class="mono" x="24" y="294" font-size="12" fill="${HOT}">0${i + 1} — ${esc(p.cat)}</text>
<circle cx="${p.wip ? 324 : 344}" cy="290" r="4" fill="${p.wip ? "#FEBC2E" : "#22C55E"}"/><text class="mono" x="408" y="294" text-anchor="end" font-size="11" fill="${MUTE}">${p.wip ? "EN CHANTIER" : "EN LIGNE"}</text>
<text class="sans" x="23" y="327" font-size="25" font-weight="700" letter-spacing="-.900" fill="${INK}">${esc(p.name)}</text>
<text class="sans" x="24" y="350" font-size="14" fill="${MUTE}">${esc(p.tag)}</text>
<text class="mono" x="24" y="377" font-size="12.500" fill="${INK}">${p.url} <tspan fill="${HOT}">↗</tspan></text>`,
  `.sh{animation:sh 8s ease-in-out infinite}@keyframes sh{0%,55%{transform:skewX(-18deg)}85%,to{transform:translateX(780px) skewX(-18deg)}}`);

// ---------- organisation ----------
function org() {
  const team = ["mathmaff", "kappalegoat", "Curl2z", "romainred1825", "HumanQueen"];
  const names = { mathmaff: "Mathmaff", kappalegoat: "Jack H." };
  const faces = team.map((u, i) => {
    const x = 74 + i * 104, me = u === "kappalegoat";
    return `<clipPath id="a${i}"><circle cx="${x}" cy="196" r="27"/></clipPath><circle cx="${x}" cy="196" r="31" fill="none" stroke="${me ? HOT : "#FFF"}" stroke-opacity="${me ? 1 : 0.16}" stroke-width="2"/><image href="${jpg(`data/team/${u}.jpg`)}" x="${x - 27}" y="169" width="54" height="54" clip-path="url(#a${i})"/><text class="sans" x="${x}" y="248" text-anchor="middle" font-size="12.500" font-weight="${me ? 700 : 400}" fill="${me ? INK : MUTE}">${names[u] ?? u}</text>`;
  }).join("");
  return save("org", 880, 280, `${glow("g", 740, 140, 230, 0.26)}
<g fill="none" stroke="${HOT}"><ellipse cx="740" cy="140" rx="150" ry="46" stroke-opacity=".3" transform="rotate(-18 740 140)"/><ellipse class="o" pathLength="100" cx="740" cy="140" rx="150" ry="46" stroke-width="3" stroke-linecap="round" stroke-dasharray="7 93" transform="rotate(-18 740 140)"/></g>
<image class="mk" href="data:image/png;base64,${b64("data/lt-mark.png")}" x="680" y="80" width="120" height="120"/>
<text class="mono" x="40" y="50" font-size="12" fill="${HOT}">MON ORGA</text>
<text class="sans" x="38" y="98" font-size="42" font-weight="700" letter-spacing="-1.800" fill="${INK}">LT | ÉLITE</text><text class="serif" x="252" y="98" font-size="35" fill="${HOT}">Build, Host, Automate.</text>
<text class="sans" x="40" y="130" font-size="15" fill="${MUTE}">Sites e-commerce, bots Discord et infrastructure. À cinq, et tout tourne chez nous.</text>
${faces}`, `.o{animation:o 7s linear infinite}@keyframes o{to{stroke-dashoffset:-100}}.mk{animation:mk 6s ease-in-out infinite}@keyframes mk{50%{transform:translateY(-7px)}}`);
}

// ---------- stack : double bandeau défilant ----------
function stack() {
  const rows = [["Next.js", "React", "TypeScript", "Node.js", "Express", "Fastify", "Three.js", "GLSL", "Tailwind", "Stripe"], ["discord.js", "Go", "MySQL", "nginx", "Docker", "Linux", "Cloudflare", "Brevo", "SEO", "pm2"]];
  // textLength fige la largeur du motif : la boucle est sans couture quelle que soit la police rendue.
  const row = (items, y, cls, L) => {
    const t = items.map((s) => `${esc(s)}<tspan fill="${HOT}" dx="18">✦</tspan><tspan dx="18"> </tspan>`).join("");
    const one = (x) => `<text class="${cls}" x="${x}" y="${y}" font-size="42" xml:space="preserve" textLength="${L}" fill="${INK}"${cls === "sans" ? ' font-weight="700"' : ""}>${t}</text>`;
    return `<g class="${cls === "sans" ? "l" : "r"}">${one(0)}${one(L)}</g>`;
  };
  return save("stack", 880, 172, `${row(rows[0], 72, "sans", 2320)}${row(rows[1], 132, "serif", 1960)}
<linearGradient id="e"><stop stop-color="${BG}"/><stop offset=".12" stop-color="${BG}" stop-opacity="0"/><stop offset=".88" stop-color="${BG}" stop-opacity="0"/><stop offset="1" stop-color="${BG}"/></linearGradient><rect width="880" height="172" fill="url(#e)"/>`,
    `.l{animation:l 46s linear infinite}@keyframes l{to{transform:translateX(-2320px)}}.r{animation:r 42s linear infinite}@keyframes r{from{transform:translateX(-1960px)}}`);
}

const contact = () => save("contact", 880, 210, `${glow("g", 440, 230, 330, 0.34)}
<text x="440" y="96" text-anchor="middle" font-size="58" fill="${INK}"><tspan class="sans" font-weight="700" letter-spacing="-2.500">Un projet ?</tspan><tspan class="serif" font-size="66" fill="${HOT}" dx="16">Parlons-en.</tspan></text>
<rect x="320" y="126" width="240" height="46" rx="23" fill="${HOT}"/><text class="sans" x="440" y="155" text-anchor="middle" font-size="16" font-weight="700" fill="${BG}">hello@lelite.ovh ↗</text>`);

await Promise.all([hero(), org(), stack(), contact(), ...projects.map(card)]);
console.log("ok");
