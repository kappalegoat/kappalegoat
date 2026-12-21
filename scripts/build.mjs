// Génère les visuels du README en verre liquide.
// Usage : node scripts/build.mjs  → écrit assets/*.svg (réseau requis ; GH_TOKEN pour lire le calendrier)
import { readFileSync } from "node:fs";
import { root, b64, jpg, esc, r, BG, INK, MUTE, LAB, HOT, save, glass, avatar } from "./svg.mjs";
import { loadActivity, activity, work } from "./activity.mjs";

const projects = [
  { id: "lbm", cat: "E-COMMERCE", name: "Le Baiser de la Mariée", tag: "Bijoux de mariée, de la vitrine à l'atelier.", url: "lebaiserdelamariee.com" },
  { id: "nelly", cat: "SITE VITRINE", name: "Les Mots de Nelly", tag: "Officiante de cérémonies laïques.", url: "lesmotsdenelly.fr" },
  { id: "techrider", cat: "E-COMMERCE", name: "TechRider", tag: "Accessoires et équipements moto.", url: "techrider.fr" },
  { id: "praetorian", cat: "DISCORD & BOTS", name: "Praetorian", tag: "Le bot tout-en-un, et son dashboard.", url: "praetorian.lelite.ovh", status: "BÊTA PRIVÉE" },
  { id: "humanqueen", cat: "SITE VITRINE", name: "HumanQueen", tag: "Une bio personnelle en orbite.", url: "humanqueen.space" },
  { id: "kappa", cat: "EXPÉRIENCE", name: "Kappa OS", tag: "Ma bio, version système d'exploitation.", url: "kappa.lelite.ovh" },
];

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
function hero(face) {
  const { w, h, T } = RING, W = 880, H = 500;
  const defs = projects.map((p, i) => `<g id="s${i}"><rect x="${-w / 2 - 4}" y="${-h / 2 - 4}" width="${w + 8}" height="${h + 8}" rx="10" fill="#FFF" fill-opacity=".22" stroke="#FFF" stroke-opacity=".5"/><image href="${jpg(`data/shots/${p.id}-s.jpg`)}" x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" preserveAspectRatio="none" clip-path="url(#scr)"/></g>`).join("");
  // Délais négatifs : chaque écran démarre décalé d'un sixième de tour ; l'arc avant part de -88°, l'arrière de 92°.
  const layer = (cls, start) => projects.map((_, i) => `<g class="${cls}" style="animation-delay:${r(-(((i * 60 - start + 720) % 360) / 360) * T)}s"><use href="#s${i}"/></g>`).join("");
  const stat = (x, n, l) => `<text class="sans" x="${x}" y="442" font-size="27" font-weight="700" fill="${INK}" letter-spacing="-1">${n}</text><text class="sans" x="${x}" y="463" font-size="13" fill="${MUTE}">${l}</text>`;
  const body = `<defs><clipPath id="scr"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="6"/></clipPath>${defs}
<linearGradient id="scrim"><stop stop-color="${BG}" stop-opacity=".55"/><stop offset=".6" stop-color="${BG}" stop-opacity=".62"/><stop offset="1" stop-color="${BG}" stop-opacity="0"/></linearGradient></defs>
<path d="${rail(-94, 90, 270)}M${rail(94, 90, 270).slice(1)}" fill="none" stroke="${HOT}" stroke-opacity=".45" stroke-width="1.2"/>
${layer("b", 92)}
${layer("f", -88)}
<path d="${rail(-94, -90, 90)}M${rail(94, -90, 90).slice(1)}" fill="none" stroke="${HOT}" stroke-width="2"/>
<path class="spark" pathLength="100" d="${rail(94, -90, 90)}" fill="none" stroke="#FFF" stroke-width="3" stroke-linecap="round" stroke-dasharray="3 200"/>
<rect width="540" height="${H}" fill="url(#scrim)"/>
<clipPath id="me"><circle cx="63" cy="55" r="21"/></clipPath><circle cx="63" cy="55" r="24" fill="none" stroke="${HOT}" stroke-width="2"/><image href="${face}" x="42" y="34" width="42" height="42" clip-path="url(#me)"/>
<text class="sans" x="100" y="53" font-size="17" font-weight="700" fill="${INK}">Jack H.</text><text class="mono" x="100" y="71" font-size="12.500" fill="${MUTE}">@kappalegoat</text>
${glass(40, 98, 282, 32, 16)}<circle class="live" cx="58" cy="114" r="4" fill="#22C55E"/><circle cx="58" cy="114" r="4" fill="#22C55E"/><text class="sans" x="72" y="118.500" font-size="13" fill="${MUTE}">Disponible pour de nouveaux projets</text>
<g class="in"><text class="sans" x="37" y="194" font-size="55" font-weight="700" fill="${INK}" letter-spacing="-2.600">Je construis</text></g>
<g class="in d1"><text class="sans" x="37" y="252" font-size="55" font-weight="700" fill="${INK}" letter-spacing="-2.600">des sites qui</text></g>
<g class="in d2"><text class="serif" x="38" y="313" font-size="66" fill="${HOT}" letter-spacing="-1.500">tiennent la route.</text></g>
<text class="sans" x="40" y="356" font-size="15.500" fill="${MUTE}">Dév web à Marseille. E-commerce, bots Discord et infra</text>
<text class="sans" x="40" y="379" font-size="15.500" fill="${MUTE}">auto-hébergée, du premier pixel au serveur derrière.</text>
${glass(28, 408, 472, 72, 22)}${stat(50, "6", "projets en ligne")}${stat(180, "20+", "bots en production")}${stat(332, "30+", "services auto-hébergés")}`;
  return save("hero", W, H, body, `.f{animation:f ${T}s linear infinite}.b{animation:b ${T}s linear infinite}
${keyframes("f", -88, 88, 1)}${keyframes("b", 92, 268, 0.3)}
.spark{animation:spark 6s ease-in-out infinite}@keyframes spark{from{stroke-dashoffset:4}60%,to{stroke-dashoffset:-101}}
.live{animation:live 2s ease-out infinite;transform-origin:58px 114px}@keyframes live{from{opacity:.9}to{opacity:0;transform:scale(3)}}
.in{animation:in .9s cubic-bezier(.2,.8,.2,1) both}.d1{animation-delay:.12s}.d2{animation-delay:.24s}@keyframes in{from{transform:translateY(16px)}}`);
}

