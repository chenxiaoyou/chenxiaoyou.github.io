import type { APIRoute, GetStaticPaths } from "astro";
import { basename } from "node:path";
import sharp from "sharp";
import { COORDINATES } from "@/lib/site-data";

// Per-city quality for 880, 1024, 1280 and 1600px.
const quality = {
  yangzhou: [60, 60, 59, 60],
  nanjing: [59, 59, 59, 59],
  beijing: [60, 60, 59, 60],
  suzhou: [59, 59, 59, 60],
} satisfies Record<typeof COORDINATES[number]["id"], [number, number, number, number]>;

export const getStaticPaths = (() => {
  return COORDINATES.flatMap(({ id, landmarks }) => {
    const book = `/assets/coordinates/book-${id}.webp`;
    const [small, medium, large, full] = quality[id];
    const widths = { 224: 38, 480: small, 800: 56, 880: small, 1024: medium, 1200: 56, 1280: large, 1600: full };
    return [
      ...Object.entries(widths).map(([width, quality]) => ({
        params: { file: `${width}/book-${id}.avif` },
        props: { source: book, width: Number(width), quality, effort: 7 },
      })),
      { params: { file: `mobile/book-${id}.webp` }, props: { source: book, width: 880, quality: 84, format: "webp" } },
      ...landmarks.flatMap(({ image }) => [540, 1080, 1120].map((width) => ({
        params: { file: `${width}/${basename(image, ".jpg")}.avif` },
        props: { source: image, width, quality: 46, effort: 5 },
      }))),
    ];
  });
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const { source, width, quality, effort, format = "avif" } = props;
  const image = sharp(`public${source}`).resize(width);
  const bytes = await image.toFormat(format, { quality, effort }).toBuffer();
  return new Response(new Uint8Array(bytes), { headers: { "Content-Type": `image/${format}` } });
};
