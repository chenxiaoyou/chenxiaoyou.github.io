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
  shortLabel: string;
  landmarks: LandmarkPayload[];
};

export type CoordinateRoute = { city?: string; landmark?: string };
type Point = readonly [number, number];

const ROUTE_CONTROLS = [[506, 734], [334, 446], [648, 420]] as const satisfies readonly Point[];

export function coordinateRouteLegs(cities: readonly Pick<CityPayload, "mapX" | "mapY">[]) {
  return ROUTE_CONTROLS.map((p1, index) => ({
    toIndex: index + 1,
    p0: [cities[index].mapX, cities[index].mapY] as Point,
    p1,
    p2: [cities[index + 1].mapX, cities[index + 1].mapY] as Point,
  }));
}

export function sampleQuad(p0: Point, p1: Point, p2: Point, t: number) {
  const mt = 1 - t;
  const x = mt * mt * p0[0] + 2 * mt * t * p1[0] + t * t * p2[0];
  const y = mt * mt * p0[1] + 2 * mt * t * p1[1] + t * t * p2[1];
  const dx = 2 * mt * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]);
  const dy = 2 * mt * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  return { x: Number(x.toFixed(2)), y: Number(y.toFixed(2)), angle: Number(angle.toFixed(2)) };
}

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
    imageFailed: string;
    imageRetry: string;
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

export function coordinateSelection(tour: ReturnType<typeof coordinateTour>, route: CoordinateRoute) {
  const { cities, flatLandmarks } = tour;
  const city = cities.find((item) => item.id === route.city) ?? cities[0];
  const landmark = city.landmarks.find((item) => item.slug === route.landmark) ?? city.landmarks[0];
  const view = route.landmark ? "landmark" : route.city ? "city" : "gallery";
  const index = flatLandmarks.findIndex((item) => item.landmark === landmark);
  const total = flatLandmarks.length;
  const counter = `${String(index + 1).padStart(2, "0")} / ${total}`;
  const adjacent = (delta: number) => flatLandmarks[(index + delta + total) % total];
  return { route, city, landmark, cityIndex: cities.indexOf(city), view, index, counter, adjacent, time: flatLandmarks[index].time };
}

export const LM_MS = 1750;

export function coordinateTour(cities: readonly CityPayload[], lang: Lang) {
  const legTimes = [1350, 2200, 2350];
  const starts = [0];
  const ends = cities.map((city, index) => {
    const end = starts[index] + city.landmarks.length * LM_MS;
    if (index < legTimes.length) starts.push(end + legTimes[index]);
    return end;
  });
  const flatLandmarks = cities.flatMap((city, index) => city.landmarks.map((landmark, i) => {
    const route = { city: city.id, landmark: landmark.slug };
    return { city, landmark, route, href: coordinatePath(route, lang), time: starts[index] + i * LM_MS };
  }));
  return { cities, flatLandmarks, starts, ends, total: ends.at(-1)! + 1000 };
}
