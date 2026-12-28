"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Idioma } from "@/lib/i18n";
import { ESTACIONES, VERSION_INTERIOR, type EstacionId } from "@/lib/interior";
import { ev } from "@/lib/medicion";
import { Cerrar, Flecha, FlechaDer, FlechaIzq } from "../Iconos";
import type { MotorInterior, Punto } from "./motor";
import "@/app/interior3d.css";

/**
 * EL EDIFICIO POR DENTRO, a pantalla completa. Se arrastra para mirar y se toca el piso (o la lista) para caminar.
 * «Vacío / Montado» es el argumento del club hecho botón: se alquila el espacio; lo de adentro lo pones tú.
 */
const T = {
  es: { titulo: "Recorrido por dentro del edificio", cerrar: "Salir", paradas: "Espacios", vacio: "Vacío", montado: "Montado", estado: "Cómo se ve", ir: "Ir a", fecha: "Consultar mi fecha", pista: "Arrastra para mirar. Elige un espacio para caminar.", nota: "Visualización hecha con los planos y las fotos del edificio. Pintura, muebles y montaje son un ejemplo.", carga: "Abriendo el edificio", antes: "Espacio anterior", sigue: "Espacio siguiente", falla: "Este equipo no pudo abrir el recorrido. Aquí están las vistas." },
  en: { titulo: "Tour inside the building", cerrar: "Exit", paradas: "Spaces", vacio: "Empty", montado: "Set up", estado: "How it looks", ir: "Go to", fecha: "Check my date", pista: "Drag to look around. Pick a space to walk there.", nota: "Rendering based on the building's plans and photos. Paint, furniture and setup are an example.", carga: "Opening the building", antes: "Previous space", sigue: "Next space", falla: "This device couldn't open the tour. Here are the views." },
} as const;

