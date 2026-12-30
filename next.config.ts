import type { NextConfig } from "next";

/**
 * ─────────────────────────────────────────────────────────────────────────────
 * POR QUÉ ESTE ARCHIVO NO EXISTÍA Y AHORA SÍ
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * El proyecto corría con los valores por defecto, y dos de ellos costaban caro
 * en un sitio que es, esencialmente, fotografías de un sitio que no se puede
 * visitar:
 *
 * 1. **El optimizador servía WebP y no AVIF.** AVIF pesa entre un 20 % y un
 *    40 % menos que WebP con la misma calidad, y lo entienden todos los
 *    navegadores que importan desde 2024. Se ponen los dos y el navegador
 *    escoge: quien no admita AVIF recibe WebP como hasta ahora.
 *
 * 2. **`Cache-Control: max-age=60, must-revalidate`.** Medido el 9-sep-2026:
 *    un minuto. Las fotos del predio no cambian nunca —y si cambian, cambia el
 *    nombre del archivo—, así que revalidar cada minuto obliga a rehacer el
 *    trabajo una y otra vez y hace que la segunda visita sea tan lenta como la
 *    primera. Un año es lo correcto para contenido inmutable.
 *
 * El otro problema del mismo día, el gordo, no se arregla aquí sino en
 * `lib/imagen.ts`: la galería pedía los archivos ORIGINALES, saltándose el
 * optimizador entero. 5.676 KB de los 6.415 KB de la portada.
 */
const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    /** Un año. Las fotos son inmutables; si una cambia, cambia su nombre. */
    minimumCacheTTL: 31536000,
    /**
     * Desde Next 15.4 hay que declarar las calidades que se van a pedir: las que
     * no estén en esta lista se rechazan. Son las tres que usa `lib/imagen.ts`
     * —70 para fotografía, 78 para el visor a pantalla completa, 45 para la foto de la portada, que va bajo un
     * velo oscuro y la tapa el video a los tres segundos— más la 75 por
     * defecto de `next/image`, que usan las páginas que no pasan por el helper.
     */
    qualities: [45, 70, 75, 78],
  },
  /**
   * La página del espacio techado se llamaba /tiki-hut. Daniel, 22-sep: fuera
   * «palapa» y «Tiki Hut», ahora es «el Pabellón». La dirección vieja la tienen
   * Google, los enlaces de sitio de Google Ads y quien la haya guardado: redirige
   * permanente (308) para no perder a nadie ni lo indexado.
   */
  /**
   * CABECERAS DE SEGURIDAD (30-sep, auditoría de calidad). Las seis que marcaba como ausentes, menos dos a
   * propósito:
   *  · HSTS sin includeSubDomains: clubwynwood.com tiene subdominios de correo de GoDaddy y Microsoft 365
   *    (email., autodiscover.) que no controlamos; forzarles HTTPS podría dejarlos sin servicio.
   *  · Sin Content-Security-Policy completa: GTM, GA4, Google Ads y el píxel cargan scripts de varios
   *    dominios y una política estricta los rompería en silencio. Solo se fija frame-ancestors.
   */
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
      ],
    }, {
      // Las salas del recorrido interior: al volver a una se leen de la caché, sin preguntar al servidor.
      source: "/interior/:path*",
      headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
    }];
  },
  async redirects() {
    return [
      { source: "/es/tiki-hut", destination: "/es/el-pabellon", permanent: true },
      { source: "/en/tiki-hut", destination: "/en/the-pavilion", permanent: true },
      // La invitación al evento del 18-nov-2026, ya pasado: quien conserve el enlace busca el inmueble.
      { source: "/es/preview", destination: "/es/alquiler-largo-plazo-wynwood", permanent: false },
      { source: "/en/preview", destination: "/en/long-term-lease-wynwood", permanent: false },
      { source: "/tiki-hut", destination: "/es/el-pabellon", permanent: true },
    ];
  },
};

export default nextConfig;
