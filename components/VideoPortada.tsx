"use client";

import { useEffect, useRef, useState } from "react";
import type { Idioma } from "@/lib/i18n";

/**
 * EL VIDEO DE LA PORTADA (23-dic-2026).
 *
 * Son las tomas del recorrido que ya corre en Meta —el anuncio que más solicitudes trajo en diciembre—,
 * sin las dos visualizaciones hechas con IA: solo el lugar y una producción anterior, sin caras.
 *
 * La foto manda y el video espera: la primera pantalla es una foto con prioridad (la pone el servidor, en
 * `children`), y los 1,8 MB del video se piden cuando la página ya cargó. No se piden con «ahorro de datos» ni
 * con movimiento reducido. Lleva botón de pausa porque dura más de cinco segundos (WCAG 2.2.2) y se detiene
 * solo cuando sale de la pantalla.
 */
export default function VideoPortada({ lang, children }: { lang: Idioma; children: React.ReactNode }) {
  const es = lang === "es";
  const video = useRef<HTMLVideoElement>(null);
  const [corre, setCorre] = useState(false);
  const [listo, setListo] = useState(false);
  const pausado = useRef(false);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const red = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || red?.saveData || /2g/.test(red?.effectiveType ?? "")) return;

    let espera = 0;
    const pedir = () => { espera = window.setTimeout(() => { v.src = "/video/portada.mp4"; setListo(true); }, 600); };
    if (document.readyState === "complete") pedir();
    else window.addEventListener("load", pedir, { once: true });

    const io = new IntersectionObserver(([e]) => {
      if (!v.src || pausado.current) return;
      if (e.isIntersecting) void v.play().catch(() => {});
      else v.pause();
    }, { threshold: 0.15 });
    io.observe(v);
    return () => { window.clearTimeout(espera); window.removeEventListener("load", pedir); io.disconnect(); };
  }, []);

  function alternar() {
    const v = video.current;
    if (!v) return;
    pausado.current = !v.paused;
    if (v.paused) void v.play().catch(() => {});
    else v.pause();
  }

  return (
    <figure className="pt-medio">
      {children}
      <video
        ref={video} muted loop playsInline autoPlay preload="none" aria-hidden="true" tabIndex={-1}
        className={corre ? "se-ve" : undefined}
        onPlaying={() => setCorre(true)}
      />
      {listo && (
        <button type="button" className="pt-pausa" onClick={alternar} aria-label={es ? "Pausar o reanudar el video" : "Pause or play the video"}>
          <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true" fill="currentColor"><path d="M3 2h3v12H3zM10 2h3v12h-3z" /></svg>
        </button>
      )}
      <figcaption>
        {es ? "El lugar hoy y escenas de una producción anterior" : "The venue today, and scenes from a past production"}
      </figcaption>
    </figure>
  );
}
