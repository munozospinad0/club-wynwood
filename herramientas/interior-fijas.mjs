/**
 * EL INTERIOR: EMPAQUETAR Y REVISAR  ·  node herramientas/interior-fijas.mjs --caras=~/.cache/cw-interior/pano3 [--lado=3072] [--solo=caras|fijas] [--prueba=carpeta]
 *
 * 1. Pasa las caras renderizadas en Blender a WebP en public/interior/: 3072 (-hd), 2048 y 1024 (-m). El motor elige según la pantalla.
 * 2. Saca del propio motor las imágenes fijas (fija-{parada}-{montado|vacio}.webp), que ve quien no puede cargar el 3D.
 * Con --prueba no toca public/: deja las caras y las capturas en esa carpeta, con una caminata a medio camino y el cambio vacío/montado.
 * Igual que maqueta-fijas.mjs: no levanta ningún servidor y necesita Playwright (~/crossworld) y LD_LIBRARY_PATH en WSL.
 */
import { createRequire } from "node:module"; import { execFileSync } from "node:child_process"; import { readFileSync, mkdirSync, existsSync, rmSync } from "node:fs"; import { dirname, join, extname } from "node:path"; import { fileURLToPath } from "node:url"; import { homedir, tmpdir } from "node:os";
const RAIZ = join(dirname(fileURLToPath(import.meta.url)), ".."); const { chromium } = createRequire(import.meta.url)(homedir() + "/crossworld/node_modules/playwright");
const arg = (n) => process.argv.find((a) => a.startsWith(`--${n}=`))?.split("=")[1]; const prueba = arg("prueba"); const caras = arg("caras")?.replace(/^~/, homedir()); const lado = arg("lado") ?? "3072"; const solo = arg("solo"); const sharp = createRequire(import.meta.url)("sharp");
const pub = join(RAIZ, "public/interior"); const dir = prueba ? join(prueba, "caras") : pub; mkdirSync(dir, { recursive: true });
const EST = ["entrada", "galeria", "salon", "paso", "gran-salon", "sala"]; const listas = [];
for (const e of EST) for (const m of ["montado", "vacio"]) {
  const six = ["px", "nx", "py", "ny", "pz", "nz"].map((c) => { const f = caras && join(caras, `${e}-${m}-${c}-${lado}.png`); return [c, f && !existsSync(f) ? f.replace(`-${lado}.png`, "-2048.png") : f]; });      // techo y piso pueden venir a 2048
  if (caras) { if (!six.every(([, f]) => existsSync(f))) { console.log("falta", e, m); continue; }
    // smartSubsample: el rojo de las vigas y los cantos finos no se corren de color. Lo que se achica se afila apenas.
    if (solo !== "fijas") await Promise.all(six.map(async ([c, f]) => { for (const [suf, l, q] of prueba ? [["-hd", +lado, 88], ["", Math.min(2048, +lado), 88], ["-m", Math.min(1024, +lado), 82]] : [["-hd", 3072, 87], ["", 2048, 87], ["-m", 1024, 82]]) { let i = sharp(f).removeAlpha(); const de = (await sharp(f).metadata()).width; if (l > de) i = i.resize(l, l, { kernel: "lanczos3" }); else if (l < de) i = i.resize(l, l, { kernel: "lanczos3" }).sharpen({ sigma: 0.5, m1: 0.4, m2: 0.8 }); await i.webp({ quality: q, smartSubsample: true, effort: 5 }).toFile(join(dir, `${e}-${m}-${c}${suf}.webp`)); } })); }
  listas.push([e, m]);
}
if (solo === "caras") process.exit(0);
const paquete = join(tmpdir(), `cw-interior-${process.pid}.js`);
execFileSync("npx", ["--yes", "esbuild@0.25", "--bundle", "--format=iife", "--global-name=CW", "--alias:@=" + RAIZ, "--loader:.ts=ts", "--log-level=error", "--outfile=" + paquete], { input: `export { MotorInterior } from "./components/interior/motor"; export { ESTACIONES } from "./lib/interior";`, cwd: RAIZ, stdio: ["pipe", "inherit", "inherit"] });
const TIPO = { ".webp": "image/webp", ".glb": "model/gltf-binary", ".js": "text/javascript" };
const b = await chromium.launch({ args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
for (const [suf, w, h] of prueba ? [["", 1280, 720], ["-v", 390, 844]] : [["", 1920, 1080], ["-v", 900, 1800]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } }); p.setDefaultTimeout(120000); p.on("pageerror", (e) => console.log("ERROR", e.message.slice(0, 600))); p.on("console", (m) => ["error", "warning"].includes(m.type()) && !/GPU stall|swiftshader/i.test(m.text()) && console.log(m.type(), m.text().slice(0, 1600)));
  await p.route("https://cw.prueba/**", (r) => { const u = new URL(r.request().url()).pathname; if (u === "/") return r.fulfill({ contentType: "text/html", body: `<body style="margin:0;background:#000"><canvas style="position:fixed;inset:0;width:100vw;height:100vh"></canvas>` }); const f = u === "/motor.js" ? paquete : u.endsWith(".webp") ? join(dir, u.split("/").pop()) : join(RAIZ, "public", u); return existsSync(f) ? r.fulfill({ contentType: TIPO[extname(f)] ?? "application/octet-stream", body: readFileSync(f) }) : r.fulfill({ status: 404 }); });
  await p.goto("https://cw.prueba/"); await p.addScriptTag({ url: "https://cw.prueba/motor.js" });
  await p.evaluate(async ([id, v]) => { window.m = new CW.MotorInterior(document.querySelector("canvas"), { base: "/interior/", liviano: v, quieto: false, alPuntos: () => {} }); window.m.precargar = () => {}; await window.m.cargar(id); cancelAnimationFrame(window.m.cuadro); window.m.paso = () => {}; }, [listas.find((x) => x[1] === "montado")[0], !!suf]);
  const saca = async (n, q) => { await p.screenshot({ path: join(prueba ?? pub, n + ".png") }); if (!prueba) { execFileSync("ffmpeg", ["-v", "error", "-y", "-i", join(pub, n + ".png"), "-c:v", "libwebp", "-quality", String(q), join(pub, n + ".webp")]); rmSync(join(pub, n + ".png")); } console.log(n); };
  for (const [e, m] of listas) { await p.evaluate(([e, m]) => window.m.foto(e, m), [e, m === "montado"]); await saca(`fija-${e}-${m}${suf}`, 74); }
  if (prueba && !suf) {
    // La caminata cuadro a cuadro: se cambia el reloj de la animación por uno propio.
    const pares = [["entrada", "galeria"], ["galeria", "salon"], ["salon", "paso"], ["paso", "gran-salon"]].filter((x) => x.every((e) => listas.some(([l, m]) => l === e && m === "montado")));
    for (const [a, c] of pares) for (const k of [0.3, 0.5, 0.7]) { await p.evaluate(async ([a, c, k]) => { const m = window.m; await m.foto(a, true); let hecho; const real = m.animar; m.animar = async (_d, paso) => { paso(k); m.dibujar(); hecho(); return new Promise(() => {}); }; await new Promise((f) => { hecho = f; void m.ir(c); }); m.animar = real; m.ocupado = false; }, [a, c, k]); await saca(`anda-${a}-${c}-${k * 10}`); }
  }
  await p.close();
}
await b.close(); rmSync(paquete);
