/**
 * LA CABECERA EN CADA TAMAÑO DE PANTALLA. Falla si el menú pisa el logo, si algo se sale del ancho o si el botón queda fuera.
 * Uso: node herramientas/qa-telefono.mjs [https://clubwynwood.com] [carpeta-para-capturas]
 * Vista previa protegida: ENTRADA="enlace para compartir de Vercel" · RUTAS="/en,/es" para medir solo algunas.
 */
import { createRequire } from "node:module";
import { homedir } from "node:os";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? `${homedir()}/crossworld/node_modules/playwright`);
const base = process.argv[2] ?? "https://clubwynwood.com", carpeta = process.argv[3];
const TAM = [[320, 568, 2], [360, 740, 3], [393, 760, 2.35], [430, 860, 3], [740, 360, 3], [768, 1024, 2], [1024, 768, 1], [1100, 760, 1], [1366, 768, 1], [1920, 1080, 1]];
const RUTAS = (process.env.RUTAS ?? "/en,/es,/en/tour,/en/the-garden").split(",");
const b = await chromium.launch({ args: ["--disable-gpu"] });
let malas = 0;
await Promise.all([0, 1].map(async (k) => {
  for (const [w, h, d] of TAM.filter((_, i) => i % 2 === k)) {
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: d, isMobile: w < 800, hasTouch: w < 800});
    await c.route(carpeta ? /\.(glb|mp4)(\?|$)/ : /\.(glb|mp4|webp|jpg|png|woff2)(\?|$)|_next\/image|\/maqueta\//, (r) => r.abort());
    const p = await c.newPage();
    if (process.env.ENTRADA) await p.goto(process.env.ENTRADA, { waitUntil: "domcontentloaded" });
    for (const r of RUTAS) {
      await p.goto(base + r, { waitUntil: "domcontentloaded" }); await p.waitForTimeout(carpeta ? 1500 : 300);
      const f = await p.evaluate(() => {
        const caja = (s) => { const e = document.querySelector(s); if (!e || getComputedStyle(e).display === "none") return null; const q = e.getBoundingClientRect(); return { a: q.left, b: q.right, desborda: e.scrollWidth > e.clientWidth + 1 }; };
        const marca = caja(".marca"), menu = caja(".cab-enlaces"), lado = caja(".cab-lado"), W = innerWidth, f = [];
        if (!marca || !lado) return ["falta la cabecera"];
        if (marca.desborda) f.push("el nombre se sale de su ficha");
        if (menu && marca.b > menu.a) f.push("el menú pisa el logo");
        if ((menu ?? marca).b > lado.a + 1) f.push("el botón se encima");
        if (lado.b > W + 1) f.push("el botón queda fuera de la pantalla");
        if (document.documentElement.scrollWidth > W + 1) f.push(`la página mide ${document.documentElement.scrollWidth} de ancho`);
        return f;
      });
      if (f.length) malas++;
      console.log(f.length ? "MAL " : "bien", `${w}x${h}`, r, f.join(" · "));
      if (carpeta) await p.screenshot({ path: `${carpeta}/${w}${r.replaceAll("/", "_")}.png` });
    }
    await c.close();
  }
}));
await b.close();
console.log(malas ? `${malas} fallas` : "Todo cabe."); process.exit(malas ? 1 : 0);
