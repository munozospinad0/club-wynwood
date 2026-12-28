import { AdditiveBlending, DoubleSide, FrontSide, NoBlending, ShaderMaterial, Texture, Vector2, Vector3, type IUniform } from "three";
import { SALIDA } from "./luz";

/** Lo que comparten todos los materiales: se cambia una vez y cambia toda la maqueta. */
export function uniformesComunes() {
  return {
    uSol: { value: new Vector3() }, uCielo: { value: new Vector3() }, uLamp: { value: new Vector3() }, uBorde: { value: new Vector3() },
    uT: { value: 0 }, uViento: { value: 1 }, uK: { value: new Vector3(1.6, 1.25, 6) },
  };
}
export type Comunes = ReturnType<typeof uniformesComunes>;

/**
 * Superficie con la luz ya horneada. uAlfa la desvanece (la cubierta del edificio al levantarse).
 * `detalle`: textura que se repite, sacada de las fotos (paja, hojas). La horneada da la luz y el tono; esta, la fibra que se ve
 * al acercarse. En la paja sigue la caída del techo; en los setos se proyecta por los tres lados.
 */
export function horneada(u: Comunes, color: Texture, luz: Texture, o: { detalle?: Texture; tipo?: "PAJA" | "HOJA" | "PISO" } = {}) {
  return new ShaderMaterial({
    side: DoubleSide, premultipliedAlpha: true, defines: o.tipo ? { [o.tipo]: "" } : {},
    uniforms: { ...u, tColor: { value: color }, tLuz: { value: luz }, uAlfa: { value: 1 }, uBrillo: { value: 0 }, tDet: { value: o.detalle ?? null } },
    vertexShader: /* glsl */ `varying vec2 vUv; varying vec3 vP, vN;
      void main() { vUv = uv; vP = position; vN = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `varying vec2 vUv; varying vec3 vP, vN; uniform sampler2D tColor, tLuz, tDet; uniform vec3 uSol, uCielo, uLamp, uK; uniform float uAlfa, uBrillo;
      ${SALIDA}
      float az(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float gr(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(az(i), az(i + vec2(1, 0)), f.x), mix(az(i + vec2(0, 1)), az(i + vec2(1, 1)), f.x), f.y); }
      void main() {
        vec3 c = texture2D(tColor, vUv).rgb; c = c * c * (c * 0.305306011 + 0.682171111) + c * 0.012522878;
        #ifdef PAJA
          vec3 n = abs(vN); vec2 q = n.x > n.z ? vec2(vP.z, vP.y * 1.45) : vec2(vP.x, vP.y * 1.45); float d = texture2D(tDet, q / vec2(9.0, 7.0)).r * 0.65 + texture2D(tDet, q / vec2(23.0, 15.0) + 0.37).r * 0.35;
          c = mix(vec3(0.152, 0.118, 0.088), c, 0.15) * 1.62 * (0.42 + 1.12 * d) * (0.86 + 0.28 * gr(vP.xz * 0.16));   // el color horneado llega estirado en dos vertientes: casi todo sale del detalle
        #endif
        #ifdef HOJA
          vec3 n = abs(vN); vec2 q = n.y > max(n.x, n.z) ? vP.xz : (n.x > n.z ? vP.zy : vP.xy); float d = texture2D(tDet, q / 5.5).r; if (c.g > c.r * 1.12 && c.g > c.b * 1.3) c *= 0.34 + 1.35 * d;
        #endif
        #ifdef PISO
          c *= 0.955 + 0.06 * gr(vP.xz * 2.2) + 0.05 * gr(vP.xz * 9.0);
        #endif
        vec3 l = texture2D(tLuz, vUv).rgb; l = l * l * uK;
        l.g = max(l.g, 0.0) + 0.055 * (1.0 - smoothstep(0.0, 0.35, l.g));
        #ifdef PAJA
          if (vN.y > 0.1) l.g = max(l.g, 0.34);   // entre hilada e hilada no queda un hueco negro
        #endif
        vec3 s = c * (l.r * uSol + l.g * uCielo + l.b * uLamp) + c * uBrillo;
        gl_FragColor = vec4(cwSrgb(cwTono(s)) * uAlfa, uAlfa);
      }`,
  });
}

/** Lo que sigue más allá del predio: la calle, la acera y los lotes vecinos, que se pierden en el fondo. Sin esto el terreno flota. */
export function entorno(u: Comunes) {
  return new ShaderMaterial({
    transparent: true, depthWrite: false, premultipliedAlpha: true, uniforms: { ...u },
    vertexShader: /* glsl */ `varying vec2 vP; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `varying vec2 vP; uniform vec3 uSol, uCielo, uBorde; ${SALIDA}
      float az(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float gr(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(az(i), az(i + vec2(1, 0)), f.x), mix(az(i + vec2(0, 1)), az(i + vec2(1, 1)), f.x), f.y); }
      float franja(float x, float a, float b) { return smoothstep(a - 0.3, a + 0.3, x) * (1.0 - smoothstep(b - 0.3, b + 0.3, x)); }
      void main() {
        vec2 e = max(vec2(-31.0, -5.0) - vP, vP - vec2(136.0, 289.0)); float d = length(max(e, 0.0)); float a = 1.0 - smoothstep(12.0, 165.0, d); a *= a; if (a < 0.004) discard;
        float n = 0.86 + 0.18 * gr(vP * 0.05) + 0.10 * gr(vP * 0.6) + 0.06 * gr(vP * 5.0);
        float calle = max(franja(vP.x, -31.0, -6.0), franja(vP.y, 264.0, 290.0)); float acera = max(franja(vP.x, -37.0, 0.0), franja(vP.y, 258.0, 296.0));
        vec3 c = mix(mix(vec3(0.33, 0.275, 0.215), vec3(0.287, 0.245, 0.21), acera), vec3(0.202, 0.200, 0.205), calle) * n;
        gl_FragColor = vec4(cwSrgb(cwTono(mix(uBorde, c * (0.69 * uSol + uCielo), a))) * a, a);
      }`,
  });
}

