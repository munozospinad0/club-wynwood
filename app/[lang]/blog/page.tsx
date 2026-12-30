import type { Metadata } from "next";
import { notFound } from "next/navigation";
import TarjetasBlog from "@/components/TarjetasBlog";
import { BASE, BCP47, asIdioma, href } from "@/lib/i18n";
import { ARTICULOS, alternativasBlog } from "@/lib/blog";
import { breadcrumb, grafo } from "@/lib/schema";
import "@/app/interior.css";
import "@/app/blog.css";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = asIdioma((await params).lang);
  if (!ARTICULOS.length) return {};
  const es = lang === "es";
  const alternates = alternativasBlog(lang);
  return {
    title: es ? "Blog: alquilar y producir en Wynwood" : "Blog: Leasing and Events in Wynwood",
    description: es
      ? "Guías con fuentes oficiales para alquilar un espacio comercial en Wynwood, Miami, y para planear eventos al aire libre: zonificación, licencias, contratos y fechas."
      : "Guides with official sources on leasing commercial space in Wynwood, Miami, and planning outdoor events: zoning, licenses, leases and key dates.",
    alternates,
    openGraph: { type: "website", siteName: "Club Wynwood", locale: BCP47[lang], url: alternates.canonical, images: [{ url: "/opengraph-image.jpg", width: 1200, height: 630 }] },
  };
}

export default async function Blog({ params }: Props) {
  const lang = asIdioma((await params).lang);
  // Sin artículos publicados no hay blog: 404, no una página vacía.
  if (!ARTICULOS.length) notFound();
  const es = lang === "es";
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(grafo(breadcrumb(lang, "Blog", `${BASE}/${lang}/blog`))) }} />
      <header className="reja bl-cab">
        <nav aria-label={es ? "Migas de pan" : "Breadcrumb"} className="ojo int-migas"><a href={href("home", lang)}>Club Wynwood</a> <span aria-hidden>/</span> <span>Blog</span></nav>
        <h1>{es ? "Alquilar y producir en Wynwood." : "Leasing and events in Wynwood."}</h1>
        <p className="respuesta">
          {es ? "Lo que conviene saber antes de firmar un contrato o de fijar una fecha, con las fuentes a la vista." : "What to know before you sign a lease or set a date, with the sources in plain sight."}
        </p>
      </header>
      <div className="reja"><TarjetasBlog articulos={ARTICULOS} lang={lang} /></div>
    </>
  );
}
