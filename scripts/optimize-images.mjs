import { readdirSync, statSync } from "node:fs";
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
    } else if (/\.jpe?g$/i.test(entry.name)) {
      results.push(full);
    }
  }
  return results.sort();
}

function fmtKb(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

async function optimizeProfile() {
  const src = join(assetsDir, "profile.png");
  const webpOut = join(assetsDir, "profile-96.webp");
  const avifOut = join(assetsDir, "profile-96.avif");
  const touchOut = join(assetsDir, "apple-touch-icon.png");

  await sharp(src)
    .resize(96, 96, { fit: "cover" })
    .webp({ quality: 85, effort: 5 })
    .toFile(webpOut);

  await sharp(src)
    .resize(96, 96, { fit: "cover" })
    .avif({ quality: 68, effort: 4 })
    .toFile(avifOut);

  await sharp(src)
    .resize(180, 180, { fit: "cover" })
    .png({ compressionLevel: 9 })
    .toFile(touchOut);

  console.log(
    `profile.png: ${fmtKb(statSync(src).size)} -> webp ${fmtKb(statSync(webpOut).size)}, avif ${fmtKb(statSync(avifOut).size)}, apple-touch-icon ${fmtKb(statSync(touchOut).size)}`
  );
}

async function optimizeCoordinates() {
  const jpgs = collectJpgs(coordsDir);
  let totalJpg = 0;
  let totalWebp = 0;
  let totalAvif = 0;

  for (const file of jpgs) {
    const { dir, name } = parse(file);
    const webpOut = join(dir, `${name}.webp`);
    const avifOut = join(dir, `${name}.avif`);

    await sharp(file).webp({ quality: 82, effort: 5 }).toFile(webpOut);
    await sharp(file).avif({ quality: 56, effort: 4 }).toFile(avifOut);

    totalJpg += statSync(file).size;
    totalWebp += statSync(webpOut).size;
    totalAvif += statSync(avifOut).size;
  }

  const webpSaving = ((1 - totalWebp / totalJpg) * 100).toFixed(1);
  const avifSaving = ((1 - totalAvif / totalJpg) * 100).toFixed(1);
  console.log(
    `coordinates (${jpgs.length} files): JPG ${fmtKb(totalJpg)} -> WebP ${fmtKb(totalWebp)} (-${webpSaving}%), AVIF ${fmtKb(totalAvif)} (-${avifSaving}%)`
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

await optimizeProfile();
await optimizeLogos();
await optimizeCoordinates();