// ---------- cartes projet (une image par carte : c'est ce qui rend chacune cliquable) ----------
/** Un site en 503 s'affiche « maintenance » ; toute autre réponse, ou l'absence de réponse, garde le statut prévu. */
async function status(p) {
  const down = () => fetch(`https://${p.url}/`, { signal: AbortSignal.timeout(10000) }).then((x) => x.status === 503, () => false);
  // Deux contrôles espacés : un 503 passager ne doit pas afficher un site client en panne.
  const maintenance = (await down()) && (await new Promise((ok) => setTimeout(ok, 8000)), await down());
  return maintenance ? "MAINTENANCE" : p.status ?? "EN LIGNE";
}

// humanqueen.space en vectoriel : chaque parallèle de la sphère est une ellipse pointillée dont les points glissent.
function orbitScene() {
  const cx = 216, cy = 128, R = 88;
  let dots = "", stars = "";
  for (let i = -10; i <= 10; i++) {
    const lat = (i / 10.6) * (Math.PI / 2), rx = R * Math.cos(lat), n = Math.max(6, Math.round(46 * Math.cos(lat)));
    dots += `<ellipse cx="${cx}" cy="${r(cy - R * Math.sin(lat) * 0.97)}" rx="${r(rx)}" ry="${r(rx * 0.24)}" pathLength="${n}" stroke-dasharray="0 1" stroke="${i > 3 ? "#B9BEDD" : i > -4 ? "#8B86D6" : "#7C5CD6"}" style="--n:${-n};animation-delay:${-Math.abs(i * 7) % 40}s"/>`;
  }
  for (let i = 0; i < 46; i++) stars += `<circle class="st" cx="${(i * 97) % 432}" cy="${(i * 53) % 262}" r="${0.5 + (i % 3) * 0.3}" style="animation-delay:${-(i % 7)}s"/>`;
  const orbit = (rx, ry, rot, color, size, dur, begin) => {
    const d = `M${-rx} 0A${rx} ${ry} 0 1 1 ${rx} 0A${rx} ${ry} 0 1 1 ${-rx} 0`;
    return `<g transform="translate(${cx} ${cy - 6}) rotate(${rot})"><path d="${d}" fill="none" stroke="${color}" stroke-opacity=".35"/><g><circle r="${size * 2.4}" fill="${color}" fill-opacity=".18"/><circle r="${size}" fill="${color}"/><animateMotion dur="${dur}s" begin="${begin}s" repeatCount="indefinite" path="${d}"/></g></g>`;
  };
  return `<rect width="432" height="271" fill="#030308"/><g fill="#8E93B8">${stars}</g>
<g class="sp" fill="none" stroke-width="1.5" stroke-linecap="round">${dots}</g>
${orbit(116, 30, 8, "#C9C4F2", 3.4, 17, -4)}${orbit(152, 22, -12, "#F2B632", 3.4, 23, -9)}${orbit(108, 38, -4, "#3FC3D6", 3, 13, -2)}
<radialGradient id="ha"><stop offset=".55" stop-color="#6D5CF0" stop-opacity=".9"/><stop offset="1" stop-color="#22B8CF" stop-opacity="0"/></radialGradient><circle class="ha" cx="${cx}" cy="78" r="29" fill="url(#ha)"/>
<clipPath id="hf"><circle cx="${cx}" cy="78" r="21"/></clipPath><image href="${jpg("data/shots/humanqueen-face.jpg")}" x="${cx - 21}" y="57" width="42" height="42" clip-path="url(#hf)"/>
<radialGradient id="tb"><stop offset=".45" stop-color="#030308" stop-opacity=".85"/><stop offset="1" stop-color="#030308" stop-opacity="0"/></radialGradient><ellipse cx="${cx}" cy="136" rx="92" ry="32" fill="url(#tb)"/>
<text class="sans" x="${cx + 4}" y="135" text-anchor="middle" font-size="27" font-weight="700" letter-spacing="8" fill="#E9E8FF">d1qm</text><text class="sans" x="${cx}" y="154" text-anchor="middle" font-size="8" letter-spacing="1.500" fill="#9A97C4">ADICT AT THE FLOPPA</text>`;
}

