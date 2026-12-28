import {
  BufferAttribute, BufferGeometry, CanvasTexture, ClampToEdgeWrapping, Color, ConeGeometry, Group, InstancedBufferAttribute, InstancedBufferGeometry, InstancedMesh,
  LinearFilter, LinearMipmapLinearFilter, LineBasicMaterial, LineSegments, Mesh, NoColorSpace, Object3D, PerspectiveCamera, PlaneGeometry, Points, Scene, Texture,
  RepeatWrapping, TextureLoader, Vector2, Vector3, WebGLRenderer, type ShaderMaterial,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { LUCES, type Luz } from "./luz";
import { barrio, bombillas, copiaBarrio, entorno, fotoProfunda, haz, horneada, lluvia, objeto, palma, pantalla, salpicaduras, sombraContacto, uniformesComunes, ventanas, vidriera } from "./materiales";
import type { Camara, Escena, FotoReal, Slide } from "@/lib/maqueta";

/**
 * EL MOTOR DE LA MAQUETA. Sin React: recibe un canvas y los slides, y obedece `ir(n)`.
 *
 * Por qué corre en un teléfono: no hay luces ni sombras en vivo. Todo el lugar trae la luz horneada en tres texturas y se dibuja
 * en una pasada; lo que se mueve (gente, mesas, palmas) son copias de un mismo objeto. Si aun así un equipo se queda corto,
 * baja la resolución solo. Fuera de pantalla no dibuja.
 */
const RAD = Math.PI / 180;
const suave = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const sale = (t: number) => 1 - Math.pow(1 - t, 4);
const azar = (s: number) => () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };

type Clave = keyof Escena;
const CLAVES: Clave[] = ["gente", "mesas", "mesasFuera", "bajoTecho", "coctel", "techoPaja", "camion", "escenario", "barra", "luces", "fiesta", "cubierta", "altillo", "lluvia", "mueble"];
/** Cuánto espera y cuánto dura cada cosa al entrar: primero llega la cámara, después pasa lo que hay que ver. */
const RITMO: Partial<Record<Clave, [number, number]>> = {
  gente: [0.7, 2.6], mesas: [1.1, 2.4], mesasFuera: [1.9, 2.0], bajoTecho: [1.2, 2.2], coctel: [2.2, 1.6], techoPaja: [0.5, 1.9], camion: [0.6, 3.4], escenario: [0.6, 1.8], barra: [1.9, 1.2], luces: [0.5, 2.6], fiesta: [1.3, 2.4], cubierta: [0.7, 1.9], altillo: [1.9, 1.7], lluvia: [0.2, 1.4],
};
interface Tramo { de: number; a: number; t0: number; dur: number }
interface Vista { x: number; y: number; z: number; az: number; el: number; dist: number; fov: number; lado: number; alto: number }

export interface OpcionesMotor { base: string; liviano: boolean; quieto: boolean; alListo?: () => void }

export class Motor {
  private r: WebGLRenderer; private escena = new Scene(); private camara = new PerspectiveCamera(32, 1, 4, 2400);
  private u = uniformesComunes(); private escala = { value: 800 };
  private v: Record<Clave, Tramo> = Object.fromEntries(CLAVES.map((k) => [k, { de: 0, a: 0, t0: 0, dur: 1 }])) as Record<Clave, Tramo>;
  private luzDe = [new Vector3(), new Vector3(), new Vector3(), new Vector3()]; private luzA: Luz = "tarde"; private luzT = 1; private luzDur = 1.8;
  private cam: Vista; private camDe: Vista; private camA: Vista; private camT = 1; private camDur = 2;
  private piezas: Record<string, Object3D> = {}; private mats: Record<string, ShaderMaterial> = {};
  private vivos: Array<{ k: Clave | "genteTodo"; m: ShaderMaterial; malla: Object3D }> = [];
  private hazes: Array<{ g: Group; m: ShaderMaterial; f: number }> = [];
  private t = 0; private antes = 0; private cuadro = 0; private visible = true; private vivo = true; private listo = false;
  private giro = { az: 0, el: 0, vaz: 0, vel: 0, agarrado: false, x: 0, y: 0 }; private mira = new Vector2(); private miraA = new Vector2();
  private dpr = 1; private lentos = 0; private cuadros = 0; private foto: { mat: ShaderMaterial; malla: Mesh; t: number; a: number; asp: number } | null = null; private fotoActual: FotoReal | null = null;
  private pendiente: number | null = null; actual = 0; private barrioVer = { value: 0 }; private palmas: BufferGeometry[] = [];

  constructor(private canvas: HTMLCanvasElement, private slides: Slide[], private o: OpcionesMotor) {
    this.r = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance", stencil: false });
    this.r.setClearColor(0, 0); this.r.outputColorSpace = "srgb-linear" as never; // los shaders ya entregan sRGB
    this.dpr = Math.min(window.devicePixelRatio || 1, o.liviano ? 1.6 : 2);
    this.cam = this.vista(slides[0].camara, slides[0].movil); this.camDe = { ...this.cam }; this.camA = { ...this.cam };
    this.ponerLuz(slides[0].luz, 1); this.medir();
  }

