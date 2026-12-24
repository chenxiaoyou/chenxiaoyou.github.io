import type { CityPayload, LandmarkPayload } from "@/lib/coordinates-routes";

export async function downloadPostcard(city: CityPayload, landmark: LandmarkPayload) {
  const image = new Image();
  image.src = landmark.image;
  await image.decode();

  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 900;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas unavailable");

  context.fillStyle = "#101817";
  context.fillRect(0, 0, 1200, 900);
  context.drawImage(image, 32, 32, 1136, 639);
  context.fillStyle = "#f7e8c8";
  context.font = "600 44px system-ui, sans-serif";
  context.fillText(landmark.name, 40, 735, 1120);
  context.fillStyle = "#9de1c6";
  context.font = "26px system-ui, sans-serif";
  context.fillText(`${city.shortLabel} · ${city.season} · ${city.coordsLabel}`, 40, 782, 1120);
  context.fillStyle = "#f7e8c8";
  context.fillText(city.inscription, 40, 826, 1120);
  context.font = "20px system-ui, sans-serif";
  context.fillText("chenxiaoyou.com/coordinates", 40, 867);

  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((result) => result ? resolve(result) : reject(new Error("Image export failed")), "image/png")
  );
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `postcard-${city.id}-${landmark.slug}.png`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 5000);
}
