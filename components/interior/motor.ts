/**
 * EL MOTOR DEL INTERIOR: cada parada es una panorámica renderizada en Blender (luz, reflejos y sombras ya calculados) y se proyecta
 * sobre la geometría real del edificio. Quieto, se ve el render; al caminar, la geometría da el paralaje y una parada se funde con
 * la otra. Lo que una parada no alcanza a ver lo pone la otra: se sabe con un cubo de distancias que se dibuja al salir.
 */
import { BufferGeometry, CubeCamera, CubeTexture, DoubleSide, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh, PerspectiveCamera, RedFormat, Scene, ShaderMaterial, Vector3, WebGLCubeRenderTarget, WebGLRenderer } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { ESTACIONES, VERSION_INTERIOR, type EstacionId } from "@/lib/interior";

const CARAS = ["px", "nx", "py", "ny", "pz", "nz"]; const RAD = Math.PI / 180;
const suave = (x: number) => x * x * (3 - 2 * x); const corto = (a: number) => ((((a + 180) % 360) + 360) % 360) - 180;
const VERT = `varying vec3 vP; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const FRAG = `varying vec3 vP; uniform samplerCube tA, tB, dA, dB; uniform vec3 pA, pB; uniform float uK, uAlfa, uVer;
  float ve(samplerCube d, vec3 r) { float l = length(r); return 1.0 - smoothstep(0.15 + l * 0.012, 0.5 + l * 0.03, l - textureCube(d, r).r); }
  void main() {
    vec3 a = vP - pA, b = vP - pB; float wa = 1.0 - uK, wb = uK;
    if (uVer > 0.5) { wa *= ve(dA, a) + 0.0004; wb *= ve(dB, b) + 0.0004; }
    vec3 c = (textureCube(tA, vec3(-a.x, a.yz)).rgb * wa + textureCube(tB, vec3(-b.x, b.yz)).rgb * wb) / max(wa + wb, 1e-6);
    gl_FragColor = vec4(c, uAlfa);
  }`;

export interface Punto { id: EstacionId; x: number; y: number; ver: boolean }
export class MotorInterior {
  private r: WebGLRenderer; private escena = new Scene(); private cam = new PerspectiveCamera(60, 1, 0.1, 400); private casa!: Mesh; private montaje!: Mesh; private mC: ShaderMaterial; private mM: ShaderMaterial; private mD: ShaderMaterial;
  private cubos = new Map<string, Promise<CubeTexture>>(); private dA: WebGLCubeRenderTarget; private dB: WebGLCubeRenderTarget; private cuadro = 0; private antes = 0; private vivo = true; private pide = true;
  yaw = 0; pitch = 0; private vy = 0; private vp = 0; private tomado: [number, number] | null = null; private tocado = false; est: EstacionId = "entrada"; montado = true; ocupado = false;
  private anim: { t: number; dur: number; paso: (k: number) => void; fin: () => void } | null = null;

  constructor(private lienzo: HTMLCanvasElement, private o: { base: string; liviano: boolean; quieto: boolean; alPuntos: (p: Punto[]) => void }) {
    this.r = new WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: "high-performance" }); this.r.setPixelRatio(Math.min(devicePixelRatio, o.liviano ? 1.75 : 1.5));
    const cubo = () => new WebGLCubeRenderTarget(o.liviano ? 256 : 512, { type: HalfFloatType, format: RedFormat, minFilter: LinearFilter, magFilter: LinearFilter, generateMipmaps: false }); this.dA = cubo(); this.dB = cubo();
    const mat = (alfa: boolean) => new ShaderMaterial({ side: DoubleSide, transparent: alfa, vertexShader: VERT, fragmentShader: FRAG, uniforms: { tA: { value: null }, tB: { value: null }, dA: { value: this.dA.texture }, dB: { value: this.dB.texture }, pA: { value: new Vector3() }, pB: { value: new Vector3() }, uK: { value: 0 }, uAlfa: { value: 1 }, uVer: { value: 0 } } });
    this.mC = mat(false); this.mM = mat(true); this.mD = new ShaderMaterial({ side: DoubleSide, vertexShader: VERT, fragmentShader: `varying vec3 vP; uniform vec3 pA; void main() { gl_FragColor = vec4(distance(vP, pA), 0.0, 0.0, 1.0); }`, uniforms: { pA: { value: new Vector3() } } });
  }
  private e(id: EstacionId) { return ESTACIONES.find((x) => x.id === id)!; }
  private url(k: string, c: string) { return `${this.o.base}${k}-${c}${this.o.liviano ? "-m" : ""}.webp${VERSION_INTERIOR}`; }
  private clave(id: EstacionId, montado: boolean) { return `${id}-${montado ? "montado" : "vacio"}`; }
  /** En la memoria de video quedan las tres últimas; las demás vuelven de la caché del navegador. */
  private soltarViejas() { for (const [k, p] of [...this.cubos].slice(0, -3)) { if (k === this.clave(this.est, this.montado)) continue; this.cubos.delete(k); void p.then((t) => t.dispose()).catch(() => {}); } }
  private cubo(id: EstacionId, montado: boolean) {
    const k = this.clave(id, montado); let p = this.cubos.get(k); if (p) { this.cubos.delete(k); this.cubos.set(k, p); }
    if (!p) {
      p = Promise.all(CARAS.map(async (c) => { const i = new Image(); i.src = this.url(k, c); await i.decode(); return i; })).then((im) => { const t = new CubeTexture(im); t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.needsUpdate = true; if (this.vivo) this.r.initTexture(t); return t; });
      p.catch(() => this.cubos.delete(k)); this.cubos.set(k, p);
    }
    return p;
  }
  async cargar(id: EstacionId) {
    const l = new GLTFLoader(); l.setMeshoptDecoder(MeshoptDecoder); const [g] = await Promise.all([l.loadAsync(this.o.base + "interior.glb" + VERSION_INTERIOR), this.cubo(id, true)]); if (!this.vivo) return;
    g.scene.updateMatrixWorld(true); g.scene.traverse((n) => { const m = n as Mesh; if (!m.isMesh) return; const casa = /casa/.test(m.name + (m.parent?.name ?? "")); const q = new Mesh(m.geometry as BufferGeometry, casa ? this.mC : this.mM); q.matrixAutoUpdate = false; q.matrix.copy(m.matrixWorld as Matrix4); q.frustumCulled = false; if (casa) this.casa = q; else { this.montaje = q; q.renderOrder = 1; } this.escena.add(q); });
    await this.poner(id); this.medir(); this.cuadro = requestAnimationFrame(this.paso);
  }
  private async poner(id: EstacionId) {
    const t = await this.cubo(id, this.montado); if (!this.vivo) return; const e = this.e(id); this.est = id; this.cam.position.set(...e.ojo); this.yaw = e.rumbo; this.pitch = e.alza ?? 0; this.vy = this.vp = 0; this.fijar(t, e.ojo); this.precargar(id);
  }
  /** Una sola parada: las dos entradas del shader son la misma. */
  private fijar(t: CubeTexture, p: readonly number[]) { for (const m of [this.mC, this.mM]) { const u = m.uniforms; u.tA.value = u.tB.value = t; u.pA.value.set(...p); u.pB.value.copy(u.pA.value); u.uK.value = 0; u.uVer.value = 0; } this.mM.uniforms.uAlfa.value = this.montado ? 1 : 0; this.montaje.visible = this.montado; this.pide = true; this.soltarViejas(); }
  private precargar(id: EstacionId) { const i = ESTACIONES.findIndex((x) => x.id === id); const c = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection; if (c?.saveData) return; void (async () => { for (const v of [...new Set([ESTACIONES[i + 1]?.id, ...this.e(id).vecinas])]) if (v && this.vivo) await Promise.all(CARAS.map((c) => fetch(this.url(this.clave(v, this.montado), c)).then((x) => x.blob()).catch(() => {}))); })(); }
  private distancias(d: WebGLCubeRenderTarget, p: readonly number[]) { const c = new CubeCamera(0.05, 400, d); c.position.set(p[0], p[1], p[2]); this.mD.uniforms.pA.value.set(...p); this.escena.overrideMaterial = this.mD; c.update(this.r, this.escena); this.escena.overrideMaterial = null; }

  /** Caminar a la parada de al lado; a las que no se ven desde aquí se llega con un fundido. */
  async ir(id: EstacionId) {
    if (this.ocupado || id === this.est || !this.casa) return false; this.ocupado = true;
    try {
      const de = this.e(this.est), a = this.e(id); const [tA, tB] = await Promise.all([this.cubo(de.id, this.montado), this.cubo(id, this.montado)]); if (!this.vivo) return false;
      if (this.o.quieto || !de.vecinas.includes(id)) { if (!this.o.quieto) await this.lienzo.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: "ease-in", fill: "forwards" }).finished; await this.poner(id); this.dibujar(); this.lienzo.animate([{ opacity: this.o.quieto ? 1 : 0 }, { opacity: 1 }], { duration: 420, easing: "ease-out", fill: "forwards" }); return true; }
      this.distancias(this.dA, de.ojo); this.distancias(this.dB, a.ojo); for (const m of [this.mC, this.mM]) { const u = m.uniforms; u.tA.value = tA; u.tB.value = tB; u.pA.value.set(...de.ojo); u.pB.value.set(...a.ojo); u.uVer.value = 1; }
      const y0 = this.yaw, p0 = this.pitch, dx = a.ojo[0] - de.ojo[0], dz = a.ojo[2] - de.ojo[2]; const camino = Math.atan2(dx, -dz) / RAD, y1 = y0 + corto(camino - y0), y2 = y1 + corto(a.rumbo - y1); const giro = Math.abs(y1 - y0); const L = Math.hypot(dx, dz);
      await this.animar(Math.min(4.2, 1.1 + L * 0.036 + giro * 0.004), (k) => {
        const av = suave(Math.min(1, Math.max(0, (k - 0.12) / 0.8))); this.cam.position.set(de.ojo[0] + dx * av, de.ojo[1] + (a.ojo[1] - de.ojo[1]) * av, de.ojo[2] + dz * av);
        this.yaw = y0 + (y1 - y0) * suave(Math.min(1, k / 0.4)) + (y2 - y1) * suave(Math.max(0, (k - 0.6) / 0.4)); this.pitch = p0 + ((a.alza ?? 0) - p0) * suave(k); const f = suave(Math.min(1, Math.max(0, (av - 0.08) / 0.84))); this.mC.uniforms.uK.value = this.mM.uniforms.uK.value = f;
      });
      if (!this.vivo) return false; this.est = id; this.cam.position.set(...a.ojo); this.fijar(tB, a.ojo); this.precargar(id); return true;
    } finally { this.ocupado = false; }
  }
  /** El mismo punto, vacío o montado. */
  async montar(si: boolean) {
    if (this.ocupado || si === this.montado || !this.casa) return false; this.ocupado = true;
    try {
      const p = this.e(this.est).ojo; const [de, a] = await Promise.all([this.cubo(this.est, this.montado), this.cubo(this.est, si)]); if (!this.vivo) return false; const con = si ? a : de; const m = this.mM.uniforms; m.tA.value = m.tB.value = con; this.mC.uniforms.tA.value = de; this.mC.uniforms.tB.value = a; this.montaje.visible = true;
      await this.animar(this.o.quieto ? 0.01 : 0.9, (k) => { this.mC.uniforms.uK.value = suave(k); m.uAlfa.value = suave(si ? k : 1 - k); }); if (!this.vivo) return false; this.montado = si; this.fijar(a, p); this.precargar(this.est); return true;
    } finally { this.ocupado = false; }
  }
  private animar(dur: number, paso: (k: number) => void) { return new Promise<void>((fin) => { this.anim = { t: 0, dur, paso, fin }; }); }

  medir() { const w = this.lienzo.clientWidth, h = this.lienzo.clientHeight; if (!w || !h) return; this.r.setSize(w, h, false); this.cam.aspect = w / h; const hz = w > h ? 84 : 62; this.cam.fov = Math.min(78, (2 * Math.atan(Math.tan((hz * RAD) / 2) / this.cam.aspect)) / RAD); /* En vertical el texto ocupa el tercio de abajo: la escena sube para que el piso y sus puntos queden a la vista. */ if (h > w) this.cam.setViewOffset(w, h, 0, h * 0.13, w, h); else this.cam.clearViewOffset(); this.cam.updateProjectionMatrix(); this.pide = true; }
  agarrar(x: number, y: number) { this.tomado = [x, y]; this.tocado = true; this.vy = this.vp = 0; }
  arrastrar(x: number, y: number) { if (!this.tomado || this.anim) return; const g = this.cam.fov / this.lienzo.clientHeight; const dy = -(x - this.tomado[0]) * g, dp = (y - this.tomado[1]) * g; this.tomado = [x, y]; this.mirar(dy, dp); this.vy = dy * 60; this.vp = dp * 60; }
  soltar() { this.tomado = null; }
  mirar(dy: number, dp: number) { this.tocado = true; this.yaw += dy; this.pitch = Math.max(-60, Math.min(60, this.pitch + dp)); this.pide = true; }
  private dibujar() { const y = this.yaw * RAD, p = this.pitch * RAD; this.cam.lookAt(this.cam.position.x + Math.sin(y) * Math.cos(p), this.cam.position.y + Math.sin(p), this.cam.position.z - Math.cos(y) * Math.cos(p)); this.r.render(this.escena, this.cam); }
  private paso = (t: number) => {
    if (!this.vivo) return; this.cuadro = requestAnimationFrame(this.paso); const dt = Math.min(0.05, (t - this.antes) / 1000 || 0.016); this.antes = t; if (document.hidden) return;
    if (this.anim) { const a = this.anim; a.t = Math.min(1, a.t + dt / a.dur); a.paso(a.t); this.pide = true; if (a.t >= 1) { this.anim = null; a.fin(); } }
    else if (!this.tomado) { if (Math.abs(this.vy) + Math.abs(this.vp) > 0.2) { this.mirar(this.vy * dt, this.vp * dt); const f = Math.exp(-dt * 4.5); this.vy *= f; this.vp *= f; } else if (!this.tocado && !this.o.quieto) { this.yaw += Math.sin(t / 5200) * dt * 1.6; this.pide = true; } }
    if (!this.pide) return; this.pide = false; this.dibujar(); this.puntos();
  };
  private puntos() {
    const w = this.lienzo.clientWidth, h = this.lienzo.clientHeight; const v = new Vector3(); this.o.alPuntos(this.anim ? [] : this.e(this.est).vecinas.map((id) => { const e = this.e(id).ojo, c = this.cam.position; const L = Math.hypot(e[0] - c.x, e[2] - c.z), f = Math.min(1, 26 / L); v.set(c.x + (e[0] - c.x) * f, e[1] - 4.6, c.z + (e[2] - c.z) * f).project(this.cam); return { id, x: (v.x * 0.5 + 0.5) * w, y: (0.5 - v.y * 0.5) * h, ver: v.z < 1 && Math.abs(v.x) < 0.94 && Math.abs(v.y) < 0.9 }; }));
  }
  /** Para las imágenes fijas y las pruebas. */
  async foto(id: EstacionId, montado = true) { this.montado = montado; this.tocado = true; await this.poner(id); this.medir(); this.dibujar(); }
  destruir() { this.vivo = false; cancelAnimationFrame(this.cuadro); this.cubos.forEach((p) => void p.then((t) => t.dispose()).catch(() => {})); this.casa?.geometry.dispose(); this.montaje?.geometry.dispose(); [this.mC, this.mM, this.mD, this.dA, this.dB].forEach((x) => x.dispose()); this.r.dispose(); this.r.forceContextLoss(); }
}
