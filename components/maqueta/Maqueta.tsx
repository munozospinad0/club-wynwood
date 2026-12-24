"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Idioma } from "@/lib/i18n";
import { SLIDES } from "@/lib/maqueta";
import { ev } from "@/lib/medicion";
import { Cerrar, Flecha, FlechaAbajo, FlechaArriba, Pausa, Reproducir } from "../Iconos";
import type { Motor } from "./motor";

/** El interior solo se descarga cuando alguien entra. */
const Interior = dynamic(() => import("../interior/Interior"), { ssr: false });

/**
 * EL RECORRIDO EN 3D: la portada del sitio y la página de los anuncios (24-dic-2026).
 *
 * Daniel: «que cada slide sea un despliegue 3D increíble, más cómodo, más sencillo de usar». Un slide por pantalla: se baja la
 * página, se tocan las flechas o se deja correr solo. Cada uno mueve la cámara y hace pasar una sola cosa (lib/maqueta.ts).
 *
 * El texto es HTML normal que baja con la página: se lee sin JavaScript, sin WebGL, con lector de pantalla y lo ven los
 * buscadores. La maqueta va detrás, fija. Mientras carga (y si el equipo no puede con ella, o pidió ahorrar datos) se ve una
 * imagen fija de la misma cámara, sacada del propio motor: public/maqueta/fijas/.
 */
const T = {
  es: { aria: "Recorrido en 3D por Club Wynwood", fecha: "Consultar mi fecha", explora: "Recorrerlo en 3D", sigue: "Siguiente", antes: "Anterior", real: "Ver la foto real", cerrar: "Volver a la maqueta", entrar: "Entrar al edificio", gira: "Arrastra para girar", corre: "Ver solo", pausa: "Pausar", mas: { jardin: "Todo sobre el Jardín", pabellon: "Todo sobre el Pabellón" }, nota: "Maqueta a escala según el plano del predio; las medidas se confirman en la visita. Mesas, gente, luces y escenario son un ejemplo: los trae tu equipo.", paso: "Parada" },
  en: { aria: "3D tour of Club Wynwood", fecha: "Check my date", explora: "Tour it in 3D", sigue: "Next", antes: "Previous", real: "See the real photo", cerrar: "Back to the model", entrar: "Step inside", gira: "Drag to look around", corre: "Play tour", pausa: "Pause", mas: { jardin: "More about the Garden", pabellon: "More about the Pavilion" }, nota: "Scale model based on the site plan; measurements are confirmed at the site visit. Tables, guests, lights and stage are an example: your team brings them.", paso: "Stop" },
} as const;
const SEGUNDOS = 8;

