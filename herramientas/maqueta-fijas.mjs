/**
 * LAS IMÁGENES FIJAS DE LA MAQUETA  ·  node herramientas/maqueta-fijas.mjs [--solo=inicio,noche] [--prueba=carpeta]
 *
 * Son la primera imagen del sitio y lo que ve quien no puede (o no quiere) cargar el 3D. Salen del propio motor, con la misma
 * cámara: si cambia un slide de lib/maqueta.ts o la geometría, hay que volver a correr esto. No levanta ningún servidor:
 * empaqueta el motor con esbuild y le entrega los archivos al navegador desde el disco.
 * Necesita Playwright (~/crossworld) y LD_LIBRARY_PATH=~/.cache/chrome-libs/usr/lib/x86_64-linux-gnu en WSL.
 */
import { createRequire } from "node:module"; import { execFileSync } from "node:child_process"; import { readFileSync, mkdirSync, existsSync } from "node:fs"; import { dirname, join, extname } from "node:path"; import { fileURLToPath } from "node:url"; import { homedir, tmpdir } from "node:os";
const RAIZ = join(dirname(fileURLToPath(import.meta.url)), ".."); const { chromium } = createRequire(import.meta.url)(homedir() + "/crossworld/node_modules/playwright");
const arg = (n) => process.argv.find((a) => a.startsWith(`--${n}=`))?.split("=")[1]; const solo = arg("solo")?.split(","); const prueba = arg("prueba"); const t = Number(arg("t") ?? 9);
const paquete = join(tmpdir(), `cw-motor-${process.pid}.js`); const entrada = `export { Motor } from "./components/maqueta/motor"; export { SLIDES } from "./lib/maqueta";`;
execFileSync("npx", ["--yes", "esbuild@0.25", "--bundle", "--format=iife", "--global-name=CW", "--alias:@=" + RAIZ, "--loader:.ts=ts", "--log-level=error", "--outfile=" + paquete], { input: entrada, cwd: RAIZ, stdio: ["pipe", "inherit", "inherit"] });
const TIPO = { ".webp": "image/webp", ".json": "application/json", ".glb": "model/gltf-binary", ".js": "text/javascript" };
const sale = prueba ?? join(RAIZ, "public/maqueta/fijas"); mkdirSync(sale, { recursive: true });
const b = await chromium.launch({ args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
for (const [suf, w, h] of prueba ? [["", 1280, 720], ["-v", 390, 844]] : [["", 1920, 1080], ["-v", 900, 1800]]) {
  if (arg("vista") && arg("vista") !== (suf ? "v" : "h")) continue;
  const p = await b.newPage({ viewport: { width: w, height: h } }); p.on("pageerror", (e) => console.log("ERROR", e.message.slice(0, 400))); p.on("console", (m) => ["error", "warning"].includes(m.type()) && !/GPU stall|swiftshader/i.test(m.text()) && console.log(m.type(), m.text().replace(/^\s+/gm, "").slice(0, 2600)));
  await p.route("https://cw.prueba/**", (r) => { const u = new URL(r.request().url()).pathname; if (u === "/") return r.fulfill({ contentType: "text/html", body: `<body style="margin:0;background:#000"><style>i{position:fixed;inset:0;opacity:0}${readFileSync(join(RAIZ, "app/maqueta.css"), "utf8").match(/\.mq-cielos \[data-l="\w+"\] \{[^}]+\}/g).join("").replaceAll(".mq-cielos ", "")}</style><i data-l="dia"></i><i data-l="lluvia"></i><i data-l="tarde"></i><i data-l="noche"></i><canvas style="position:fixed;inset:0;width:100vw;height:100vh"></canvas>` }); const f = u === "/motor.js" ? paquete : join(RAIZ, "public", u); return existsSync(f) ? r.fulfill({ contentType: TIPO[extname(f)] ?? "application/octet-stream", body: readFileSync(f) }) : r.fulfill({ status: 404 }); });
  await p.goto("https://cw.prueba/"); await p.addScriptTag({ url: "https://cw.prueba/motor.js" });
  const ids = await p.evaluate(async () => { const c = document.querySelector("canvas"); window.m = new CW.Motor(c, CW.SLIDES, { base: "/maqueta/", liviano: false, quieto: false }); window.m.paso = () => {}; await window.m.cargar(); for (let i = 0; i < 600 && !window.m.piezas.barrio; i++) await new Promise((r) => setTimeout(r, 50)); return CW.SLIDES.map((s) => s.id); });
  for (const [n, id] of ids.entries()) { if (solo && !solo.includes(id)) continue; const e = await p.evaluate(([n, t]) => { document.querySelectorAll("i").forEach((x) => (x.style.opacity = x.dataset.l === CW.SLIDES[n].luz ? 1 : 0)); window.m.fija(n, t); return window.m.estado(); }, [n, t]); const f = join(sale, `${id}${suf}`); await p.screenshot({ path: f + ".png" }); execFileSync("ffmpeg", ["-v", "error", "-y", "-i", f + ".png", "-c:v", "libwebp", "-quality", prueba ? "85" : "72", f + ".webp"]); if (!prueba) execFileSync("rm", [f + ".png"]); console.log(id + suf, JSON.stringify(e)); }
  // --camaras='[["jardin",{"az":10}],…]': para buscar encuadres sin tocar lib/maqueta.ts
  for (const [k, [id, cam]] of JSON.parse(arg("camaras") ?? "[]").entries()) { await p.evaluate(([id, cam, v]) => { const n = CW.SLIDES.findIndex((s) => s.id === id); const s = CW.SLIDES[n]; const a = s.camara, b = s.movil; if (v) s.movil = { ...b, ...cam }; else s.camara = { ...a, ...cam }; document.querySelectorAll("i").forEach((x) => (x.style.opacity = x.dataset.l === s.luz ? 1 : 0)); window.m.fija(n, 9); s.camara = a; s.movil = b; }, [id, cam, !!suf]); await p.screenshot({ path: join(sale, `cam-${String(k).padStart(2, "0")}${suf}.png`) }); }
  await p.close();
}
await b.close();
