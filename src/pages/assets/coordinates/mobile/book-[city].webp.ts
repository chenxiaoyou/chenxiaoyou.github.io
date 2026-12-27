import type { APIRoute } from "astro";
import sharp from "sharp";
import { COORDINATES } from "@/lib/site-data";

export function getStaticPaths() {
  return COORDINATES.map(({ id }) => ({ params: { city: id } }));
}

export const GET: APIRoute = async ({ params }) => {
  const image = await sharp(`public/assets/coordinates/book-${params.city}.webp`)
    .resize(880)
    .webp({ quality: 84 })
    .toBuffer();
  return new Response(new Uint8Array(image), { headers: { "Content-Type": "image/webp" } });
};
