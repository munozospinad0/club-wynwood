/**
 * LA MARCA: el logo que mandó el club (11-nov-2026), siempre en una ficha blanca, igual que en los anuncios y en el perfil.
 * El archivo recibido es un PNG con fondo blanco: sobre otro color se le ve el recuadro. Aquí va el monograma, que es lo que
 * se lee a este tamaño, y el nombre en texto. Hasta el 23-dic el sitio llevaba un techo de paja ocre que nadie más usaba.
 */
export default function Marca({ nota = "Wynwood · Miami", href, etiqueta }: { nota?: string; href?: string; etiqueta?: string }) {
  const dentro = (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/marca/cw.webp" width={411} height={327} alt="" />
      <span>Club Wynwood<small>{nota}</small></span>
    </>
  );
  return href ? <a className="marca" href={href} aria-label={etiqueta}>{dentro}</a> : <span className="marca">{dentro}</span>;
}
