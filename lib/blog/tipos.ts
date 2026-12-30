import type { ClaveRuta, Idioma } from "../i18n";
import type { ClaveArticulo } from "./slugs";

type Bi<T = string> = Record<Idioma, T>;

export interface Seccion {
  titulo: Bi;
  /** `[1]` en el texto enlaza a la fuente 1 de la lista del final. */
  parrafos: Bi<string[]>;
  lista?: Bi<string[]>;
}

export interface Articulo {
  clave: ClaveArticulo;
  /** «borrador» no se publica nunca solo: ver lib/blog/index.ts. */
  estado: "borrador" | "publicado";
  /** La fecha prevista, AAAA-MM-DD. Al publicar otro día, se corrige. */
  fecha: string;
  tema: "alquiler" | "temporada";
  /** Id de lib/fotos.ts. */
  foto: string;
  title: Bi;
  description: Bi;
  h1: Bi;
  /** 40-60 palabras, la conclusión primero (la misma regla de lib/contenido.ts). */
  respuesta: Bi;
  secciones: Seccion[];
  fuentes: Array<{ nombre: string; url: string }>;
  enlaces: ClaveRuta[];
}