export default function Maqueta({ lang, enlaces, destino = "disponibilidad" }: { lang: Idioma; enlaces: { jardin: string; pabellon: string }; destino?: string }) {
  const t = T[lang]; const raiz = useRef<HTMLElement>(null); const lienzo = useRef<HTMLCanvasElement>(null); const motor = useRef<Motor | null>(null); const textos = useRef<Array<HTMLElement | null>>([]);
  const [i, setI] = useState(0); const [listo, setListo] = useState(false); const [fijas, setFijas] = useState(false); const [foto, setFoto] = useState(false); const [solo, setSolo] = useState(false); const [giro, setGiro] = useState(false); const [dentro, setDentro] = useState(false);
  const actual = useRef(0); const adentro = useRef(false); const s = SLIDES[i];

  const irA = useCallback((n: number, quien = "flecha") => {
    if (n >= SLIDES.length) { setSolo(false); document.getElementById(destino)?.scrollIntoView({ behavior: "smooth" }); return; }
    textos.current[Math.max(0, n)]?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); if (quien !== "solo") setSolo(false);
  }, [destino]);

  /** Mismos nombres que tenía el recorrido narrado: `view_plate` por slide y los de video de GA4 para saber hasta dónde llega la gente. */
  const visto = useRef(new Set<number>());
  const medir = (n: number) => {
    ev("view_plate", { plate_name: "maqueta", chapter: SLIDES[n].id, step: n + 1 }); if (n === 0 || visto.current.has(n)) return; visto.current.add(n);
    const d = { video_title: `Recorrido 3D · ${lang.toUpperCase()}`, video_provider: "clubwynwood", video_url: location.pathname, lang, chapter: SLIDES[n].id, video_percent: Math.round((n / (SLIDES.length - 1)) * 100) };
    if (visto.current.size === 1) ev("video_start", d); if (n === SLIDES.length - 1) ev("video_complete", d); else ev("video_progress", d);
  };

  // El slide activo es el que cruza la mitad de la pantalla.
  useEffect(() => {
    const io = new IntersectionObserver((l) => { for (const e of l) if (e.isIntersecting) { const n = Number((e.target as HTMLElement).dataset.n); if (n === actual.current) continue; actual.current = n; setI(n); setFoto(false); motor.current?.ir(n); motor.current?.precargar(SLIDES[n].foto); medir(n); } }, { rootMargin: "-50% 0px -50% 0px" });
    textos.current.forEach((x) => x && io.observe(x)); return () => io.disconnect();
    // `medir` solo lee el idioma, que no cambia sin cambiar de página.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // El motor entra después de que la página cargó: la primera imagen y el botón no lo esperan.
  useEffect(() => {
    const c = lienzo.current, r = raiz.current; if (!c || !r) return; let vivo = true; let m: Motor | null = null; let ro: ResizeObserver | null = null; let io: IntersectionObserver | null = null;
    const ahorro = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData; const prueba = document.createElement("canvas").getContext("webgl2");
    if (ahorro || !prueba) { setFijas(true); return; } prueba.getExtension("WEBGL_lose_context")?.loseContext();
    const entrar = async () => {
      try {
        const { Motor } = await import("./motor"); if (!vivo) return; const liviano = window.matchMedia("(max-width: 900px), (pointer: coarse)").matches;
        m = new Motor(c, SLIDES, { base: "/maqueta/", liviano, quieto: window.matchMedia("(prefers-reduced-motion: reduce)").matches, alListo: () => { if (vivo) setListo(true); } });
        motor.current = m; if (process.env.NODE_ENV !== "production" || location.search.includes("maqueta=qa")) (window as unknown as { __cw: Motor }).__cw = m;
        m.ir(actual.current); ro = new ResizeObserver(() => m?.medir()); ro.observe(c); io = new IntersectionObserver((e) => m?.ver(e[e.length - 1].isIntersecting && !adentro.current)); io.observe(r); await m.cargar();
      } catch (e) { console.warn("maqueta", e); if (vivo) setFijas(true); }
    };
    const cuando = () => { if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(() => void entrar(), { timeout: 1500 }); else setTimeout(() => void entrar(), 300); };
    if (document.readyState === "complete") cuando(); else window.addEventListener("load", cuando, { once: true });
    const oculto = () => m?.ver(!document.hidden && !adentro.current); document.addEventListener("visibilitychange", oculto);
    return () => { vivo = false; window.removeEventListener("load", cuando); document.removeEventListener("visibilitychange", oculto); ro?.disconnect(); io?.disconnect(); m?.destruir(); motor.current = null; };
  }, []);

  // El color de la barra de arriba acompaña a la luz del slide mientras la maqueta esté debajo de ella.
  useEffect(() => {
    const h = document.documentElement, r = raiz.current; if (!r) return;
    const io = new IntersectionObserver((e) => { const v = e[e.length - 1].isIntersecting; if (v) h.dataset.maqueta = SLIDES[actual.current].oscuro ? "oscuro" : "claro"; else delete h.dataset.maqueta; }, { rootMargin: "-2px 0px -92% 0px" });
    io.observe(r); return () => { io.disconnect(); delete h.dataset.maqueta; };
  }, []);
  useEffect(() => { const h = document.documentElement; if (h.dataset.maqueta) h.dataset.maqueta = s.oscuro ? "oscuro" : "claro"; }, [s.oscuro]);

  // Correr solo: también con ?recorrido=auto, que es el enlace que ya está compartido.
  useEffect(() => { if (new URLSearchParams(location.search).get("recorrido") === "auto") { const x = setTimeout(() => { irA(1, "solo"); setSolo(true); }, 2200); return () => clearTimeout(x); } }, [irA]);
  useEffect(() => { if (!solo || foto || dentro) return; const x = setTimeout(() => irA(i + 1, "solo"), SEGUNDOS * 1000); return () => clearTimeout(x); }, [solo, i, foto, dentro, irA]);
  useEffect(() => { const f = () => { irA(1, "solo"); setSolo(true); }; window.addEventListener("cw-recorrido", f); return () => window.removeEventListener("cw-recorrido", f); }, [irA]);
  useEffect(() => { if (!foto) return; const f = (e: KeyboardEvent) => { if (e.key === "Escape") cerrar(); }; window.addEventListener("keydown", f); return () => window.removeEventListener("keydown", f); });

  // El interior: con el botón del último slide, o directo con ?interior=1 (enlace para compartir).
  useEffect(() => { if (new URLSearchParams(location.search).has("interior")) setDentro(true); }, []);
  const entrarAdentro = () => { setSolo(false); setDentro(true); ev("select_zone", { zone: "interior" }); };
  useEffect(() => { adentro.current = dentro; motor.current?.ver(!dentro); }, [dentro, listo]);   // un solo motor dibujando a la vez

  const abrir = () => { if (!s.foto) return; setSolo(false); setFoto(true); void motor.current?.abrirFoto(s.foto); ev("toggle_layer", { layer: "foto_real", zone: s.id }); };
  const cerrar = () => { setFoto(false); motor.current?.cerrarFoto(); };

  return (
    <section ref={raiz} className={`mq${listo ? " mq-lista" : ""}${foto ? " mq-con-foto" : ""}${s.oscuro ? " mq-oscuro" : ""}`} id="terreno" aria-label={t.aria} data-luz={s.luz} data-slide={s.id}>
      <div className="mq-escena">
        <div className="mq-cielos" aria-hidden="true"><i data-l="dia" /><i data-l="lluvia" /><i data-l="tarde" /><i data-l="noche" /></div>
        {/* La primera imagen: la misma cámara del motor, ya dibujada. Es lo que pinta primero. */}
        {(fijas ? SLIDES : SLIDES.slice(0, 1)).map((x, n) => (
          <picture key={x.id} className={`mq-fija${n === i || !fijas ? " activa" : ""}`}>
            <source media="(max-aspect-ratio: 9/10)" srcSet={`/maqueta/fijas/${x.id}-v.webp`} width={900} height={1600} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/maqueta/fijas/${x.id}.webp`} width={1920} height={1080} alt="" fetchPriority={n === 0 ? "high" : "auto"} loading={n === 0 ? "eager" : "lazy"} decoding="async" />
          </picture>
        ))}
        <canvas ref={lienzo} className="mq-lienzo" aria-hidden="true"
          onPointerDown={(e) => { if (e.pointerType === "mouse") e.currentTarget.setPointerCapture(e.pointerId); motor.current?.agarrar(e.clientX, e.clientY); }}
          onPointerMove={(e) => { const m = motor.current; if (!m) return; if (e.buttons) { m.arrastrar(e.clientX, e.clientY); if (!giro) setGiro(true); } else if (e.pointerType === "mouse") m.apuntar((e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2); }}
          onPointerUp={() => motor.current?.soltar()} onPointerCancel={() => motor.current?.soltar()} />
        <div className="mq-velo" aria-hidden="true" />

        {foto && s.foto && (
          <div className="mq-foto">
            {fijas && <img src={s.foto.src} alt="" />}
            <p role="status"><span className="mq-oculto">{s.foto.alt[lang]}. </span>{s.foto.pie[lang]}</p>
            <button type="button" className="mq-pildora mq-blanca" onClick={cerrar} autoFocus><Cerrar /> {t.cerrar}</button>
          </div>
        )}

        <div className="mq-mandos" role="group" aria-label={t.aria}>
          <button type="button" className="mq-redondo" onClick={() => irA(i - 1)} disabled={i === 0} aria-label={t.antes}><FlechaArriba /></button>
          <ol>
            {SLIDES.map((x, n) => (
              <li key={x.id}><button type="button" aria-label={`${t.paso} ${n + 1}: ${x.titulo[lang]}`} aria-current={n === i ? "step" : undefined} onClick={() => { ev("select_zone", { zone: x.id }); irA(n); }}>{solo && n === i && <span className="mq-avance" style={{ animationDuration: `${SEGUNDOS}s` }} />}</button></li>
            ))}
          </ol>
          <button type="button" className="mq-redondo" onClick={() => irA(i + 1)} aria-label={t.sigue}><FlechaAbajo /></button>
          <button type="button" className="mq-redondo mq-solo" onClick={() => setSolo((v) => !v)} aria-pressed={solo} aria-label={solo ? t.pausa : t.corre}>{solo ? <Pausa /> : <Reproducir />}</button>
        </div>
        {listo && !giro && i > 0 && !foto && <p className="mq-pista" aria-hidden="true">{t.gira}</p>}
      </div>

      {dentro && <Interior lang={lang} destino={destino} alCerrar={() => setDentro(false)} />}

      <div className="mq-slides">
        {SLIDES.map((x, n) => {
          const H = n === 0 ? "h1" : "h2"; const enlace = x.id === "jardin" ? enlaces.jardin : x.id === "pabellon" ? enlaces.pabellon : null;
          return (
            <article key={x.id} data-n={n} ref={(e) => { textos.current[n] = e; }} className={`mq-slide${n === i ? " activo" : ""}`} data-oscuro={x.oscuro || undefined}>
              <div className="mq-texto">
                <H>{x.titulo[lang]}</H>
                <p className="mq-linea">{x.linea[lang]}</p>
                {(x.dato || x.dato2) && (
                  <dl className="mq-datos">{[x.dato, x.dato2].map((d) => d && <div key={d.cifra}><dt>{lang === "en" ? d.cifra.replace(".", ",") : d.cifra}</dt><dd>{d[lang]}</dd></div>)}</dl>
                )}
                <div className="mq-acciones">
                  {n === 0 && <><a className="boton boton-claro" href={`#${destino}`}>{t.fecha}<Flecha /></a><button type="button" className="boton boton-hueco" onClick={() => irA(1)}>{t.explora}</button></>}
                  {x.id === "edificio" && <button type="button" className="boton boton-claro" onClick={entrarAdentro} tabIndex={n === i ? 0 : -1}>{t.entrar}<Flecha /></button>}
                  {x.foto && <button type="button" className="mq-pildora" onClick={abrir} tabIndex={n === i ? 0 : -1}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={x.foto.src.replace(".webp", "-mini.webp")} width={96} height={72} alt="" loading="lazy" decoding="async" />{t.real}</button>}
                  {enlace && <a className="mq-enlace" href={enlace}>{t.mas[x.id as "jardin" | "pabellon"]}</a>}
                </div>
                {n === SLIDES.length - 1 && <p className="mq-nota">{t.nota}</p>}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
