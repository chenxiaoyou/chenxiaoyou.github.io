import type { Lang } from "@/lib/i18n";

export type LandmarkPayload = {
  id: string;
  slug: string;
  image: string;
  name: string;
  caption: string;
  alt: string;
};

export type CityPayload = {
  id: "yangzhou" | "nanjing" | "beijing" | "suzhou";
  season: string;
  filmTime: number;
  title: string;
  period: string;
  coordsLabel: string;
  inscription: string;
  note: string;
  mapX: number;
  mapY: number;
  pctX: number;
  pctY: number;
  shortLabel: string;
  landmarks: LandmarkPayload[];
};

export type CoordinateRoute = { city?: string; landmark?: string };

export type CoordPayload = {
  cities: CityPayload[];
  initial: CoordinateRoute;
  meta: {
    lang: Lang;
    siteUrl: string;
    siteName: string;
    title: string;
    description: string;
    ogImage: string;
    ogImageAlt: string;
    filmDescription: string;
  };
  labels: {
    play: string;
    pause: string;
    resume: string;
    heading: string;
    filmTitle: string;
    filmMeta: string;
    posterAlt: string;
    routeText: string;
  };
};

export function coordinatePath(route: CoordinateRoute = {}, lang: Lang = "zh") {
  const suffix = route.city ? `${route.city}/${route.landmark ? `${route.landmark}/` : ""}` : "";
  return `${lang === "en" ? "/en" : ""}/coordinates/${suffix}`;
}

export function coordinateStaticPaths(cities: readonly { id: string; landmarks: readonly { slug: string }[] }[]) {
  return cities.flatMap((city) => [
    { params: { place: city.id }, props: { city: city.id, landmark: undefined } },
    ...city.landmarks.map((landmark) => ({
      params: { place: `${city.id}/${landmark.slug}` },
      props: { city: city.id, landmark: landmark.slug },
    })),
  ]);
}

export function coordinateRouteFromUrl(cities: readonly CityPayload[], url: URL): CoordinateRoute {
  const path = url.pathname.replace(/^\/en\//, "/").split("/").filter(Boolean);
  const pathCity = cities.find((city) => city.id === path[1]);
  if (pathCity) {
    const landmark = pathCity.landmarks.find((item) => item.slug === path[2]);
    return { city: pathCity.id, landmark: landmark?.slug };
  }
  // Old ?city links and landmark IDs remain usable on the gallery URL.
  const city = cities.find((item) => item.id === url.searchParams.get("city"));
  const requested = url.searchParams.get("landmark");
  const parent = city ?? cities.find((item) => item.landmarks.some((landmark) => landmark.id === requested || landmark.slug === requested));
  const landmark = parent?.landmarks.find((item) => item.id === requested || item.slug === requested);
  return { city: parent?.id, landmark: landmark?.slug };
}

export function coordinateSelection(cities: readonly CityPayload[], route: CoordinateRoute) {
  const city = cities.find((item) => item.id === route.city) ?? cities[0];
  const landmark = city.landmarks.find((item) => item.slug === route.landmark) ?? city.landmarks[0];
  const view = route.landmark ? "landmark" : route.city ? "city" : "gallery";
  return { route, city, landmark, cityIndex: cities.indexOf(city), view };
}

export const LM_MS = 1750;

export function coordinateTourTiming(cities: readonly { landmarks: readonly unknown[] }[]) {
  const legTimes = [1350, 2200, 2350];
  const starts = [0];
  const ends = cities.map((city, index) => {
    const end = starts[index] + city.landmarks.length * LM_MS;
    if (index < legTimes.length) starts.push(end + legTimes[index]);
    return end;
  });
  return { starts, ends, total: ends.at(-1)! + 1000 };
}
