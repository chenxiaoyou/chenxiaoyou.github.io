import type { APIRoute } from "astro";
import sharp from "sharp";
import { COORDINATES } from "@/lib/site-data";

// Per-city quality for 880, 1280 and 1600px, tuned against the original
// WebP's high-contrast strokes at each output size.
const quality = {
  yangzhou: [60, 59, 60],
  nanjing: [59, 59, 59],
  beijing: [60, 59, 60],
  suzhou: [59, 59, 60],
} satisfies Record<typeof COORDINATES[number]["id"], [number, number, number]>;

export function getStaticPaths() {
  return COORDINATES.flatMap(({ id }) =>
    [880, 1280, 1600].map((width, i) => ({
      params: { city: id, width: String(width) },
      props: { quality: quality[id][i] },
    }))
  );
}

export const GET: APIRoute = async ({ params, props }) => {
  const image = await sharp(`public/assets/coordinates/book-${params.city}.webp`)
    .resize(Number(params.width))
    .avif({ quality: props.quality, effort: 7 })
    .toBuffer();
  return new Response(new Uint8Array(image), { headers: { "Content-Type": "image/avif" } });
};
