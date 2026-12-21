// Outils communs : couleurs, polices intégrées, écriture des SVG.
import { readFileSync, writeFileSync } from "node:fs";

export const root = new URL("..", import.meta.url);
export const b64 = (p) => readFileSync(new URL(p, root)).toString("base64");
export const jpg = (p) => `data:image/jpeg;base64,${b64(p)}`;
export const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
export const r = (n) => +n.toFixed(3);

// HOT : dégradé saphir, violet, rouge, orange, défini dans chaque SVG par save().
export const BG = "#050A18", INK = "#F6F7FF", MUTE = "#B9C0DC", LAB = "#A9BBFF", HOT = "url(#ac)";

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

/** Fond : bleu de Prusse, avec des nappes saphir, violette, rouge et orange qui dérivent lentement. */
function aurora(W, H) {
  const blobs = [["#0F52FF", 0.08, 0.05, 0.42, 0.85, 1], ["#00509E", 0.42, 1.05, 0.4, 0.8, 0.9], ["#8B3DFF", 0.62, 0, 0.36, 0.85, 0.85], ["#FF2D55", 0.98, 0.75, 0.3, 0.8, 0.75], ["#FF7A1A", 0.8, 1.2, 0.26, 0.55, 0.6]];
  return `<linearGradient id="pr" x2="1" y2="1"><stop stop-color="#003153"/><stop offset=".55" stop-color="#0A1033"/><stop offset="1" stop-color="#1A0B2E"/></linearGradient><rect width="${W}" height="${H}" fill="url(#pr)"/>` +
    blobs.map(([c, x, y, rx, ry, o], i) => `<radialGradient id="n${i}"><stop stop-color="${c}" stop-opacity="${r(o * 0.85)}"/><stop offset=".5" stop-color="${c}" stop-opacity="${r(o * 0.36)}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><ellipse class="n n${i % 3}" cx="${r(x * W)}" cy="${r(y * H)}" rx="${r(rx * W)}" ry="${r(ry * H)}" fill="url(#n${i})"/>`).join("") +
    `<rect width="${W}" height="${H}" fill="${BG}" fill-opacity=".26"/>`;
}

/** Panneau de verre liquide : le fond y est grossi comme à travers une lentille, puis un voile et un liseré de lumière. */
export function glass(x, y, w, h, rx) {
  const id = `v${Math.round(x)}-${Math.round(y)}`, k = 1.4;
  return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/></clipPath><g clip-path="url(#${id})"><use href="#au" transform="translate(${r((x + w / 2) * (1 - k))} ${r((y + h / 2) * (1 - k))}) scale(${k})"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#gf)"/><rect x="${x + 1.5}" y="${y + 1.5}" width="${w - 3}" height="${h - 3}" rx="${rx - 1.5}" fill="none" stroke="#FFF" stroke-opacity=".07" stroke-width="5"/></g><rect x="${x + 0.6}" y="${y + 0.6}" width="${r(w - 1.2)}" height="${r(h - 1.2)}" rx="${rx - 0.6}" fill="none" stroke="url(#gr)" stroke-width="1.2"/>`;
}

export async function save(name, W, H, body, css = "", { inset = 0, bg = aurora(W, H) } = {}) {
  const style = `${await fonts(body)}
.sans{font-family:f-sans,Inter,system-ui,sans-serif}.serif{font-family:f-serif,Georgia,serif;font-style:normal}.mono{font-family:f-mono,ui-monospace,monospace;font-weight:500}
.n{animation:n0 19s ease-in-out infinite alternate}.n1{animation-name:n1;animation-duration:23s}.n2{animation-name:n2;animation-duration:27s}
@keyframes n0{to{transform:translate(${r(W * 0.16)}px,${r(H * 0.2)}px)}}@keyframes n1{to{transform:translate(${r(W * 0.14)}px,${r(-H * 0.3)}px)}}@keyframes n2{to{transform:translate(${r(-W * 0.2)}px,${r(H * 0.25)}px)}}
${css}
@media (prefers-reduced-motion:reduce){*{animation-play-state:paused!important}.in{animation:none!important}}`;
  writeFileSync(new URL(`assets/${name}.svg`, root),
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<style>${style}</style>
<defs><clipPath id="frame"><rect x="${inset}" width="${W - 2 * inset}" height="${H}" rx="26"/></clipPath>
<linearGradient id="ac"><stop stop-color="#5B8CFF"/><stop offset=".4" stop-color="#A66BFF"/><stop offset=".75" stop-color="#FF4F6D"/><stop offset="1" stop-color="#FF9A4D"/></linearGradient>
<linearGradient id="gf" x2=".3" y2="1"><stop stop-color="#FFF" stop-opacity=".2"/><stop offset=".45" stop-color="#FFF" stop-opacity=".07"/><stop offset="1" stop-color="#FFF" stop-opacity=".1"/></linearGradient>
<linearGradient id="gr" x2="1" y2="1"><stop stop-color="#FFF" stop-opacity=".85"/><stop offset=".3" stop-color="#FFF" stop-opacity=".18"/><stop offset=".7" stop-color="#FFF" stop-opacity=".1"/><stop offset="1" stop-color="#FFF" stop-opacity=".6"/></linearGradient></defs>
<g clip-path="url(#frame)"><g id="au">${bg}</g>
${body}
</g><rect x="${inset + 0.6}" y=".6" width="${W - 2 * inset - 1.2}" height="${H - 1.2}" rx="25.4" fill="none" stroke="url(#gr)" stroke-width="1.2"/>
</svg>\n`);
}

/** Télécharge un avatar GitHub à jour et le renvoie en data URI. */
export async function avatar(login) {
  const res = await fetch(`https://github.com/${login}.png?size=144`);
  if (!res.ok) throw new Error(`avatar ${login} : ${res.status}`);
  return `data:${res.headers.get("content-type")};base64,${Buffer.from(await res.arrayBuffer()).toString("base64")}`;
}