  // ── carga ────────────────────────────────────────────────────────────────
  async cargar() {
    const { base, liviano } = this.o; const s = liviano ? "-m" : "";
    const cargador = new GLTFLoader(); cargador.setMeshoptDecoder(MeshoptDecoder);
    const [glb, palmas, ...tex] = await Promise.all([
      cargador.loadAsync(base + "maqueta.glb"), fetch(base + "palmas.json").then((x) => x.json()) as Promise<Array<{ k: number; x: number; y: number; e: number; g: number; ix: number; iy: number }>>,
      ...["a", "b", "c"].flatMap((l) => [this.textura(`${base}color-${l}${s}.webp`), this.luzHorneada(`${base}luz-${l}${s}.webp`)]),
    ]);
    const [dPaja, dHoja] = await Promise.all(["paja", "hoja"].map(async (n) => { const x = await this.textura(`${base}detalle-${n}.webp`); x.wrapS = x.wrapT = RepeatWrapping; return x; }));
    if (!this.vivo) return;
    const [ca, la, cb, lb, cc, lc] = tex as Texture[]; const g: Record<string, BufferGeometry> = {}; glb.scene.traverse((n) => { if ((n as Mesh).isMesh) g[n.name] = this.limpia(n as Mesh); });
    const poner = (n: string, m: ShaderMaterial, orden = 0) => { const q = new Mesh(g[n], m); q.frustumCulled = false; q.renderOrder = orden; this.escena.add(q); this.piezas[n] = q; this.mats[n] = m; return q; };
    poner("suelo", horneada(this.u, ca, la, { tipo: "PISO" })); poner("vidrio", vidriera(this.u));
    poner("verde", horneada(this.u, cb, lb, { tipo: "HOJA", detalle: dHoja })); poner("cosas", horneada(this.u, cb, lb));
    for (const n of ["edificio", "interior", "altillo", "pabellon"]) poner(n, horneada(this.u, cc, lc)); poner("paja", horneada(this.u, cc, lc, { tipo: "PAJA", detalle: dPaja }));
    poner("techo", horneada(this.u, cb, lb), 5); this.piezas.interior.visible = false;

    const ob = new Object3D(); const mPalma = this.mats.palma = palma(this.u); this.palmas = [g.palmaA, g.palmaB];
    for (const k of [0, 1]) {
      const de = palmas.filter((p) => p.k === k); const geo = g[k ? "palmaB" : "palmaA"]; const im = new InstancedMesh(geo, mPalma, de.length); im.frustumCulled = false; const f = new Float32Array(de.length);
      de.forEach((p, i) => { ob.position.set(p.x, 0, p.y); ob.rotation.set(p.ix, p.g, -p.iy); ob.scale.setScalar(p.e); ob.updateMatrix(); im.setMatrixAt(i, ob.matrix); f[i] = (p.x * 1.7 + p.y * 0.9) % 6.28; });
      geo.setAttribute("aFase", new InstancedBufferAttribute(f, 1)); this.escena.add(im);
    }
    this.poblar(g); this.luminarias(); this.agua(); this.suelo();
    this.r.compile(this.escena, this.camara);
    this.listo = true; if (this.pendiente !== null) { const n = this.pendiente; this.pendiente = null; this.ir(n, true); } else this.ir(this.actual, true);
    this.arrancar(); this.o.alListo?.(); void this.cargarBarrio().catch((e) => console.warn("barrio", e));
  }
  /**
   * Las cuadras de alrededor. Bajan después de que la maqueta ya se ve, y aparecen en un segundo: el teléfono no espera por ellas.
   * Si algo falla, queda el suelo que se desvanece (`entorno`), que es lo que había antes.
   */
  private async cargarBarrio() {
    const { base, liviano } = this.o; const s = liviano ? "-m" : ""; const cargador = new GLTFLoader(); cargador.setMeshoptDecoder(MeshoptDecoder); type Copia = { x: number; y: number; g: number; e: number; k?: number; c?: string; ix?: number; iy?: number };
    const [glb, sitios, cd, ld, ce, le] = await Promise.all([cargador.loadAsync(base + "barrio.glb"), fetch(base + "barrio.json").then((x) => x.json()) as Promise<Record<"carros" | "arboles" | "palmas", Copia[]>>, ...["d", "e"].flatMap((l) => [this.textura(`${base}color-${l}${s}.webp`), this.luzHorneada(`${base}luz-${l}${s}.webp`)])]) as [Awaited<ReturnType<GLTFLoader["loadAsync"]>>, Record<"carros" | "arboles" | "palmas", Copia[]>, Texture, Texture, Texture, Texture];
    if (!this.vivo) return; const g: Record<string, BufferGeometry> = {}; glb.scene.traverse((n) => { if ((n as Mesh).isMesh) g[n.name] = this.limpia(n as Mesh); });
    const grupo = new Group(); const mas = (o: Mesh | InstancedMesh) => { o.frustumCulled = false; grupo.add(o); }; const ver = this.barrioVer;
    const piso = new PlaneGeometry(1120, 1170); piso.rotateX(-Math.PI / 2); piso.translate(80, -0.12, 115); const uv = piso.attributes.uv as BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));
    mas(new Mesh(piso, barrio(this.u, ver, cd, ld))); mas(new Mesh(g.b_casas, barrio(this.u, ver, ce, le))); mas(new Mesh(g.ventanas, ventanas(this.u, ver)));
    const m = copiaBarrio(this.u, ver, (this.mats.verde.uniforms.tDet as { value: Texture }).value); if (liviano) for (const k of ["carros", "arboles", "palmas"] as const) sitios[k] = sitios[k].filter((p) => Math.hypot(p.x - 80, p.y - 110) < 300);   // lo que ya casi no se ve no se le carga al teléfono
    const ob = new Object3D(); const c = new Color();
    const copiar = (geo: BufferGeometry, l: Copia[], mat: ShaderMaterial, nombre: "aTinte" | "aFase") => { const im = new InstancedMesh(geo.clone(), mat, l.length); const t = new Float32Array(l.length * 3), f = new Float32Array(l.length); l.forEach((p, i) => { ob.position.set(p.x, -0.15, p.y); ob.rotation.set(0, p.g, 0); ob.scale.setScalar(p.e); ob.updateMatrix(); im.setMatrixAt(i, ob.matrix); if (p.c) c.set(p.c); t.set([c.r, c.g, c.b], i * 3); f[i] = (p.x * 1.7 + p.y * 0.9) % 6.28; }); im.geometry.setAttribute(nombre, new InstancedBufferAttribute(nombre === "aTinte" ? t : f, nombre === "aTinte" ? 3 : 1)); mas(im); };
    copiar(g.carro, sitios.carros, m, "aTinte"); for (const k of [0, 1]) { copiar(g[k ? "arbolB" : "arbolA"], sitios.arboles.filter((p) => p.k === k), m, "aTinte"); if (this.palmas[k]) copiar(this.palmas[k], sitios.palmas.filter((p) => p.k === k), this.mats.palma, "aFase"); }
    this.escena.add(grupo); this.r.compile(this.escena, this.camara); this.piezas.barrio = grupo; this.piezas.entorno.visible = false; this.arrancar();
  }
  /** La geometría viaja comprimida en enteros; antes de aplicarle su escala hay que pasarla a decimales. */
  private limpia(m: Mesh) {
    const b = new BufferGeometry(); b.setIndex(m.geometry.index);
    for (const [n, a] of Object.entries(m.geometry.attributes)) { const k = a.itemSize, d = new Float32Array(a.count * k); for (let i = 0; i < a.count; i++) for (let j = 0; j < k; j++) d[i * k + j] = a.getComponent(i, j); b.setAttribute(n, new BufferAttribute(d, k)); }
    m.updateWorldMatrix(true, false); b.applyMatrix4(m.matrixWorld); return b;
  }
  private async textura(url: string) {
    const t = await new TextureLoader().loadAsync(url); t.colorSpace = NoColorSpace; t.flipY = false; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.wrapS = t.wrapT = ClampToEdgeWrapping; t.anisotropy = this.o.liviano ? 4 : 8; return t;
  }
  /** Sol, cielo y lámparas vienen en tres bandas grises de una sola imagen (así el WebP no mezcla los canales); aquí se juntan en RGB. */
  private async luzHorneada(url: string) {
    const im = await new Promise<HTMLImageElement>((ok, mal) => { const i = new Image(); i.decoding = "async"; i.onload = () => ok(i); i.onerror = mal; i.src = url; });
    const w = im.naturalWidth, h = im.naturalHeight / 3; const c = document.createElement("canvas"); c.width = w; c.height = im.naturalHeight; const x = c.getContext("2d", { willReadFrequently: true })!; x.drawImage(im, 0, 0);
    const d = x.getImageData(0, 0, w, h * 3).data; const s = document.createElement("canvas"); s.width = w; s.height = h; const y = s.getContext("2d")!; const e = y.createImageData(w, h); const n = w * h * 4;
    for (let i = 0; i < n; i += 4) { e.data[i] = d[i]; e.data[i + 1] = d[i + n]; e.data[i + 2] = d[i + 2 * n]; e.data[i + 3] = 255; }
    y.putImageData(e, 0, 0); const t = new CanvasTexture(s); t.colorSpace = NoColorSpace; t.flipY = false; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; return t;
  }

  // ── lo que aparece ───────────────────────────────────────────────────────
  private copias(geo: BufferGeometry, m: ShaderMaterial, sitios: Array<{ x: number; z: number; y?: number; giro?: number; e?: number; ropa?: Color; sombra?: number; turno?: number }>, radio = 0) {
    const b = geo.clone(); const n = sitios.length; const im = new InstancedMesh(b, m, n); im.frustumCulled = false; const ob = new Object3D(); const t = new Float32Array(n), so = new Float32Array(n), ro = new Float32Array(n * 3);
    sitios.forEach((p, i) => { ob.position.set(p.x, p.y ?? 0.2, p.z); ob.rotation.set(0, p.giro ?? 0, 0); ob.scale.setScalar(p.e ?? 1); ob.updateMatrix(); im.setMatrixAt(i, ob.matrix); t[i] = p.turno ?? i / n; so[i] = p.sombra ?? 1; const c = p.ropa ?? new Color(1, 1, 1); ro.set([c.r, c.g, c.b], i * 3); });
    b.setAttribute("aTurno", new InstancedBufferAttribute(t, 1)); b.setAttribute("aSombra", new InstancedBufferAttribute(so, 1)); b.setAttribute("aRopa", new InstancedBufferAttribute(ro, 3)); this.escena.add(im);
    if (radio) {
      const disco = new PlaneGeometry(2, 2); disco.rotateX(-Math.PI / 2); const sm = sombraContacto(); const s = new InstancedMesh(disco, sm, n); s.frustumCulled = false; s.renderOrder = 1; const r = new Float32Array(n).fill(radio);
      sitios.forEach((p, i) => { ob.position.set(p.x, 0.27, p.z); ob.rotation.set(0, 0, 0); ob.scale.setScalar(1); ob.updateMatrix(); s.setMatrixAt(i, ob.matrix); r[i] = radio * (p.e ?? 1); });
      disco.setAttribute("aTurno", new InstancedBufferAttribute(t, 1)); disco.setAttribute("aRadio", new InstancedBufferAttribute(r, 1)); this.escena.add(s); return { im, s, sm };
    }
    return { im, s: null, sm: null };
  }
  private registrar(k: Clave, m: ShaderMaterial, c: { im: Object3D; s: Object3D | null; sm: ShaderMaterial | null }) { this.vivos.push({ k, m, malla: c.im }); if (c.s && c.sm) this.vivos.push({ k, m: c.sm, malla: c.s }); }

  private poblar(g: Record<string, BufferGeometry>) {
    const mesasTecho = Array.from({ length: 16 }, (_, i): [number, number] => [10.6 + (i % 4) * 13.6, 160 + Math.floor(i / 4) * 14.2]);
    const r = azar(2129); const paja = (x: number, z: number) => x > 2 && x < 60 && z > 143 && z < 212; const poste = (x: number, z: number) => [9, 22, 40, 53].some((a) => Math.abs(a - x) < 1.6) && [156, 172, 190, 206].some((a) => Math.abs(a - z) < 1.6);
    const TELA = ["#ebe6dc", "#1b2233", "#2b2f38", "#c9b79d", "#7d8794", "#f1eee8", "#38465c", "#8c3b34", "#20242c", "#5f7060", "#b9c4cf", "#d3a08c", "#2a6f8f"].map((h) => new Color(h));
    const sembrar = (n: number, zonas: Array<[number, number, number, number, number]>, min: number, orden: (x: number, z: number) => number, mirar?: (x: number, z: number) => number) => {
      const puntos: Array<{ x: number; z: number }> = []; const total = zonas.reduce((a, z) => a + z[4], 0); let fallas = 0;
      while (puntos.length < n && fallas < 60000) {
        let q = r() * total; const z = zonas.find((w) => (q -= w[4]) <= 0) ?? zonas[0]; const x = z[0] + r() * z[2], y = z[1] + r() * z[3];
        if (poste(x, y) || puntos.some((p) => (p.x - x) ** 2 + (p.z - y) ** 2 < min * min)) { fallas++; continue; } puntos.push({ x, z: y });
      }
      const o = puntos.map((p) => orden(p.x, p.z)); const a = Math.min(...o), b = Math.max(...o);
      return puntos.map((p, i) => ({ ...p, e: 0.92 + r() * 0.16, giro: mirar ? mirar(p.x, p.z) + (r() - 0.5) * 0.7 : r() * 6.28, ropa: TELA[Math.floor(r() * TELA.length)], sombra: paja(p.x, p.z) ? 0.1 : 1, turno: (o[i] - a) / (b - a || 1) }));
    };
    const dos = (k: Clave, l: ReturnType<typeof sembrar>, baile: boolean, brazos: number) => {
      const A = l.filter(() => r() > brazos), B = l.filter((p) => !A.includes(p));
      for (const [geo, s] of [[g.personaA, A], [g.personaB, B]] as const) { if (!s.length) continue; const m = objeto(this.u, { gente: true, cae: 0 }); m.uniforms.uBaile.value = baile ? 1 : 0; this.registrar(k, m, this.copias(geo, m, s, 1.5)); }
    };
    // 600 de pie: llegan desde la entrada y llenan el jardín
    dos("gente", sembrar(this.o.liviano ? 420 : 600, [[5, 110, 56, 30, 3.2], [79, 110, 19, 20, 0.7], [64, 108, 13, 102, 1.7], [80, 132, 6, 78, 0.6], [7, 154, 46, 54, 3]], 2.1, (x, z) => 215 - z + Math.abs(x - 70) * 0.35), false, 0.12);
    // la noche: el público mira al escenario, que va en el lote sur
    dos("fiesta", sembrar(this.o.liviano ? 260 : 400, [[34, 221, 58, 32, 7], [92, 224, 26, 26, 1.2], [64, 150, 13, 58, 0.8], [8, 156, 44, 50, 1.2]], 1.9, (x, z) => (x - 26) + Math.abs(z - 238) * 0.4 + (z < 215 ? 40 : 0), (x, z) => (z > 215 ? Math.PI / 2 + Math.atan2(z - 238, x - 16) : r() * 6)), true, 0.42);
    // cuando llueve, la gente se junta bajo el Pabellón, en los pasillos entre las mesas
    const pasillo = (x: number, z: number) => mesasTecho.every(([a, b]) => Math.hypot(a - x, b - z) > 5.4);
    dos("bajoTecho", sembrar(this.o.liviano ? 170 : 260, [[6, 153, 50, 57, 1]], 1.7, (x, z) => Math.hypot(x - 31, z - 181)).filter((p) => pasillo(p.x, p.z)), true, 0.25);
    // 300 sentados: 16 mesas bajo el Pabellón, 8 en el césped y la imperial sobre el paseo
    const mesas: Array<{ x: number; z: number; giro: number; sombra: number; turno: number }> = [];
    for (const [x, z] of mesasTecho) mesas.push({ x, z, giro: r() * 6, sombra: 0.12, turno: 0 });
    for (let c = 0; c < 4; c++) for (let f = 0; f < 2; f++) mesas.push({ x: 9 + c * 14.4, z: 116 + f * 13.4, giro: r() * 6, sombra: 1, turno: 0 });
    mesas.sort((a, b) => Math.hypot(a.x - 31, a.z - 181) - Math.hypot(b.x - 31, b.z - 181)).forEach((m, i) => (m.turno = i / mesas.length));
    for (const [k, l] of [["mesas", mesas.filter((x) => x.sombra < 1)], ["mesasFuera", mesas.filter((x) => x.sombra === 1)]] as const) { const mM = objeto(this.u, { cae: 26 }); this.registrar(k, mM, this.copias(g.mesa, mM, l, 5.2)); }
    const mL = objeto(this.u, { cae: 26 }); this.registrar("mesasFuera", mL, this.copias(g.mesaLarga, mL, [{ x: 70.5, z: 156, turno: 0.9 }]));
    const mC = objeto(this.u, { cae: 14 }); this.registrar("coctel", mC, this.copias(g.mesaAlta, mC, [[88, 118], [94, 112], [10, 134], [20, 116], [34, 136], [46, 116], [84, 130], [15, 126], [54, 134]].map(([x, z], i) => ({ x, z, turno: i / 9 })), 2.2));
    const mK = objeto(this.u, { corte: true }); const k = this.copias(g.camion, mK, [{ x: 0, z: 0 }]); mK.uniforms.uEntra.value = 1; this.piezas.camion = k.im;
    const mE = objeto(this.u, { cae: 0 }); const giro = Math.PI / 2; this.registrar("escenario", mE, this.copias(g.escenario, mE, [{ x: 16, z: 238, giro: -giro, e: 1.0 }]));
    const mP = pantalla(); const pa = new Mesh(g.pantalla, mP); pa.position.set(16, 0.2, 238); pa.rotation.y = -giro; pa.frustumCulled = false; this.escena.add(pa); this.piezas.pantalla = pa; this.mats.pantalla = mP;
    const mB = objeto(this.u, { cae: 10 }); this.registrar("barra", mB, this.copias(g.barra, mB, [{ x: 50, z: 181, giro: Math.PI, sombra: 0.1 }]));
    const cono = new ConeGeometry(5.5, 62, 20, 1, true); cono.translate(0, -31, 0);
    ["#ff8a6e", "#38cdea", "#ffffff", "#ff5a4d", "#4d9bff", "#ffffff", "#38cdea", "#ff8a6e"].forEach((h, i) => { const c = new Color(h); const m = haz(new Vector3(c.r, c.g, c.b).multiplyScalar(0.8)); const q = new Group(); const z = 238 - 12 + i * 3.45; q.position.set(23, 17.4, z); const e = new Mesh(cono, m); e.renderOrder = 8; e.frustumCulled = false; q.add(e); this.escena.add(q); this.hazes.push({ g: q, m, f: i }); });
  }

  /** Guirnaldas: bajo el Pabellón, en zigzag sobre el paseo y sobre el patio. */
  private luminarias() {
    const p: number[] = [], t: number[] = [], l: number[] = []; const tramos: Array<[Vector3, Vector3, number]> = [];
    const V = (x: number, y: number, z: number) => new Vector3(x, y, z);
    for (let i = 0; i < 9; i++) tramos.push([V(i % 2 ? 61 : 80, 17, 114 + i * 12), V(i % 2 ? 80 : 61, 17, 126 + i * 12), 3]);
    for (const x of [9, 20, 31, 42, 53]) tramos.push([V(x, 10.6, 153), V(x, 10.6, 209), 1.4]);
    for (let i = 0; i < 4; i++) tramos.push([V(5, 15, 108 + i * 10), V(61, 16, 112 + i * 9), 3.4]); tramos.push([V(98.6, 10.4, 133), V(98.6, 10.4, 194), 1.2]);
    tramos.forEach(([a, b, f], j) => { const n = Math.max(6, Math.round(a.distanceTo(b) / 2.6)); let q: Vector3 | null = null; for (let i = 0; i <= n; i++) { const e = i / n; const w = a.clone().lerp(b, e); w.y -= f * 4 * e * (1 - e); p.push(w.x, w.y, w.z); t.push((j + e) / tramos.length); if (q) l.push(q.x, q.y + 0.25, q.z, w.x, w.y + 0.25, w.z); q = w; } });
    const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(p), 3)); g.setAttribute("aTurno", new BufferAttribute(new Float32Array(t), 1)); const m = bombillas(this.escala); const q = new Points(g, m); q.frustumCulled = false; q.renderOrder = 7; this.escena.add(q); this.mats.bombillas = m; this.piezas.bombillas = q;
    const c = new BufferGeometry(); c.setAttribute("position", new BufferAttribute(new Float32Array(l), 3)); const lm = new LineBasicMaterial({ color: 0x0a0d12, transparent: true, opacity: 0.5 }); const ls = new LineSegments(c, lm); ls.frustumCulled = false; this.escena.add(ls); this.piezas.cables = ls;
  }
  private agua() {
    const r = azar(77); const n = this.o.liviano ? 1300 : 2600; const base = new PlaneGeometry(1, 1); const g = new InstancedBufferGeometry(); g.index = base.index; g.setAttribute("position", base.attributes.position); const d = new Float32Array(n * 4); for (let i = 0; i < n; i++) d.set([-30 + r() * 165, -4 + r() * 292, r(), r()], i * 4);
    g.setAttribute("aGota", new InstancedBufferAttribute(d, 4)); g.instanceCount = n; const m = lluvia(); const q = new Mesh(g, m); q.frustumCulled = false; q.renderOrder = 9; this.escena.add(q); this.piezas.lluvia = q; this.mats.lluvia = m;
    const b2 = new PlaneGeometry(2, 2); b2.rotateX(-Math.PI / 2); const g2 = new InstancedBufferGeometry(); g2.index = b2.index; g2.setAttribute("position", b2.attributes.position); const s: number[] = []; while (s.length < 500 * 4) { const x = -30 + r() * 165, z = 105 + r() * 183; if (x > 0 && x < 62 && z > 140 && z < 215) continue; s.push(x, z, r(), r()); }
    g2.setAttribute("aGota", new InstancedBufferAttribute(new Float32Array(s), 4)); g2.instanceCount = 500; const m2 = salpicaduras(); const q2 = new Mesh(g2, m2); q2.frustumCulled = false; q2.renderOrder = 2; this.escena.add(q2); this.piezas.salpica = q2; this.mats.salpica = m2;
  }
  /** El barrio alrededor, que se desvanece: sin esto el terreno flota. */
  private suelo() {
    const m = new Mesh(new PlaneGeometry(540, 670), entorno(this.u)); m.rotation.x = -Math.PI / 2; m.position.set(52.5, -0.06, 142); m.renderOrder = -1; m.frustumCulled = false; this.escena.add(m); this.piezas.entorno = m;
  }

  // ── mandos ───────────────────────────────────────────────────────────────
  private vista(c: Camara, movil?: Partial<Camara>): Vista { const k = this.vertical() ? { ...c, ...movil } : c; return { x: k.mira[0], y: k.mira[1], z: k.mira[2], az: k.az, el: k.el, dist: k.dist, fov: k.fov ?? 32, lado: k.lado ?? 0, alto: k.alto ?? 0 }; }
  private vertical() { return this.canvas.clientWidth < this.canvas.clientHeight * 0.9; }
  private moverCamara(a: Vista, dur: number) { this.camDe = { ...this.cam }; this.camA = a; while (this.camA.az - this.camDe.az > 180) this.camA.az -= 360; while (this.camA.az - this.camDe.az < -180) this.camA.az += 360; this.camT = 0; this.camDur = this.o.quieto ? 0.01 : dur; }
  private ponerLuz(l: Luz, dur: number) { const u = this.u; [u.uSol, u.uCielo, u.uLamp, u.uBorde].forEach((q, i) => this.luzDe[i].copy(q.value)); this.luzA = l; this.luzT = 0; this.luzDur = this.o.quieto ? 0.01 : dur; if (!this.listo) { const d = LUCES[l]; u.uSol.value.copy(d.sol); u.uCielo.value.copy(d.cielo); u.uLamp.value.copy(d.lamp); u.uBorde.value.copy(d.borde); this.luzT = 1; } }
  private valor(k: Clave) { const v = this.v[k]; const e = Math.min(1, Math.max(0, (this.t - v.t0) / v.dur)); return v.de + (v.a - v.de) * (k === "camion" ? sale(e) : k === "gente" || k === "mesas" || k === "mesasFuera" || k === "bajoTecho" || k === "fiesta" || k === "luces" ? e : suave(e)); }

  private mover(k: Clave, a: number, espera: number, dur: number) { this.v[k] = { de: this.valor(k), a, t0: this.t + (this.o.quieto ? 0 : espera), dur: this.o.quieto ? 0.01 : dur }; }

  ir(n: number, seco = false) {
    if (!this.listo) { this.pendiente = n; this.actual = n; return; }
    const s = this.slides[n]; this.actual = n; this.cerrarFoto(true); this.giro.az = this.giro.el = 0;
    this.moverCamara(this.vista(s.camara, s.movil), seco ? 0.01 : 2.3); this.ponerLuz(s.luz, seco ? 0.01 : 1.9);
    for (const k of CLAVES) { const a = s.escena[k] ?? 0; const de = this.valor(k); if (Math.abs(de - a) < 1e-3 && this.v[k].a === a) continue; const [esp, dur] = RITMO[k] ?? [0, 1.2]; const entra = a > de; this.v[k] = { de, a, t0: this.t + (seco || this.o.quieto ? 0 : entra ? esp : 0), dur: seco && n === 0 ? 0.01 : this.o.quieto ? 0.01 : entra ? dur : Math.min(0.9, dur) }; }
    this.arrancar();
  }

  /** La cámara llega al punto de la foto y la foto real se abre desde ahí. */
  async abrirFoto(f: FotoReal) {
    if (!this.listo) return; this.fotoActual = f; const k = this.vertical() && f.movil ? f.movil : f; const [a, b] = await Promise.all([this.imagen(k.src), this.imagen(k.prof)]); if (!this.vivo || this.fotoActual !== f) return;
    if (!this.foto) { const mat = fotoProfunda(); const malla = new Mesh(new PlaneGeometry(2, 2), mat); malla.frustumCulled = false; malla.renderOrder = 100; this.escena.add(malla); this.foto = { mat, malla, t: 0, a: 0, asp: 1 }; }
    const im = a.image as HTMLImageElement; this.foto.asp = im.naturalWidth / im.naturalHeight; this.foto.mat.uniforms.tFoto.value = a; this.foto.mat.uniforms.tProf.value = b; this.foto.mat.uniforms.uFoco.value.set(0.5, 0.52); this.foto.a = 1; this.encuadrar();
    this.giro.az = this.giro.el = 0; this.moverCamara({ ...this.vista(k.camara), lado: 0, alto: 0 }, 1.7); for (const [c, v] of Object.entries(f.escena ?? {}) as Array<[Clave, number]>) this.mover(c, v, 0, 1.3); this.arrancar();
  }
  cerrarFoto(seco = false) { const f = this.fotoActual; if (!f) return; this.fotoActual = null; if (this.foto) this.foto.a = 0; if (!seco) { const s = this.slides[this.actual]; this.moverCamara(this.vista(s.camara, s.movil), 1.6); for (const c of Object.keys(f?.escena ?? {}) as Clave[]) this.mover(c, s.escena[c] ?? 0, 0.3, 1.5); } this.arrancar(); }
  get conFoto() { return !!this.fotoActual; }
  private fotos = new Map<string, Promise<Texture>>();
  private imagen(u: string) { let p = this.fotos.get(u); if (!p) { p = new TextureLoader().loadAsync(u).then((t) => { t.colorSpace = NoColorSpace; t.generateMipmaps = false; t.minFilter = t.magFilter = LinearFilter; t.wrapS = t.wrapT = ClampToEdgeWrapping; return t; }); this.fotos.set(u, p); } return p; }
  precargar(f?: FotoReal) { if (!f) return; const k = this.vertical() && f.movil ? f.movil : f; void this.imagen(k.src).catch(() => {}); void this.imagen(k.prof).catch(() => {}); }
  private encuadrar() { if (!this.foto) return; const a = this.canvas.clientWidth / Math.max(1, this.canvas.clientHeight); const k = a / this.foto.asp; this.foto.mat.uniforms.uCaja.value.set(k > 1 ? 1 : k, k > 1 ? 1 / k : 1); this.foto.mat.uniforms.uAspecto.value = a; }

  agarrar(x: number, y: number) { this.giro.agarrado = true; this.giro.x = x; this.giro.y = y; }
  arrastrar(x: number, y: number) { const g = this.giro; if (!g.agarrado) return; const dx = x - g.x, dy = y - g.y; g.x = x; g.y = y; if (this.conFoto) { this.miraA.x = Math.max(-1, Math.min(1, this.miraA.x - dx * 0.006)); this.miraA.y = Math.max(-1, Math.min(1, this.miraA.y + dy * 0.006)); return; } g.vaz = -dx * 0.24; g.az = Math.max(-70, Math.min(70, g.az + g.vaz)); g.el = Math.max(-14, Math.min(34, g.el + dy * 0.14)); this.arrancar(); }
  soltar() { this.giro.agarrado = false; }
  apuntar(x: number, y: number) { this.miraA.set(x, y); }
  ver(si: boolean) { this.visible = si; if (si) this.arrancar(); }
  medir() { const w = this.canvas.clientWidth || 1, h = this.canvas.clientHeight || 1; this.r.setPixelRatio(this.dpr); this.r.setSize(w, h, false); this.camara.aspect = w / h; this.escala.value = h * this.dpr; if (this.listo && this.camT >= 1 && !this.fotoActual) { const s = this.slides[this.actual]; this.cam = this.vista(s.camara, s.movil); this.camA = { ...this.cam }; } this.encuadrar(); this.arrancar(); }

  // ── bucle ────────────────────────────────────────────────────────────────
  private arrancar() { if (!this.cuadro && this.listo && this.visible && this.vivo) { this.antes = performance.now(); this.cuadro = requestAnimationFrame(this.paso); } }
  private paso = (ahora: number) => {
    this.cuadro = 0; if (!this.vivo || !this.visible) return; const real = (ahora - this.antes) / 1000; const dt = Math.min(0.1, real); this.antes = ahora; this.t += dt; this.dibujar(dt); this.cuidar(real);
    this.cuadro = requestAnimationFrame(this.paso);
  };
  /** Si el equipo no llega a unos 40 cuadros por segundo, baja la resolución por pasos en vez de trabarse. */
  private cuidar(real: number) { if (real > 0.25) return; this.cuadros++; if (real > 0.026) this.lentos++; if (this.cuadros >= 50) { if (this.lentos > 25 && this.dpr > 0.85) { this.dpr = Math.max(0.85, this.dpr - 0.3); this.medir(); } this.cuadros = this.lentos = 0; } }

  private dibujar(dt: number) {
    const u = this.u, t = this.t; u.uT.value = this.o.quieto ? 0 : t;
    if (this.luzT < 1) { this.luzT = Math.min(1, this.luzT + dt / this.luzDur); const e = suave(this.luzT); const d = LUCES[this.luzA]; [[u.uSol, d.sol], [u.uCielo, d.cielo], [u.uLamp, d.lamp], [u.uBorde, d.borde]].forEach(([q, a], i) => (q as { value: Vector3 }).value.lerpVectors(this.luzDe[i], a as Vector3, e)); }
    const v = Object.fromEntries(CLAVES.map((k) => [k, this.valor(k)])) as Record<Clave, number>;
    u.uViento.value += ((v.lluvia > 0.1 ? 2.1 : 1) - u.uViento.value) * Math.min(1, dt * 1.5);
    for (const x of this.vivos) { const a = v[x.k as Clave]; if (x.m.uniforms.uEntra) x.m.uniforms.uEntra.value = a; x.malla.visible = a > 0.002; }
    const p = this.piezas; const flota = this.o.quieto ? 0 : Math.sin(t * 0.8) * 0.5;
    p.paja.position.y = v.techoPaja * (30 + flota); p.techo.position.y = v.cubierta * (44 + flota); const al = 1 - Math.max(0, (v.cubierta - 0.45) / 0.55); const mt = this.mats.techo; mt.uniforms.uAlfa.value = al; mt.transparent = al < 0.999; p.techo.visible = al > 0.01;
    p.altillo.position.y = v.altillo * (19 + flota * 0.6); p.interior.visible = v.cubierta > 0.01; this.mats.interior.uniforms.uBrillo.value = this.mats.altillo.uniforms.uBrillo.value = 0.03 * v.cubierta;
    p.camion.visible = v.camion > 0.002; p.camion.position.set(-62 + v.camion * 100, 0, 114.5); p.pantalla.visible = v.escenario > 0.6; this.mats.pantalla.uniforms.uT.value = t; this.mats.pantalla.uniforms.uF.value = Math.max(0, (v.escenario - 0.6) / 0.4);
    for (const h of this.hazes) { const f = Math.max(0, (v.escenario - 0.75) / 0.25) * v.fiesta; h.g.visible = f > 0.01; h.m.uniforms.uF.value = f; h.g.rotation.set(Math.sin(t * 0.7 + h.f * 1.3) * 0.5, 0, 1.18 + Math.cos(t * 0.55 + h.f * 0.9) * 0.24); }
    const b = this.mats.bombillas; b.uniforms.uLuces.value = v.luces * 1.02; b.uniforms.uT.value = t; p.bombillas.visible = v.luces > 0.01; p.cables.visible = v.luces > 0.01;
    this.mats.lluvia.uniforms.uT.value = this.mats.salpica.uniforms.uT.value = t; this.mats.lluvia.uniforms.uF.value = this.mats.salpica.uniforms.uF.value = v.lluvia; p.lluvia.visible = p.salpica.visible = v.lluvia > 0.01;

    if (this.camT < 1) { this.camT = Math.min(1, this.camT + dt / this.camDur); const e = suave(this.camT); for (const k of Object.keys(this.cam) as Array<keyof Vista>) this.cam[k] = this.camDe[k] + (this.camA[k] - this.camDe[k]) * e; }
    const g = this.giro; if (!g.agarrado) { g.vaz *= Math.exp(-dt * 4); g.az += g.vaz; const k = Math.exp(-dt * 0.55); g.az *= k; g.el *= k; }
    this.mira.lerp(this.miraA, Math.min(1, dt * 4)); const c = this.cam; const idle = this.o.quieto || this.conFoto ? 0 : 1;
    const az = (c.az + g.az + idle * (Math.sin(t * 0.16) * 5 + this.mira.x * 2.4)) * RAD, el = Math.max(2, Math.min(88, c.el + g.el + idle * (Math.sin(t * 0.21) * 0.8 - this.mira.y * 1.4))) * RAD;
    const cam = this.camara; cam.fov = c.fov; cam.position.set(c.x + Math.sin(az) * Math.cos(el) * c.dist, c.y + Math.sin(el) * c.dist, c.z + Math.cos(az) * Math.cos(el) * c.dist); cam.lookAt(c.x, c.y, c.z);
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight; cam.setViewOffset(w, h, -c.lado * w, c.alto * h, w, h);
    if (this.foto) { const f = this.foto; const paso = dt / (f.a ? 1.15 : 0.7); if (f.a && this.camT > 0.62) f.t = Math.min(1, f.t + paso); else if (!f.a) f.t = Math.max(0, f.t - paso); f.malla.visible = f.t > 0; const q = f.mat.uniforms; q.uAbre.value = suave(f.t); q.uZoom.value = 1.10 + (this.o.quieto ? 0 : 0.045 * Math.sin(t * 0.33)); q.uMira.value.set(this.mira.x + (this.o.quieto ? 0 : 0.42 * Math.sin(t * 0.5)), this.mira.y + (this.o.quieto ? 0 : 0.22 * Math.cos(t * 0.4))); }
    if (this.piezas.barrio) this.barrioVer.value = Math.min(1, this.barrioVer.value + (this.o.quieto ? 1 : dt / 1.1));
    this.r.render(this.escena, cam);
  }
  /** Para sacar las imágenes fijas de cada slide (herramientas/maqueta-fijas.mjs). */
  fija(n: number, t = 9) { this.vivo = true; this.barrioVer.value = 1; this.ir(n, true); cancelAnimationFrame(this.cuadro); this.cuadro = 0; for (let i = 0; i < t * 20; i++) { this.t += 0.05; } this.camT = 1; this.cam = { ...this.camA }; this.dibujar(0.05); this.dibujar(0.05); }
  estado() { return { listo: this.listo, barrio: this.barrioVer.value, dpr: this.dpr, slide: this.actual, dibujos: this.r.info.render.calls, triangulos: this.r.info.render.triangles }; }

  destruir() { this.vivo = false; cancelAnimationFrame(this.cuadro); this.escena.traverse((o) => { const m = o as Mesh; m.geometry?.dispose?.(); const k = m.material as ShaderMaterial | undefined; if (k?.uniforms) Object.values(k.uniforms).forEach((q) => (q.value as Texture)?.isTexture && (q.value as Texture).dispose()); k?.dispose?.(); }); this.r.dispose(); }
}
