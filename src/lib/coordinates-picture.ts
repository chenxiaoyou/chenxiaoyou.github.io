const mobileUrl = (src: string) => src.replace("/assets/coordinates/", "/assets/coordinates/mobile/");
export const toWebp = (src: string) => src.replace(/\.jpe?g$/i, ".webp");
export const toAvif = (src: string) => src.replace(/\.jpe?g$/i, ".avif");

export function setResponsivePicture(picture: HTMLPictureElement, src: string, alt: string) {
  const img = picture.querySelector("img");
  const mob = mobileUrl(src);
  picture.querySelectorAll("source").forEach((source) => {
    const format = source.type === "image/avif" ? toAvif : toWebp;
    source.srcset = source.media ? format(mob) : `${format(mob)} 720w, ${format(src)} 1440w`;
  });
  if (img) {
    img.srcset = `${mob} 720w, ${src} 1440w`;
    img.src = src;
    img.alt = alt;
  }
}