/** La puerta: oscura de día, encendida de noche. */
export function vidriera(u: Comunes) {
  return new ShaderMaterial({
    side: DoubleSide, uniforms: { ...u },
    vertexShader: /* glsl */ `varying vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `varying vec3 vP; uniform vec3 uLamp, uCielo; ${SALIDA}
      void main() { float h = clamp(vP.y / 11.0, 0.0, 1.0); vec3 c = vec3(0.012, 0.018, 0.03) + uCielo * 0.05 * h + uLamp * vec3(1.0, 0.92, 0.8) * (0.55 - 0.25 * h); gl_FragColor = vec4(cwSrgb(cwTono(c)), 1.0); }`,
  });
}

/** Palmas: hojas de geometría, viento en el vértice, luz sencilla según qué parte de la palma es. */
export function palma(u: Comunes) {
  return new ShaderMaterial({
    side: DoubleSide, uniforms: { ...u },
    vertexShader: /* glsl */ `attribute vec3 color; attribute float aFase; varying vec3 vC; varying vec2 vT; uniform vec3 uSol, uCielo, uLamp; uniform float uT, uViento;
      void main() {
        vec4 p = instanceMatrix * vec4(position, 1.0); float h = position.y / 30.0; float hoja = step(0.75, color.r);
        float t = uT * 0.9 + aFase; float am = uViento * (h * h * 0.55 + hoja * color.g * color.g * 1.05);
        p.x += am * (sin(t) * 0.55 + sin(t * 2.3 + position.x * 0.25) * 0.28 * hoja); p.z += am * (cos(t * 0.8) * 0.35 + sin(t * 1.9 + position.z * 0.3) * 0.22 * hoja);
        vec3 n = normalize(mat3(instanceMatrix) * normal); if (hoja > 0.5 && n.y < 0.0) n = -n;
        vec3 dir = normalize(vec3(-0.62, 0.80, 0.55)); float d = max(dot(n, dir), 0.0);
        vec3 tronco = vec3(0.36, 0.33, 0.285) * (0.86 + 0.28 * fract(aFase * 3.7)); vT = vec2(position.y, 1.0 - step(0.25, color.r)); vec3 cap = vec3(0.21, 0.30, 0.08);
        vec3 verde = mix(vec3(0.028, 0.072, 0.020), vec3(0.130, 0.190, 0.052), color.b * 0.75 + color.g * 0.25);
        float var = fract(aFase * 7.13); verde = mix(verde, verde * vec3(1.5, 1.12, 0.72), var * 0.55);
        vec3 base = color.r < 0.25 ? tronco : (color.r < 0.75 ? cap : verde);
        float oc = color.r < 0.25 ? 0.75 : 0.62 + 0.38 * color.g;
        float sol = color.r < 0.25 ? d * 0.8 : (0.35 + 0.65 * d) * oc;
        float lamp = color.r < 0.25 ? mix(2.4, 0.35, smoothstep(0.0, 0.8, h)) : (0.10 + 0.42 * (1.0 - color.g)) * oc;
        vC = base * (uSol * sol * 0.92 + uCielo * (0.45 + 0.55 * n.y * n.y) * oc * 1.15 + uLamp * lamp * 0.55);
        gl_Position = projectionMatrix * viewMatrix * modelMatrix * p;
      }`,
    fragmentShader: /* glsl */ `varying vec3 vC; varying vec2 vT; ${SALIDA} void main() {
        float y = vT.x * 1.35 + 0.25 * sin(vT.x * 0.9); float f = fract(y); float aro = smoothstep(0.0, 0.10, f) * smoothstep(1.0, 0.86, f); float mota = fract(sin(floor(y) * 91.7) * 437.5);   // los anillos del tronco de la palma real
        vec3 c = vC * mix(1.0, (0.66 + 0.34 * aro) * (0.86 + 0.26 * mota), vT.y); gl_FragColor = vec4(cwSrgb(cwTono(c)), 1.0); }`,
  });
}

/**
 * Lo que aparece: mesas, gente, escenario, camión. Cada copia trae su turno (aTurno, 0 a 1) y entra cuando uEntra lo pasa,
 * con un rebote corto. `aSombra` baja el sol a lo que está bajo techo. `modo` 1 = gente (baila según uBaile).
 */
export function objeto(u: Comunes, o: { gente?: boolean; cae?: number; corte?: boolean } = {}) {
  return new ShaderMaterial({
    side: FrontSide, uniforms: { ...u, uEntra: { value: 0 }, uBaile: { value: 0 }, uCae: { value: o.cae ?? 0 } },
    defines: { ...(o.gente ? { GENTE: "" } : {}), ...(o.corte ? { CORTE: "" } : {}) },
    vertexShader: /* glsl */ `attribute vec3 color; attribute float aTurno, aSombra; attribute vec3 aRopa;
      varying vec3 vC; varying float vX; uniform vec3 uSol, uCielo, uLamp; uniform float uEntra, uT, uBaile, uCae;
      void main() {
        float e = clamp(uEntra * 1.6 - aTurno * 0.6, 0.0, 1.0); float m = e - 1.0; float k = e <= 0.0 ? 0.0 : 1.0 + 2.2 * m * m * m + 1.2 * m * m;   // sin pow(): con base negativa cada GPU da otra cosa
        vec3 q = position; vec3 base = color * 0.8;
        #ifdef GENTE
          float f = aTurno * 57.0; q.y *= 1.0 + 0.012 * sin(uT * 1.7 + f);
          float b = uBaile * (0.5 + 0.5 * fract(f * 3.7)); q.y += b * 0.55 * abs(sin(uT * 3.9 + f)); float g = b * 0.22 * sin(uT * 3.9 + f * 1.7); q.x += g * q.y * 0.22;
          if (color.r > 0.95 && color.g > 0.95) base = aRopa * 0.85;
        #endif
        vec4 p = instanceMatrix * vec4(q * vec3(k, k, k), 1.0); p.y += (1.0 - k) * uCae * step(0.0001, e);
        vec3 n = normalize(mat3(instanceMatrix) * normal);
        float d = max(dot(n, normalize(vec3(-0.62, 0.80, 0.55))), 0.0); float suelo = 0.55 + 0.45 * smoothstep(0.0, 2.6, q.y);
        vC = base * (uSol * d * aSombra + uCielo * (0.62 + 0.38 * n.y) * (0.45 + 0.55 * aSombra) * suelo + uLamp * (0.42 + 0.3 * abs(n.x) + 0.25 * n.y) * suelo);
        vec4 w = modelMatrix * p; vX = w.x; gl_Position = projectionMatrix * viewMatrix * w; if (k <= 0.001) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      }`,
    fragmentShader: /* glsl */ `varying vec3 vC; varying float vX; ${SALIDA}
      void main() {
        #ifdef CORTE
          if (vX < -31.0) discard;
        #endif
        gl_FragColor = vec4(cwSrgb(cwTono(vC)), 1.0); }`,
  });
}

/** Sombra de contacto bajo mesas y gente: un disco blando. */
export function sombraContacto() {
  return new ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uEntra: { value: 0 }, uFuerza: { value: 0.4 } },
    vertexShader: /* glsl */ `attribute float aTurno, aRadio; varying vec2 vQ; varying float vE; uniform float uEntra;
      void main() { vQ = position.xz; vE = clamp(uEntra * 1.6 - aTurno * 0.6, 0.0, 1.0); vec4 p = instanceMatrix * vec4(position * vec3(aRadio, 1.0, aRadio), 1.0); gl_Position = projectionMatrix * viewMatrix * modelMatrix * p; }`,
    fragmentShader: /* glsl */ `varying vec2 vQ; varying float vE; uniform float uFuerza; void main() { float d = length(vQ); float a = smoothstep(1.0, 0.25, d) * uFuerza * vE; gl_FragColor = vec4(vec3(0.02, 0.03, 0.05) * a, a); }`,
    premultipliedAlpha: true,
  });
}

/** Bombillas: se encienden una detrás de otra siguiendo el cable. */
export function bombillas(escala: IUniform<number>) {
  return new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending, premultipliedAlpha: true, uniforms: { uLuces: { value: 0 }, uT: { value: 0 }, uEscala: escala },
    vertexShader: /* glsl */ `attribute float aTurno; varying float vE; uniform float uLuces, uT, uEscala;
      void main() { vE = smoothstep(aTurno * 0.8, aTurno * 0.8 + 0.2, uLuces) * (0.86 + 0.14 * sin(uT * 2.1 + aTurno * 91.0)); vec4 m = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * m; gl_PointSize = clamp(uEscala * 4.6 / -m.z, uEscala * 0.0085, uEscala * 0.034); }`,
    fragmentShader: /* glsl */ `varying float vE; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; float a = exp(-d * d * 9.0) * 1.0 + exp(-d * d * 2.6) * 0.20 * (1.0 - d); a = max(a, 0.0) * vE; gl_FragColor = vec4(vec3(1.0, 0.74, 0.42) * a + vec3(0.8, 0.7, 0.55) * exp(-d * d * 34.0) * vE, 0.0); }`,
  });
}

/** Haz de luz del escenario. */
export function haz(color: Vector3) {
  return new ShaderMaterial({
    transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, premultipliedAlpha: true, uniforms: { uC: { value: color }, uF: { value: 0 } },
    vertexShader: /* glsl */ `varying float vL; varying vec3 vN, vV; void main() { vL = uv.y; vec4 m = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-m.xyz); gl_Position = projectionMatrix * m; }`,
    fragmentShader: /* glsl */ `varying float vL; varying vec3 vN, vV; uniform vec3 uC; uniform float uF; void main() { float a = pow(vL, 1.8) * pow(abs(dot(vN, vV)), 1.6) * uF; gl_FragColor = vec4(uC * a, 0.0); }`,
  });
}

/** La pantalla del escenario: las ondas del mural en movimiento. */
export function pantalla() {
  return new ShaderMaterial({
    side: DoubleSide, uniforms: { uT: { value: 0 }, uF: { value: 0 } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `varying vec2 vUv; uniform float uT, uF;
      void main() { float x = vUv.x * 7.0 + 0.55 * sin(vUv.y * 6.5 + uT * 0.9) + uT * 0.35; float i = mod(floor(x), 5.0);
        vec3 c = i < 0.5 ? vec3(0.88, 0.21, 0.18) : i < 1.5 ? vec3(0.95, 0.55, 0.47) : i < 2.5 ? vec3(0.07, 0.71, 0.83) : i < 3.5 ? vec3(0.08, 0.40, 0.75) : vec3(0.36, 0.23, 0.47);
        gl_FragColor = vec4(mix(vec3(0.03, 0.05, 0.09), c, uF), 1.0); }`,
  });
}

/** Lluvia: rayas que caen sobre toda la placa menos bajo los techos. */
export function lluvia() {
  return new ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uF: { value: 0 } },
    vertexShader: /* glsl */ `attribute vec4 aGota; varying float vA; uniform float uT, uF;
      float techo(vec2 p) { vec2 d = min(p - vec2(1.3, 140.8), vec2(61.7, 214.2) - p); float k = min(d.x / 30.2, d.y / 20.7); if (k > 0.0) return 8.6 + 24.0 * min(1.0, k); if (p.x > 3.0 && p.x < 125.0 && p.y < 104.0) return 22.0; return 0.1; }
      void main() { float y0 = 78.0 - mod(aGota.z * 78.0 + uT * (62.0 + aGota.w * 22.0), 78.0); float s = techo(aGota.xy); vA = step(s, y0) * uF * step(aGota.w, uF);
        vec3 p = vec3(aGota.x, y0 + position.y * (3.2 + aGota.w * 2.2), aGota.y); vec4 m = viewMatrix * vec4(p, 1.0); m.x += position.x * 0.055; gl_Position = projectionMatrix * m; }`,
    fragmentShader: /* glsl */ `varying float vA; void main() { if (vA < 0.01) discard; float a = 0.42 * vA; gl_FragColor = vec4(vec3(0.80, 0.87, 0.95) * a, a); }`,
    premultipliedAlpha: true,
  });
}

/** Salpicaduras en el piso. */
export function salpicaduras() {
  return new ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uF: { value: 0 } },
    vertexShader: /* glsl */ `attribute vec4 aGota; varying float vK; varying vec2 vQ; uniform float uT; void main() { vK = fract(uT * 1.5 + aGota.z); vQ = position.xz; gl_Position = projectionMatrix * viewMatrix * vec4(aGota.x + position.x * (0.25 + vK * 1.1), 0.32, aGota.y + position.z * (0.25 + vK * 1.1), 1.0); }`,
    fragmentShader: /* glsl */ `varying float vK; varying vec2 vQ; uniform float uF; void main() { float d = length(vQ); float a = smoothstep(0.55, 0.8, d) * smoothstep(1.0, 0.85, d) * (1.0 - vK) * 0.55 * uF; gl_FragColor = vec4(vec3(0.92, 0.95, 1.0) * a, a); }`,
    premultipliedAlpha: true,
  });
}

/**
 * LA FOTO CON PROFUNDIDAD. Se pinta sobre toda la pantalla: la cámara de la maqueta llega al punto donde se tomó la foto y
 * la foto real se abre desde ahí. El mapa de profundidad mueve lo cercano más que lo lejano.
 */
export function fotoProfunda() {
  return new ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, premultipliedAlpha: true,
    uniforms: { tFoto: { value: null as Texture | null }, tProf: { value: null as Texture | null }, uAbre: { value: 0 }, uMira: { value: new Vector2() }, uCaja: { value: new Vector2(1, 1) }, uFoco: { value: new Vector2(0.5, 0.5) }, uZoom: { value: 1 }, uAspecto: { value: 1 } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: /* glsl */ `varying vec2 vUv; uniform sampler2D tFoto, tProf; uniform float uAbre, uZoom, uAspecto; uniform vec2 uMira, uCaja, uFoco;
      void main() {
        vec2 a = (vUv - uFoco) * vec2(uAspecto, 1.0); float r = uAbre * 1.9; float d = length(a); float m = smoothstep(r, r - 0.16, d + 0.05 * sin(atan(a.y, a.x) * 5.0 + uAbre * 5.0)); if (m <= 0.0) discard;
        vec2 c = (vUv - 0.5) * uCaja / uZoom; vec2 v = uMira * vec2(0.040, 0.026); vec2 p = c + 0.5; float h = 0.0; 
        for (int i = 0; i < 6; i++) { h = texture2D(tProf, p).r; p = c / (1.0 + (h - 0.3) * (uZoom - 1.0) * 0.55) + 0.5 - v * (h - 0.35); }
        vec3 f = texture2D(tFoto, clamp(p, 0.002, 0.998)).rgb; float bv = 1.0 - 0.22 * dot(vUv - 0.5, vUv - 0.5) * 2.0;
        gl_FragColor = vec4(f * bv * m, m);
      }`,
  });
}

/**
 * EL BARRIO (28-dic-2026): la manzana de verdad, que se pierde con la distancia. No usa transparencia de verdad: lo que está más
 * cerca reemplaza a lo de atrás y deja ver el cielo de la página por donde se borra; así no hay que ordenar nada.
 * `uVer` lo hace aparecer cuando termina de bajar, sin saltos.
 */
const LEJOS = /* glsl */ `uniform vec3 uBorde; uniform float uVer; vec4 cwLejos(vec3 c, vec3 p) {
  float d = length((p.xz - vec2(80.0, 110.0)) * vec2(1.0, 0.94)); float a = (1.0 - smoothstep(330.0, 545.0, d)) * uVer; if (a < 0.004) discard;
  c = mix(c, uBorde + 0.12 * c, 0.42 * smoothstep(90.0, 480.0, d)); return vec4(cwSrgb(cwTono(c)) * a, a); }`;
export function barrio(u: Comunes, ver: IUniform<number>, color: Texture, luz: Texture) {
  return new ShaderMaterial({
    side: DoubleSide, blending: NoBlending, uniforms: { ...u, uVer: ver, tColor: { value: color }, tLuz: { value: luz } },
    vertexShader: /* glsl */ `varying vec2 vUv; varying vec3 vP; void main() { vUv = uv; vP = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `varying vec2 vUv; varying vec3 vP; uniform sampler2D tColor, tLuz; uniform vec3 uSol, uCielo, uLamp, uK; ${SALIDA} ${LEJOS}
      void main() { vec3 c = texture2D(tColor, vUv).rgb; c = c * c * (c * 0.305306011 + 0.682171111) + c * 0.012522878; vec3 l = texture2D(tLuz, vUv).rgb; l = l * l * uK;
        gl_FragColor = cwLejos(c * (l.r * uSol + max(l.g, 0.05) * uCielo + l.b * uLamp), vP); }`,
  });
}
/** Ventanas: de día reflejan el cielo; al caer la tarde se encienden, unas sí y otras no. uv = (azar, altura). */
export function ventanas(u: Comunes, ver: IUniform<number>) {
  return new ShaderMaterial({
    side: DoubleSide, blending: NoBlending, uniforms: { ...u, uVer: ver },
    vertexShader: /* glsl */ `varying vec2 vUv; varying vec3 vP; void main() { vUv = uv; vP = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `varying vec2 vUv; varying vec3 vP; uniform vec3 uLamp, uCielo; ${SALIDA} ${LEJOS}
      void main() { float f = fract(vUv.x * 37.7); vec3 on = mix(vec3(1.0, 0.72, 0.40), vec3(0.82, 0.88, 1.0), step(0.78, f)) * (0.35 + 0.65 * fract(vUv.x * 91.3)) * step(0.56, vUv.x);
        gl_FragColor = cwLejos(vec3(0.02, 0.027, 0.04) + uCielo * (0.05 + 0.13 * vUv.y) + uLamp.r * on * 0.62, vP); }`,
  });
}
/** Carros y árboles del barrio: copias con color por vértice; el blanco puro toma el tinte de cada copia. */
export function copiaBarrio(u: Comunes, ver: IUniform<number>, hoja: Texture) {
  return new ShaderMaterial({
    side: DoubleSide, blending: NoBlending, uniforms: { ...u, uVer: ver, tDet: { value: hoja } },
    vertexShader: /* glsl */ `attribute vec3 color, aTinte; varying vec3 vC, vP, vN; varying float vH; uniform vec3 uSol, uCielo, uLamp;
      void main() { vec4 p = instanceMatrix * vec4(position, 1.0); vec3 n = normalize(mat3(instanceMatrix) * normal); vec3 b = color.r > 0.95 ? aTinte : color; float d = max(dot(n, normalize(vec3(-0.62, 0.80, 0.55))), 0.0);
        vC = b * (uSol * d + uCielo * (0.62 + 0.38 * n.y) * (0.55 + 0.45 * smoothstep(0.0, 4.0, p.y)) + uLamp * 0.10); vP = p.xyz; vN = abs(n); vH = step(color.r * 1.05, color.g); gl_Position = projectionMatrix * viewMatrix * p; }`,
    fragmentShader: /* glsl */ `varying vec3 vC, vP, vN; varying float vH; uniform sampler2D tDet; ${SALIDA} ${LEJOS}
      void main() { vec2 q = vN.y > max(vN.x, vN.z) ? vP.xz : (vN.x > vN.z ? vP.zy : vP.xy); float d = texture2D(tDet, q / 7.0).r * 0.6 + texture2D(tDet, q / 17.0 + 0.3).r * 0.4; gl_FragColor = cwLejos(vC * mix(1.0, 0.18 + 1.75 * d * d + 0.35 * d, vH), vP); }`,
  });
}
