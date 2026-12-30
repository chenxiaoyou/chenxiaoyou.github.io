import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, parse } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = fileURLToPath(new URL("..", import.meta.url));
const assetsDir = join(root, "public/assets");
const coordsDir = join(assetsDir, "coordinates");

function collectJpgs(dir) {
  const results = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectJpgs(full));
    } else if (/\.jpe?g$/i.test(entry.name) && entry.name !== "poster.jpg") {
      results.push(full);
    }
  }
  return results.sort();
}

function fmtKb(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

async function optimizeTouchIcon() {
  const touchOut = join(assetsDir, "apple-touch-icon.png");
  await sharp(join(assetsDir, "favicon.svg"), { density: 576 })
    .resize(180, 180)
    .flatten({ background: "#08090a" })
    .png({ compressionLevel: 9 })
    .toFile(touchOut);

  console.log(`apple-touch-icon: ${fmtKb(statSync(touchOut).size)}`);
}

async function optimizeCoordinates() {
  const jpgs = collectJpgs(coordsDir);
  let totalOrigJpg = 0;
  let totalWebp = 0;
  let totalAvif = 0;

  for (const file of jpgs) {
    const { dir, name } = parse(file);
    const webpOut = join(dir, `${name}.webp`);
    const avifOut = join(dir, `${name}.avif`);
    const jpgBuf = readFileSync(file);
    totalOrigJpg += jpgBuf.length;

    await sharp(jpgBuf).webp({ quality: 74, effort: 6 }).toFile(webpOut);
    await sharp(jpgBuf).avif({ quality: 46, effort: 5 }).toFile(avifOut);

    totalWebp += statSync(webpOut).size;
    totalAvif += statSync(avifOut).size;
  }

  const webpSaving = ((1 - totalWebp / totalOrigJpg) * 100).toFixed(1);
  const avifSaving = ((1 - totalAvif / totalOrigJpg) * 100).toFixed(1);
  console.log(
    `coordinates (${jpgs.length} files): JPG ${fmtKb(totalOrigJpg)}, WebP ${fmtKb(totalWebp)} (-${webpSaving}%), AVIF ${fmtKb(totalAvif)} (-${avifSaving}%)`
  );
}

async function optimizeLogos() {
  const logos = ["logo-bupt.png", "logo-njupt.png"];
  for (const fileName of logos) {
    const src = join(assetsDir, fileName);
    const out = join(assetsDir, fileName.replace(/\.png$/i, ".webp"));
    await sharp(src)
      .resize(96, 96, { fit: "contain", background: { r: 255, g: 255, b: 255, alpha: 0 } })
      .webp({ quality: 88, alphaQuality: 95, effort: 5 })
      .toFile(out);
    console.log(`${fileName}: ${fmtKb(statSync(src).size)} -> webp ${fmtKb(statSync(out).size)}`);
  }
}

await optimizeTouchIcon();
await optimizeLogos();
await optimizeCoordinates();
