import type { APIRoute } from "astro";
import { COORDINATES_FILM as film } from "@/lib/coordinates-film";
import { translations } from "@/lib/i18n";
import { localizePath } from "@/lib/routes";
import { SITE_META } from "@/lib/site-data";

export const prerender = true;

const escapeXml = (value: string) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const absolute = (path: string) => new URL(path, SITE_META.siteUrl).href;

export const GET: APIRoute = () => {
  const entries = (["zh", "en"] as const).map((lang) => {
    const t = translations[lang];
    return `<url>
  <loc>${absolute(localizePath(film.path, lang))}</loc>
  <video:video>
    <video:thumbnail_loc>${absolute(film.thumbnail)}</video:thumbnail_loc>
    <video:title>${escapeXml(t.coordFilmTitle)}</video:title>
    <video:description>${escapeXml(t.coordFilmDescription)}</video:description>
    <video:content_loc>${absolute(film.src)}</video:content_loc>
    <video:duration>${film.duration}</video:duration>
    <video:publication_date>${film.uploadDate}</video:publication_date>
  </video:video>
</url>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
${entries.join("\n")}
</urlset>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