async function card(p, i) {
  const label = await status(p), live = label === "EN LIGNE";
  const hq = p.id === "humanqueen";
  // Le fond de la carte est sa propre capture, agrandie et floutée : chaque verre prend la couleur de son projet.
  const bg = hq ? undefined : `<filter id="bl" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="20"/><feColorMatrix type="saturate" values="2.4"/></filter><image href="${jpg(`data/shots/${p.id}.jpg`)}" width="432" height="270" transform="translate(-100 -40) scale(1.75)" filter="url(#bl)"/><rect width="432" height="396" fill="${BG}" fill-opacity=".5"/><linearGradient id="ti" x2="1" y2="1"><stop stop-color="#0F52FF"/><stop offset=".5" stop-color="#8B3DFF"/><stop offset="1" stop-color="#FF2D55"/></linearGradient><rect width="432" height="396" fill="url(#ti)" fill-opacity=".34"/>`;
  return save(`p-${p.id}`, 432, 396, `
<clipPath id="sc"><rect x="12" y="12" width="408" height="255" rx="16"/></clipPath><g clip-path="url(#sc)">${hq ? `<g transform="translate(12 12) scale(.9445)">${orbitScene()}</g>` : `<image href="${jpg(`data/shots/${p.id}.jpg`)}" x="12" y="12" width="408" height="255"/>
<linearGradient id="sh"><stop stop-color="#FFF" stop-opacity="0"/><stop offset=".5" stop-color="#FFF" stop-opacity=".25"/><stop offset="1" stop-color="#FFF" stop-opacity="0"/></linearGradient><rect class="sh" style="animation-delay:${r(i * 0.7)}s" x="-160" y="-20" width="110" height="300" fill="url(#sh)"/>`}</g><rect x="12.5" y="12.5" width="407" height="254" rx="15.500" fill="none" stroke="#FFF" stroke-opacity=".25"/>
${glass(12, 277, 408, 107, 18)}
<text class="mono" x="28" y="301" font-size="11.500" fill="${INK}" fill-opacity=".8">0${i + 1} — ${esc(p.cat)}</text>
<circle cx="${r(392 - label.length * 6.6)}" cy="297" r="4" fill="${live ? "#34D671" : "#FEBC2E"}"/><text class="mono" x="404" y="301" text-anchor="end" font-size="11" fill="${INK}" fill-opacity=".85">${label}</text>
<text class="sans" x="27" y="329" font-size="23" font-weight="700" letter-spacing="-.700" fill="#FFF">${esc(p.name)}</text>
<text class="sans" x="28" y="350" font-size="13.500" fill="${INK}" fill-opacity=".85">${esc(p.tag)}</text>
<text class="mono" x="28" y="371" font-size="12" fill="#FFF">${p.url} ↗</text>`,
  `.sh{animation:sh 8s ease-in-out infinite}@keyframes sh{0%,55%{transform:skewX(-18deg)}85%,to{transform:translateX(780px) skewX(-18deg)}}
.sp ellipse{animation:sp 44s linear infinite}@keyframes sp{to{stroke-dashoffset:var(--n)}}.st{animation:st 5s ease-in-out infinite}@keyframes st{50%{opacity:.2}}.ha{animation:ha 4s ease-in-out infinite;transform-origin:216px 78px}@keyframes ha{50%{transform:scale(1.12)}}`, { bg });
}

