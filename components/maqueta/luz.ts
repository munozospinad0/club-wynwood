import { Color, Vector3 } from "three";

/**
 * LA LUZ DE LA MAQUETA. En las texturas vienen horneados por separado cuánto sol, cuánto cielo y cuánta lámpara le llega a
 * cada punto; aquí se dice de qué color y con qué fuerza va cada uno. Por eso la misma maqueta puede amanecer, llover y
 * anochecer sin calcular una sola sombra en el teléfono.
 */
export type Luz = "dia" | "lluvia" | "tarde" | "noche";

const c = (hex: string, f: number) => { const k = new Color(hex); return new Vector3(k.r * f, k.g * f, k.b * f); };

export const LUCES: Record<Luz, { sol: Vector3; cielo: Vector3; lamp: Vector3; borde: Vector3 }> = {
  dia: { sol: c("#fff0d8", 2.15), cielo: c("#c9dcf5", 0.86), lamp: c("#ffb46a", 0), borde: c("#cfd8e4", 0.9) },
  lluvia: { sol: c("#dfe6ee", 0.16), cielo: c("#b7c5d6", 0.92), lamp: c("#ffb46a", 0.5), borde: c("#8fa0b5", 0.7) },
  tarde: { sol: c("#ff8f56", 0.62), cielo: c("#8f86c4", 0.42), lamp: c("#ffab5e", 0.78), borde: c("#3a3f66", 0.8) },
  noche: { sol: c("#7f9bdc", 0.05), cielo: c("#5d74b8", 0.13), lamp: c("#ffa65a", 1.02), borde: c("#16243a", 1) },
};

/** Tono y salida: el operador neutro de Khronos conserva los colores del mural; los curvos los lavan. */
export const SALIDA = /* glsl */ `
vec3 cwTono(vec3 c) {
  float x = min(c.r, min(c.g, c.b));
  float o = x < 0.08 ? x - 6.25 * x * x : 0.04;
  c -= o;
  float p = max(c.r, max(c.g, c.b));
  if (p < 0.76) return c;
  float d = 1.0 - 0.76;
  float n = 1.0 - d * d / (p + d - 0.76);
  c *= n / p;
  float g = 1.0 - 1.0 / (0.15 * (p - n) + 1.0);
  return mix(c, vec3(n), g);
}
vec3 cwSrgb(vec3 c) { return mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
`;
