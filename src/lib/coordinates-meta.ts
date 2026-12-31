import { coordinatePath, type CoordPayload, type coordinateSelection } from "@/lib/coordinates-routes";
import { COORDINATES_FILM } from "@/lib/coordinates-film";
import { localizePath } from "@/lib/routes";

export function getCoordinatesMeta(payload: CoordPayload, selection: ReturnType<typeof coordinateSelection>) {
  const { meta, labels, cities } = payload;
  const { route } = selection;
  const city = route.city ? selection.city : undefined;
  const landmark = route.landmark ? selection.landmark : undefined;
  const art = city && selection.landmark;
  const canonicalBasePath = coordinatePath(route);
  const absolute = (path: string) => new URL(path, meta.siteUrl).toString();
  const url = absolute(coordinatePath(route, meta.lang));
  const galleryUrl = absolute(coordinatePath({}, meta.lang));
  const filmUrl = absolute(localizePath(COORDINATES_FILM.path, meta.lang));
  const cityUrl = city ? absolute(coordinatePath({ city: city.id }, meta.lang)) : undefined;
  const title = landmark ? `${landmark.name} | ${selection.city.shortLabel} · ${meta.siteName}`
    : city ? `${city.title} | ${meta.title}` : meta.title;
  const description = landmark?.caption ?? city?.note ?? meta.description;
  const context = landmark ? `${selection.city.shortLabel} / ${landmark.name}` : city?.title ?? "";
  const ogImage = art?.image ?? meta.ogImage;
  const ogImageAlt = art?.alt ?? meta.ogImageAlt;
  const ogImageWidth = art ? 1440 : 1200;
  const ogImageHeight = art ? 810 : 630;
  const language = meta.lang === "zh" ? "zh-CN" : "en";
  const cityPlace = city ? { "@type": "City", name: city.shortLabel, url: cityUrl } : undefined;
  const items = city ? city.landmarks.map((item) => ({
    name: item.name, url: absolute(coordinatePath({ city: city.id, landmark: item.slug }, meta.lang)),
  })) : cities.map((item) => ({
    name: item.title, url: absolute(coordinatePath({ city: item.id }, meta.lang)),
  }));
  const mainEntity = landmark ? {
    "@type": "Place", name: landmark.name, description, url, image: absolute(ogImage), containedInPlace: cityPlace,
  } : {
    "@type": "ItemList", itemListElement: items.map((item, index) => ({ "@type": "ListItem", position: index + 1, ...item })),
  };
  const crumbs = [
    { name: meta.siteName, item: absolute(meta.lang === "en" ? "/en/" : "/") },
    { name: labels.heading, item: galleryUrl },
    ...(city ? [{ name: city.shortLabel, item: cityUrl }] : []),
    ...(landmark ? [{ name: landmark.name, item: url }] : []),
  ];
  const graph: Record<string, unknown>[] = [
    {
      "@type": landmark ? "WebPage" : "CollectionPage",
      "@id": `${url}#webpage`, name: title, description, url, inLanguage: language,
      image: absolute(ogImage), mainEntity,
      ...(cityPlace ? { about: cityPlace } : { hasPart: { "@id": `${filmUrl}#video` } }),
      ...(art ? { primaryImageOfPage: { "@type": "ImageObject", contentUrl: absolute(art.image), name: art.name, caption: art.caption, width: 1440, height: 810 } } : {}),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map((crumb, index) => ({ "@type": "ListItem", position: index + 1, ...crumb })),
    },
  ];
  if (!city) graph.push({
    "@type": "VideoObject", "@id": `${filmUrl}#video`, name: labels.filmTitle, url: filmUrl,
    description: meta.filmDescription, thumbnailUrl: absolute(COORDINATES_FILM.thumbnail),
    uploadDate: COORDINATES_FILM.uploadDate, duration: COORDINATES_FILM.schemaDuration, contentUrl: absolute(COORDINATES_FILM.src),
    inLanguage: ["zh-CN", "en"],
  });
  return { canonicalBasePath, title, description, context, ogImage, ogImageAlt, ogImageWidth, ogImageHeight, jsonLd: { "@context": "https://schema.org", "@graph": graph } };
}

// Static HTML already includes this metadata. Only client-side route changes need to update it.
export function updateCoordinatesMeta(payload: CoordPayload, selection: ReturnType<typeof coordinateSelection>) {
  const { route } = selection;
  const meta = getCoordinatesMeta(payload, selection);
  const absolute = (path: string) => new URL(path, payload.meta.siteUrl).toString();
  const canonical = absolute(coordinatePath(route, payload.meta.lang));
  const zh = absolute(coordinatePath(route, "zh"));
  const en = absolute(coordinatePath(route, "en"));
  const image = absolute(meta.ogImage);
  document.title = meta.title;
  const root = document.getElementById("coordinates");
  root?.querySelectorAll<HTMLElement>("[data-heading-context]").forEach((heading) => {
    heading.textContent = meta.context;
    heading.hidden = !meta.context;
  });
  for (const [selector, href] of [
    ['link[rel="canonical"]', canonical], ['link[hreflang="zh-CN"][rel="alternate"]', zh],
    ['link[hreflang="en"][rel="alternate"]', en], ['link[hreflang="x-default"][rel="alternate"]', zh],
  ]) document.querySelector(selector)?.setAttribute("href", href);
  const values: Record<string, string> = {
    description: meta.description, "og:title": meta.title, "og:description": meta.description,
    "og:url": canonical, "og:image": image, "og:image:alt": meta.ogImageAlt,
    "og:image:width": String(meta.ogImageWidth), "og:image:height": String(meta.ogImageHeight),
    "twitter:title": meta.title, "twitter:description": meta.description, "twitter:image": image, "twitter:image:alt": meta.ogImageAlt,
  };
  for (const [key, value] of Object.entries(values)) {
    const attr = key.startsWith("og:") ? "property" : "name";
    document.querySelector(`meta[${attr}="${key}"]`)?.setAttribute("content", value);
  }
  const schema = document.querySelector('script[type="application/ld+json"]');
  if (schema) schema.textContent = JSON.stringify(meta.jsonLd);
}
