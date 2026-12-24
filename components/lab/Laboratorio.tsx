"use client";

import { useEffect, useRef, useState } from "react";
import type { Escena, Hora, Modo } from "./escena";

/** Las cuatro versiones en la misma pantalla. La dirección guarda la elección (?v=propio&h=noche) para poder mandar una en concreto. */
type Version = "v1" | Modo;
const VERSIONES: Array<{ id: Version; nombre: string; que: string }> = [
  { id: "v1", nombre: "1 · Publicada", que: "La maqueta que está hoy en el sitio" },
  { id: "malla", nombre: "2 · Malla", que: "Foto real sobre una malla con profundidad" },
  { id: "propio", nombre: "3 · Splats propios", que: "Foto real en gaussianos, con visor nuestro" },
  { id: "spark", nombre: "4 · Splats con Spark", que: "Los mismos gaussianos, con el visor estándar" },
];
const HORAS: Array<{ id: Hora; nombre: string }> = [{ id: "dia", nombre: "Día" }, { id: "tarde", nombre: "Atardecer" }, { id: "noche", nombre: "Noche" }];

export default function Laboratorio() {
  const [v, setV] = useState<Version | null>(null); const [h, setH] = useState<Hora>("tarde"); const [armado, setArmado] = useState(true); const [estado, setEstado] = useState("Cargando"); const [vez, setVez] = useState(0);
  const caja = useRef<HTMLDivElement>(null); const escena = useRef<Escena | null>(null); const hora = useRef<Hora>("tarde");

  useEffect(() => { const q = new URLSearchParams(location.search); const a = q.get("v"), b = q.get("h"); const hh = HORAS.find((x) => x.id === b)?.id ?? "tarde"; hora.current = hh; setH(hh); setV(VERSIONES.find((x) => x.id === a)?.id ?? "propio"); }, []);
  useEffect(() => { if (v) history.replaceState(null, "", `?v=${v}&h=${h}`); }, [v, h]);

  useEffect(() => {
    const c = caja.current; if (!v || v === "v1" || !c) return; let vivo = true; let e: Escena | null = null; setEstado("Cargando"); setArmado(true);
    const lienzo = document.createElement("canvas"); c.replaceChildren(lienzo); const talla = () => { if (escena.current) escena.current.medir(); }; addEventListener("resize", talla);
    const reloj = setInterval(() => { const s = escena.current; if (!s || s.cuadros.length < 30) return; const m = [...s.cuadros].sort((a, b) => a - b)[s.cuadros.length >> 1]; setEstado(`${(s.peso / 1048576).toFixed(1).replace(".", ",")} MB · listo en ${(s.cargaMs / 1000).toFixed(1).replace(".", ",")} s · ${Math.round(1000 / m)} cuadros por segundo`); }, 1000);
    (async () => {
      try { const { Escena } = await import("./escena"); if (!vivo) return; const liviano = matchMedia("(max-width: 900px), (pointer: coarse)").matches; e = new Escena(lienzo, v, liviano, "/lab/aerea/"); e.ponerHora(hora.current); await e.cargar(); if (!vivo) { e.destruir(); return; } escena.current = e; }
      catch (x) { console.error(x); if (vivo) setEstado("Este equipo no pudo abrir esta versión"); }
    })();
    const baja = (p: PointerEvent) => { lienzo.setPointerCapture(p.pointerId); escena.current?.agarrar(p.clientX, p.clientY); }, mueve = (p: PointerEvent) => escena.current?.arrastrar(p.clientX, p.clientY), sube = () => escena.current?.soltar();
    lienzo.addEventListener("pointerdown", baja); lienzo.addEventListener("pointermove", mueve); lienzo.addEventListener("pointerup", sube); lienzo.addEventListener("pointercancel", sube);
    return () => { vivo = false; clearInterval(reloj); removeEventListener("resize", talla); if (escena.current) { escena.current.destruir(); escena.current = null; } };
  }, [v, vez]);

  const ponerHora = (x: Hora) => { hora.current = x; setH(x); if (escena.current && !escena.current.ponerHora(x)) setVez((n) => n + 1); };
  const armar = () => { const n = !armado; setArmado(n); if (escena.current) escena.current.meta = n ? 1 : 0; };
  const actual = VERSIONES.find((x) => x.id === v);

  return (
    <main className="lab">
      {v === "v1" ? <iframe className="lab-marco" src="/es" title="Versión publicada" /> : <div className="lab-caja" ref={caja} />}
      <div className="lab-panel">
        <div className="lab-fila" role="group" aria-label="Versión">{VERSIONES.map((x) => <button key={x.id} type="button" aria-pressed={v === x.id} onClick={() => setV(x.id)}>{x.nombre}</button>)}</div>
        {v !== "v1" && <div className="lab-fila" role="group" aria-label="Hora">{HORAS.map((x) => <button key={x.id} type="button" aria-pressed={h === x.id} onClick={() => ponerHora(x.id)}>{x.nombre}</button>)}<button type="button" onClick={armar}>{armado ? "Desarmar" : "Armar"}</button></div>}
        <p><b>{actual?.que}</b>{v !== "v1" && <span aria-live="off">{estado}</span>}</p>
        {v !== "v1" && h !== "dia" && <p className="lab-nota">Foto real del predio. La luz de esta hora es una visualización.</p>}
      </div>
    </main>
  );
}
