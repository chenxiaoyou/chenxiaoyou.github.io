import type { APIRoute } from "astro";
import sharp from "sharp";
import { COORDINATES } from "@/lib/site-data";

export function getStaticPaths() {
  return COORDINATES.flatMap(({ landmarks }) => landmarks.map(({ image }) => ({
    params: { landmark: image.split("/").pop()!.split(".")[0] },
    props: { image },
  })));
}

export const GET: APIRoute = async ({ props }) => {
  const image = await sharp(`public${props.image}`)
    .resize(1080)
    .avif({ quality: 46, effort: 5 })
    .toBuffer();
  return new Response(new Uint8Array(image), { headers: { "Content-Type": "image/avif" } });
};