// ---------- boutons ----------
const icons = JSON.parse(readFileSync(new URL("data/icons.json", root), "utf8"));
const links = [
  ["site", "Portfolio", "jackh.lelite.ovh", '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3.500 6 3.500 9s-.5 6-3.500 9c-3-3-3.500-6-3.500-9s.5-6 3.500-9z"/>'],
  ["os", "Kappa OS", "mon bureau", '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M7 9l3 3-3 3M13 15h4"/>'],
  ["lt", "LT | ÉLITE", "mon orga", '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c.5-4 3-6 6.500-6s6 2 6.500 6M16 5a3.500 3.500 0 010 6.500M18 14.500c2 .8 3.200 2.600 3.500 5.500"/>'],
  ["mail", "Contact", "réponse sous 24 h", '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3.500 7.500L12 13l8.500-5.500"/>'],
];
const tints = [["#5B8CFF", "#0F52BA"], ["#B07CFF", "#6A1FE0"], ["#1E88C9", "#003153"], ["#FF7A5C", "#E0203F"]];
const button = ([id, label, sub, icon], i) => save(`b-${id}`, 220, 78, `
<linearGradient id="t" x2=".6" y2="1"><stop stop-color="${tints[i][0]}"/><stop offset="1" stop-color="${tints[i][1]}"/></linearGradient><rect width="220" height="78" fill="url(#gf)"/>
<rect class="sw" style="animation-delay:${i * 0.5}s" x="-70" width="46" height="78" fill="#FFF" fill-opacity=".14"/>
<rect x="19" y="18" width="42" height="42" rx="13" fill="url(#t)"/><rect x="19.600" y="18.600" width="40.800" height="40.800" rx="12.400" fill="none" stroke="url(#gr)" stroke-width="1.200"/><g transform="translate(28 27)" fill="none" stroke="#FFF" stroke-width="2.100" stroke-linecap="round" stroke-linejoin="round">${icon}</g>
<text class="sans" x="73" y="37" font-size="17" font-weight="700" letter-spacing="-.300" fill="${INK}">${esc(label)}</text><text class="sans" x="73" y="55" font-size="12" fill="${MUTE}">${esc(sub)}</text>`,
  `.sw{animation:sw 7s ease-in-out infinite}@keyframes sw{0%,60%{transform:skewX(-20deg)}90%,to{transform:translateX(360px) skewX(-20deg)}}`, { inset: 4 });

