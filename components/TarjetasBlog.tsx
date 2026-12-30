import Image from "next/image";
import { foto } from "@/lib/fotos";
import type { Idioma } from "@/lib/i18n";
import { fechaLarga, hrefArticulo } from "@/lib/blog";
import type { Articulo } from "@/lib/blog/tipos";

/** Las tarjetas de artículos: el índice del blog, «sigue leyendo» y la página de alquiler a largo plazo. */
export default function TarjetasBlog({ articulos, lang, nivel: H = "h2" }: { articulos: Articulo[]; lang: Idioma; nivel?: "h2" | "h3" }) {
  return (
    <div className="bl-lista">
      {articulos.map((a) => {
        const f = foto(a.foto);
        return (
          <a key={a.clave} href={hrefArticulo(a, lang)} className="bl-tarjeta">
            <div className="int-marco">
              <Image src={f.src} alt="" fill quality={70} sizes="(min-width: 1100px) 400px, (min-width: 700px) 48vw, 100vw" style={{ objectFit: "cover", objectPosition: f.encuadre }} />
            </div>
            <H>{a.h1[lang]}</H>
            <p>{fechaLarga(a.fecha, lang)}{a.estado === "borrador" && (lang === "es" ? " · Borrador" : " · Draft")}</p>
          </a>
        );
      })}
    </div>
  );
}
