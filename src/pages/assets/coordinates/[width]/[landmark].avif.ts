import type { APIRoute } from "astro";
import sharp from "sharp";
import { COORDINATES } from "@/lib/site-data";

export function getStaticPaths() {
  return COORDINATES.flatMap(({ landmarks }) => landmarks.flatMap(({ image }) => [540, 1080, 1120].map((width) => ({
    params: { width: String(width), landmark: image.split("/").pop()!.split(".")[0] },
    props: { image },
  }))));
}

export const GET: APIRoute = async ({ props, params }) => {
  const image = await sharp(`public${props.image}`)
    .resize(Number(params.width))
    .avif({ quality: 46, effort: 5 })
    .toBuffer();
  return new Response(new Uint8Array(image), { headers: { "Content-Type": "image/avif" } });
};