// ---------- organisation ----------
async function org({ feed }) {
  const team = ["mathmaff", "kappalegoat", "Curl2z", "romainred1825", "HumanQueen"];
  const names = { mathmaff: "Mathmaff", kappalegoat: "Jack H." };
  const pics = await Promise.all(team.map(avatar));
  const faces = team.map((u, i) => {
    const x = 74 + i * 104, me = u === "kappalegoat";
    return `<clipPath id="a${i}"><circle cx="${x}" cy="196" r="27"/></clipPath><circle cx="${x}" cy="196" r="31" fill="none" stroke="${me ? HOT : "#FFF"}" stroke-opacity="${me ? 1 : 0.16}" stroke-width="2"/><image href="${pics[i]}" x="${x - 27}" y="169" width="54" height="54" clip-path="url(#a${i})"/><text class="sans" x="${x}" y="248" text-anchor="middle" font-size="12.500" font-weight="${me ? 700 : 400}" fill="${me ? INK : MUTE}">${names[u] ?? u}</text>`;
  }).join("");
  // Projets de l'orga, classés par commits de toute l'équipe sur 12 semaines ; courbe = une barre par semaine.
  const tops = feed.projects.filter((p) => p.recent > 0).slice(0, 6).map((p, i) => {
    const x = 40 + (i % 3) * 270, y = 306 + Math.floor(i / 3) * 92, max = Math.max(...p.weeks);
    const bars = p.weeks.map((n, k) => `<rect x="${x + 146 + k * 8}" y="${r(y + 65 - Math.max(2, (n / max) * 26))}" width="6" height="${r(Math.max(2, (n / max) * 26))}" rx="2" fill="${n ? "url(#ba)" : "#FFF"}" fill-opacity="${n ? 1 : 0.2}"/>`).join("");
    return `${glass(x, y, 260, 80, 18)}<text class="sans" x="${x + 16}" y="${y + 28}" font-size="15" font-weight="700" fill="${INK}">${esc(p.label.length > 23 ? p.label.slice(0, 22) + "…" : p.label)}</text><text class="sans" x="${x + 16}" y="${y + 46}" font-size="12" fill="${MUTE}">${esc(p.category)}</text><text class="mono" x="${x + 16}" y="${y + 65}" font-size="11.500" fill="${INK}">${p.recent} commits</text>${bars}`;
  }).join("");
  return save("org", 880, 506, `<linearGradient id="ba" gradientUnits="userSpaceOnUse" x1="0" x2="880" y1="0" y2="0"><stop stop-color="#7FA6FF"/><stop offset=".5" stop-color="#C08BFF"/><stop offset="1" stop-color="#FF6B7F"/></linearGradient><g fill="none" stroke="${HOT}"><ellipse cx="740" cy="140" rx="150" ry="46" stroke-opacity=".5" transform="rotate(-18 740 140)"/><ellipse class="o" pathLength="100" cx="740" cy="140" rx="150" ry="46" stroke-width="3" stroke-linecap="round" stroke-dasharray="7 93" transform="rotate(-18 740 140)"/></g>
<image class="mk" href="data:image/png;base64,${b64("data/lt-mark.png")}" x="680" y="80" width="120" height="120"/>
<text class="mono" x="40" y="50" font-size="12" fill="${LAB}">MON ORGA</text>
<text class="sans" x="38" y="98" font-size="42" font-weight="700" letter-spacing="-1.800" fill="${INK}">LT | ÉLITE</text><text class="serif" x="252" y="98" font-size="35" fill="${HOT}">Build, Host, Automate.</text>
<text class="sans" x="40" y="130" font-size="15" fill="${MUTE}">Sites e-commerce, bots Discord et infrastructure. À cinq, et tout tourne chez nous.</text>
${faces}
<text class="mono" x="40" y="290" font-size="12" fill="${LAB}">NOS PROJETS<tspan fill="${MUTE}" dx="10">commits de l'équipe, 12 dernières semaines</tspan></text>${tops}`, `.o{animation:o 7s linear infinite}@keyframes o{to{stroke-dashoffset:-100}}.mk{animation:mk 6s ease-in-out infinite}@keyframes mk{50%{transform:translateY(-7px)}}`);
}

