import type { APIRoute } from "astro";
import sharp from "sharp";
import { COORDINATES } from "@/lib/site-data";

export function getStaticPaths() {
  return COORDINATES.flatMap(({ id }) =>
    [880, 1280, 1600].map((width) => ({ params: { city: id, width: String(width) } }))
  );
}

export const GET: APIRoute = async ({ params }) => {
  const image = await sharp(`public/assets/coordinates/book-${params.city}.webp`)
    .resize(Number(params.width))
    .avif({ quality: 60 })
    .toBuffer();
  return new Response(new Uint8Array(image), { headers: { "Content-Type": "image/avif" } });
};
