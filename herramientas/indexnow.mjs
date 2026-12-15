// Avisa a Bing (y a los buscadores de IndexNow) de las URL del sitio, después de cada despliegue.
//
// Bing (31-jul-2025): «combining sitemaps and real-time URL submission methods like IndexNow
// gives your content the best chance». Lo que se envía a un buscador de IndexNow se comparte con
// los demás («submitted URLs will be automatically shared with all other participating search
// engines», indexnow.org/documentation). Copilot lee de Bing.
//
// La clave es la de public/e0c23e9413c227165577444bb1cfd71e.txt: es pública por diseño (el
// buscador la lee en esa URL para comprobar que el sitio es nuestro). No es un secreto.
//
// Uso:  node herramientas/indexnow.mjs          → ensayo: lista lo que mandaría
//       node herramientas/indexnow.mjs --ya     → lo manda
const SITIO = "https://clubwynwood.com";
const CLAVE = "e0c23e9413c227165577444bb1cfd71e";

const xml = await (await fetch(`${SITIO}/sitemap.xml`)).text();
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim()).filter((u) => u.startsWith(SITIO));
if (!urls.length) throw new Error("El sitemap no trajo URL: no se manda nada.");
console.log(`${urls.length} URL del sitemap`);

if (!process.argv.includes("--ya")) {
  console.log(urls.slice(0, 5).join("\n") + (urls.length > 5 ? "\n…" : ""));
  console.log("Ensayo: no se mandó nada. Con --ya se envían.");
  process.exit(0);
}

const r = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: new URL(SITIO).host, key: CLAVE, keyLocation: `${SITIO}/${CLAVE}.txt`, urlList: urls }),
});
// 200 = recibido; 202 = recibido, la clave se valida después. Cualquier otro es un fallo.
console.log(r.status === 200 || r.status === 202 ? `IndexNow: ${r.status}, aceptadas ${urls.length} URL` : `IndexNow respondió ${r.status}: ${await r.text()}`);