// ---------- stack : un dock d'icônes parcouru par une vague ----------
function stack() {
  const lum = (h) => [1, 3, 5].reduce((s, i, k) => s + parseInt(h.slice(i, i + 2), 16) * [0.299, 0.587, 0.114][k], 0);
  const tiles = icons.map((t, i) => {
    const x = 40 + (i % 11) * 73.4, y = 40 + Math.floor(i / 11) * 104, dark = lum(t.hex) < 30;
    return `<g class="k" style="animation-delay:${r((i % 11) * 0.13 + Math.floor(i / 11) * 0.3)}s"><rect x="${r(x)}" y="${y}" width="60" height="60" rx="17" fill="${dark ? "#FFF" : t.hex}" fill-opacity="${dark ? 0.1 : 0.82}"/><rect x="${r(x)}" y="${y}" width="60" height="60" rx="17" fill="url(#gl)"/><rect x="${r(x + 0.5)}" y="${y + 0.5}" width="59" height="59" rx="16.500" fill="none" stroke="url(#gr)" stroke-width="1.200"/><path transform="translate(${r(x + 15)} ${y + 15}) scale(1.25)" fill="${lum(t.hex) > 175 ? "#111" : "#FFF"}" d="${t.path}"/></g><text class="sans" x="${r(x + 30)}" y="${y + 80}" text-anchor="middle" font-size="11.500" fill="${MUTE}">${esc(t.name === "GitHub Actions" ? "CI/CD" : t.name)}</text>`;
  }).join("");
  return save("stack", 880, 262, `<linearGradient id="gl" x2="0" y2="1"><stop stop-color="#FFF" stop-opacity=".38"/><stop offset=".5" stop-color="#FFF" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>${glass(22, 20, 836, 222, 30)}${tiles}`,
    `.k{animation:k 5s ease-in-out infinite}@keyframes k{0%,24%,to{transform:none}10%{transform:translateY(-11px)}}`);
}

const contact = () => save("contact", 880, 210, `<text x="440" y="96" text-anchor="middle" font-size="58" fill="${INK}"><tspan class="sans" font-weight="700" letter-spacing="-2.500">Un projet ?</tspan><tspan class="serif" font-size="66" fill="${HOT}" dx="16">Parlons-en.</tspan></text>
${glass(320, 126, 240, 48, 24)}<text class="sans" x="440" y="155" text-anchor="middle" font-size="16" font-weight="700" fill="#FFF">hello@lelite.ovh ↗</text>`);

const data = await loadActivity();
await Promise.all([avatar("kappalegoat").then(hero), org(data), activity(data), work(data), stack(), contact(), ...links.map(button), ...projects.map(card)]);
console.log(`ok : ${data.total} contributions, orga au ${data.feed.generatedAt}`);
