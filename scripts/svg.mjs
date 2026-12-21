// Outils communs : couleurs, polices intégrées, écriture des SVG.
import { readFileSync, writeFileSync } from "node:fs";

export const root = new URL("..", import.meta.url);
export const b64 = (p) => readFileSync(new URL(p, root)).toString("base64");
export const jpg = (p) => `data:image/jpeg;base64,${b64(p)}`;
export const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
export const r = (n) => +n.toFixed(3);

export const BG = "#0A0A0B", INK = "#F4F1EA", MUTE = "#9B978F", HOT = "#FF5A1F";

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

export async function save(name, W, H, body, css = "", inset = 0) {
  const style = `${await fonts(body)}
.sans{font-family:f-sans,Inter,system-ui,sans-serif}.serif{font-family:f-serif,Georgia,serif;font-style:normal}.mono{font-family:f-mono,ui-monospace,monospace;font-weight:500}
${css}
@media (prefers-reduced-motion:reduce){*{animation-play-state:paused!important}.in{animation:none!important}}`;
  writeFileSync(new URL(`assets/${name}.svg`, root),
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<style>${style}</style>
<defs><clipPath id="frame"><rect x="${inset}" width="${W - 2 * inset}" height="${H}" rx="22"/></clipPath></defs>
<g clip-path="url(#frame)"><rect width="${W}" height="${H}" fill="${BG}"/>
${body}
</g><rect x="${inset + 0.5}" y=".5" width="${W - 2 * inset - 1}" height="${H - 1}" rx="21.5" fill="none" stroke="#FFF" stroke-opacity=".1"/>
</svg>\n`);
}

export const glow = (id, cx, cy, rad, o) => `<radialGradient id="${id}"><stop stop-color="${HOT}" stop-opacity="${o}"/><stop offset="1" stop-color="${HOT}" stop-opacity="0"/></radialGradient><circle cx="${cx}" cy="${cy}" r="${rad}" fill="url(#${id})"/>`;

/** Télécharge un avatar GitHub à jour et le renvoie en data URI. */
export async function avatar(login) {
  const res = await fetch(`https://github.com/${login}.png?size=144`);
  if (!res.ok) throw new Error(`avatar ${login} : ${res.status}`);
  return `data:${res.headers.get("content-type")};base64,${Buffer.from(await res.arrayBuffer()).toString("base64")}`;
}