export default function Interior({ lang, destino, alCerrar }: { lang: Idioma; destino: string; alCerrar: () => void }) {
  const t = T[lang]; const caja = useRef<HTMLDialogElement>(null); const lienzo = useRef<HTMLCanvasElement>(null); const motor = useRef<MotorInterior | null>(null); const lista = useRef<HTMLOListElement>(null); const apoyo = useRef<[number, number] | null>(null);
  const [est, setEst] = useState<EstacionId>("entrada"); const [montado, setMontado] = useState(true); const [listo, setListo] = useState(false); const [falla, setFalla] = useState(false); const [tocado, setTocado] = useState(false); const [espera, setEspera] = useState(false); const [puntos, setPuntos] = useState<Punto[]>([]);
  const n = ESTACIONES.findIndex((e) => e.id === est); const e = ESTACIONES[n];

  useEffect(() => {
    const d = caja.current, c = lienzo.current; if (!d || !c) return; d.showModal(); d.focus(); let m: MotorInterior | null = null, vivo = true, ro: ResizeObserver | null = null; ev("view_plate", { plate_name: "interior", chapter: "entrada", step: 1 });
    // Un punto que cae debajo del texto o de los botones no se muestra.
    const libre = (q: Punto) => [...d.querySelectorAll(".in3-texto > *, footer > a, footer > nav")].every((x) => { const r = x.getBoundingClientRect(); return q.x < r.left - 40 || q.x > r.right + 40 || q.y < r.top - 22 || q.y > r.bottom + 60; });
    const antes = document.documentElement.style.overflow; document.documentElement.style.overflow = "hidden";
    void (async () => {
      try {
        const { MotorInterior } = await import("./motor"); if (!vivo) return;
        m = new MotorInterior(c, { base: "/interior/", liviano: window.matchMedia("(max-width: 900px), (pointer: coarse)").matches, quieto: window.matchMedia("(prefers-reduced-motion: reduce)").matches, alPuntos: (p) => { if (vivo) setPuntos(p.map((q) => ({ ...q, ver: q.ver && libre(q) }))); } }); motor.current = m;
        if (location.search.includes("maqueta=qa")) (window as unknown as { __int: MotorInterior }).__int = m;
        await m.cargar("entrada"); if (!vivo) return; ro = new ResizeObserver(() => m?.medir()); ro.observe(c); setListo(true);
      } catch (x) { console.warn("interior", x); if (vivo) setFalla(true); }
    })();
    return () => { vivo = false; ro?.disconnect(); m?.destruir(); motor.current = null; document.documentElement.style.overflow = antes; };
  }, []);

  const ir = useCallback(async (id: EstacionId) => {
    setTocado(true); if (falla) { setEst(id); return; } const m = motor.current; if (!m || m.ocupado || id === m.est) return; setEspera(true); setPuntos([]);
    try { if (await m.ir(id)) { setEst(id); ev("view_plate", { plate_name: "interior", chapter: id, step: ESTACIONES.findIndex((x) => x.id === id) + 1 }); } } catch (x) { console.warn("interior", x); setFalla(true); setEst(id); } finally { setEspera(false); }
  }, [falla]);
  const montar = async (si: boolean) => { if (falla) { setMontado(si); return; } const m = motor.current; if (!m || m.ocupado || si === montado) return; setEspera(true); setMontado(si); try { if (await m.montar(si)) { ev("toggle_layer", { layer: si ? "interior_montado" : "interior_vacio", zone: est }); } } catch (x) { console.warn("interior", x); setFalla(true); } finally { setEspera(false); } };
  useEffect(() => { lista.current?.querySelector<HTMLElement>("[aria-current]")?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" }); }, [est]);

  return (
    <dialog ref={caja} tabIndex={-1} className={`in3${listo || falla ? " in3-lista" : ""}`} aria-label={t.titulo} onClose={alCerrar}>
      <picture hidden={listo && !falla}>
        <source media="(max-aspect-ratio: 1/1)" srcSet={`/interior/fija-${est}-${montado ? "montado" : "vacio"}-v.webp${VERSION_INTERIOR}`} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="in3-fija" src={`/interior/fija-${est}-${montado ? "montado" : "vacio"}.webp${VERSION_INTERIOR}`} alt={falla ? `${e.nombre[lang]}. ${e.linea[lang]}` : ""} />
      </picture>
      <canvas ref={lienzo} hidden={falla} tabIndex={0} aria-label={`${e.nombre[lang]}. ${e.linea[lang]}`}
        onPointerDown={(x) => { x.currentTarget.setPointerCapture(x.pointerId); apoyo.current = [x.clientX, x.clientY]; motor.current?.agarrar(x.clientX, x.clientY); }}
        onPointerMove={(x) => { if (!apoyo.current) return; motor.current?.arrastrar(x.clientX, x.clientY); if (!tocado && Math.hypot(x.clientX - apoyo.current[0], x.clientY - apoyo.current[1]) > 12) setTocado(true); }}
        onPointerUp={() => { apoyo.current = null; motor.current?.soltar(); }} onPointerCancel={() => { apoyo.current = null; motor.current?.soltar(); }}
        onKeyDown={(x) => { const g = { ArrowLeft: [-9, 0], ArrowRight: [9, 0], ArrowUp: [0, 6], ArrowDown: [0, -6] }[x.key]; if (g) { x.preventDefault(); motor.current?.mirar(g[0], g[1]); } }} />
      {listo && !falla && puntos.map((p) => p.ver && <button key={p.id} type="button" className="in3-punto" style={{ transform: `translate(${p.x}px, ${p.y}px)` }} onClick={() => void ir(p.id)}><i aria-hidden="true" /><span><span className="mq-oculto">{t.ir} </span>{ESTACIONES.find((x) => x.id === p.id)?.nombre[lang]}</span></button>)}
      <div className="in3-velo" aria-hidden="true" />

      <header>
        <div className="in3-modo" role="group" aria-label={t.estado}>
          <button type="button" aria-pressed={!montado} disabled={!listo && !falla} onClick={() => void montar(false)}>{t.vacio}</button>
          <button type="button" aria-pressed={montado} disabled={!listo && !falla} onClick={() => void montar(true)}>{t.montado}</button>
        </div>
        <button type="button" className="mq-pildora mq-blanca" onClick={() => caja.current?.close()}><Cerrar /> {t.cerrar}</button>
      </header>
      {!listo && !falla && <p className="in3-carga" role="status">{t.carga}<i aria-hidden="true" /></p>}
      {listo && !tocado && <p className="in3-pista">{t.pista}</p>}

      <footer>
        <div className="in3-texto" aria-live="polite"><h2>{e.nombre[lang]}</h2><p>{falla ? t.falla : e.linea[lang]}</p></div>
        <a className="boton boton-claro" href={`#${destino}`} onClick={() => caja.current?.close()}>{t.fecha}<Flecha /></a>
        <nav aria-label={t.paradas} data-espera={espera || undefined}>
          <button type="button" className="mq-redondo" disabled={n === 0} onClick={() => void ir(ESTACIONES[n - 1].id)} aria-label={t.antes}><FlechaIzq /></button>
          <ol ref={lista}>{ESTACIONES.map((x) => <li key={x.id}><button type="button" aria-current={x.id === est ? "step" : undefined} onClick={() => void ir(x.id)}>{x.nombre[lang]}</button></li>)}</ol>
          <button type="button" className="mq-redondo" disabled={n === ESTACIONES.length - 1} onClick={() => void ir(ESTACIONES[n + 1].id)} aria-label={t.sigue}><FlechaDer /></button>
        </nav>
        <p className="in3-nota">{t.nota}</p>
      </footer>
    </dialog>
  );
}
