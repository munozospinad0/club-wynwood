"use client";

import { useEffect, useRef, useState } from "react";
import type { Idioma } from "@/lib/i18n";
import { ev } from "@/lib/medicion";
import { Pausa, Reproducir } from "./Iconos";

/**
 * DESDE ARRIBA (28-dic-2026). Daniel: «las mismas fotos que tenemos, hacerlas animadas». Cuatro aéreas reales que se mueven como si
 * el dron avanzara: de la ciudad a la manzana, al Pabellón y a una noche con gente. Los clips salen de las fotos con su propia
 * profundidad (maqueta-3d/aereas/clips.py, carpeta privada): no se inventa nada. Solo baja el que se ve y el que sigue; con ahorro
 * de datos o movimiento reducido quedan las fotos quietas.
 */
const TOMAS = [
  { id: "ciudad", es: "La ciudad", en: "The city", altEs: "Wynwood desde el aire, con el centro de Miami y la bahía al fondo", altEn: "Wynwood from the air, with downtown Miami and the bay behind" },
  { id: "manzana", es: "La manzana", en: "The block", altEs: "El predio completo desde el dron: el edificio, el jardín, el Pabellón y el estacionamiento", altEn: "The whole property from the drone: building, garden, Pavilion and parking" },
  { id: "pabellon", es: "El Pabellón", en: "The Pavilion", altEs: "El techo de paja del Pabellón entre palmeras reales", altEn: "The Pavilion's thatched roof among royal palms" },
  { id: "noche", es: "De noche", en: "At night", altEs: "Una producción anterior al anochecer, vista desde arriba", altEn: "A past production at dusk, seen from above" },
] as const;
const T = { es: { aria: "El lugar desde el aire", pausa: "Pausar", sigue: "Reproducir", pie: "Fotos reales, con retoques y puestas en movimiento." }, en: { aria: "The venue from the air", pausa: "Pause", sigue: "Play", pie: "Real photos, retouched and set in motion." } } as const;

export default function Aereas({ lang }: { lang: Idioma }) {
  const t = T[lang]; const raiz = useRef<HTMLDivElement>(null); const videos = useRef<Array<HTMLVideoElement | null>>([]);
  const [n, setN] = useState(0); const [quieto, setQuieto] = useState(true); const [pausa, setPausa] = useState(false); const [cerca, setCerca] = useState(false); const [suf, setSuf] = useState("");

  useEffect(() => {
    const ahorro = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData; if (ahorro || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setSuf(matchMedia("(max-aspect-ratio: 1/1)").matches ? "-v" : ""); setQuieto(false);
    const io = new IntersectionObserver((e) => setCerca(e[e.length - 1].isIntersecting), { threshold: 0.25 }); if (raiz.current) io.observe(raiz.current); return () => io.disconnect();
  }, []);
  useEffect(() => { videos.current.forEach((v, i) => { if (!v) return; if (i === n && cerca && !pausa) void v.play().catch(() => {}); else v.pause(); }); }, [n, cerca, pausa, quieto]);

  const ir = (i: number) => { const v = videos.current[i]; if (v) v.currentTime = 0; setN(i); };
  return (
    <div ref={raiz} className="aer" role="group" aria-label={t.aria}>
      {TOMAS.map((x, i) => (
        <div key={x.id} className={`aer-toma${i === n ? " activa" : ""}`} aria-hidden={i !== n}>
          <picture>
            <source media="(max-aspect-ratio: 1/1)" srcSet={`/aereas/${x.id}-v.webp`} width={864} height={1080} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/aereas/${x.id}.webp`} width={1600} height={900} alt={lang === "es" ? x.altEs : x.altEn} loading="lazy" decoding="async" />
          </picture>
          {!quieto && <video ref={(e) => { videos.current[i] = e; }} src={cerca && (i === n || i === (n + 1) % TOMAS.length) ? `/aereas/${x.id}${suf}.mp4` : undefined} muted playsInline preload="auto" aria-hidden="true" onEnded={() => ir((i + 1) % TOMAS.length)} />}
        </div>
      ))}
      <div className="aer-mandos">
        {TOMAS.map((x, i) => <button key={x.id} type="button" aria-pressed={i === n} onClick={() => { ir(i); ev("view_plate", { plate_name: "aereas", photo: x.id }); }}>{lang === "es" ? x.es : x.en}</button>)}
        {!quieto && <button type="button" className="aer-pausa" onClick={() => setPausa((p) => !p)} aria-label={pausa ? t.sigue : t.pausa}>{pausa ? <Reproducir /> : <Pausa />}</button>}
      </div>
      <p>{t.pie}</p>
    </div>
  );
}
