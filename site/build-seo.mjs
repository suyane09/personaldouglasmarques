// Preenche canonical, Open Graph, robots.txt e sitemap.xml no build da Vercel.
// Domínio: variável SITE_URL ou, na falta dela, o domínio de produção do projeto.
import { readFileSync, writeFileSync } from "node:fs";

const raw = process.env.SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL;
if (!raw) {
  console.warn("SEO: domínio não informado. Defina SITE_URL para gerar o sitemap.");
  process.exit(0);
}
const base = new URL(raw.includes("://") ? raw : "https://" + raw).origin + "/";
const file = (name) => new URL(name, import.meta.url);
const tags = `<!--dom--><link rel="canonical" href="${base}"><meta property="og:url" content="${base}"><!--/dom-->`;
const html = readFileSync(file("index.html"), "utf8")
  .replace(/<!-- DOMINIO[\s\S]*?-->|<!--dom-->[\s\S]*?<!--\/dom-->/, tags)
  .replace(/(<meta (?:property="og:image"|name="twitter:image") content=")[^"]*/g, `$1${base}img/og.jpg`);
writeFileSync(file("index.html"), html);
writeFileSync(file("robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${base}sitemap.xml\n`);
writeFileSync(file("sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${base}</loc></url></urlset>\n`);
console.log("SEO configurado para", base);
