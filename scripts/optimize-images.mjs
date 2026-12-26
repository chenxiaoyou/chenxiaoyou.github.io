import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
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
  const srcBuf = readFileSync(src);
  const origSize = srcBuf.length;
  const webpOut = join(assetsDir, "profile-96.webp");
  const avifOut = join(assetsDir, "profile-96.avif");
  const touchOut = join(assetsDir, "apple-touch-icon.png");

  await sharp(srcBuf)
    .resize(96, 96, { fit: "cover" })
    .webp({ quality: 85, effort: 5 })
    .toFile(webpOut);

  await sharp(srcBuf)
    .resize(96, 96, { fit: "cover" })
    .avif({ quality: 68, effort: 4 })
    .toFile(avifOut);

  await sharp(join(assetsDir, "favicon.svg"), { density: 576 })
    .resize(180, 180)
    .flatten({ background: "#08090a" })
    .png({ compressionLevel: 9 })
    .toFile(touchOut);

  const optimizedProfileBuf = await sharp(srcBuf)
    .resize(192, 192, { fit: "cover" })
    .png({ palette: true, quality: 88, compressionLevel: 9, effort: 10 })
    .toBuffer();

  if (optimizedProfileBuf.length < origSize) {
    writeFileSync(src, optimizedProfileBuf);
  }

  console.log(
    `profile.png: ${fmtKb(origSize)} -> ${fmtKb(statSync(src).size)}, webp ${fmtKb(statSync(webpOut).size)}, avif ${fmtKb(statSync(avifOut).size)}, apple-touch-icon ${fmtKb(statSync(touchOut).size)}`
  );
}

async function optimizeCoordinates() {
  const jpgs = collectJpgs(coordsDir);
  let totalOrigJpg = 0;
  let totalJpg = 0;
  let totalWebp = 0;
  let totalAvif = 0;

  for (const file of jpgs) {
    const { dir, name } = parse(file);
    const isSmall = dir.includes("/mobile") || dir.includes("/thumbs") || dir.includes("\\mobile") || dir.includes("\\thumbs");
    const webpOut = join(dir, `${name}.webp`);
    const avifOut = join(dir, `${name}.avif`);
    const jpgBuf = readFileSync(file);
    totalOrigJpg += jpgBuf.length;

    const reencodedJpg = await sharp(jpgBuf)
      .jpeg({ quality: isSmall ? 75 : 78, progressive: true, mozjpeg: true })
      .toBuffer();

    if (reencodedJpg.length < jpgBuf.length * 0.95) {
      writeFileSync(file, reencodedJpg);
    }

    const activeJpgBuf = statSync(file).size < jpgBuf.length ? reencodedJpg : jpgBuf;

    await sharp(activeJpgBuf).webp({ quality: 74, effort: 6 }).toFile(webpOut);
    await sharp(activeJpgBuf).avif({ quality: 46, effort: 5 }).toFile(avifOut);

    totalJpg += statSync(file).size;
    totalWebp += statSync(webpOut).size;
    totalAvif += statSync(avifOut).size;
  }

  const jpgSaving = ((1 - totalJpg / totalOrigJpg) * 100).toFixed(1);
  const webpSaving = ((1 - totalWebp / totalOrigJpg) * 100).toFixed(1);
  const avifSaving = ((1 - totalAvif / totalOrigJpg) * 100).toFixed(1);
  console.log(
    `coordinates (${jpgs.length} files): JPG ${fmtKb(totalOrigJpg)} -> ${fmtKb(totalJpg)} (-${jpgSaving}%), WebP ${fmtKb(totalWebp)} (-${webpSaving}%), AVIF ${fmtKb(totalAvif)} (-${avifSaving}%)`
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
