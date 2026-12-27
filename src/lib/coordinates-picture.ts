export const mobileUrl = (src: string) => src.replace("/assets/coordinates/", "/assets/coordinates/mobile/");
export const toWebp = (src: string) => src.replace(/\.jpe?g$/i, ".webp");
export const toAvif = (src: string) => src.replace(/\.jpe?g$/i, ".avif");

export function galleryAvif(src: string, phone: boolean) {
  const small = toAvif(mobileUrl(src));
  const medium = small.replace("/mobile/", "/1080/");
  return phone ? `${small} 2x, ${medium} 3x` : `${small} 720w, ${medium} 1080w, ${toAvif(src)} 1440w`;
}

export function setResponsivePicture(picture: HTMLPictureElement, src: string, alt: string) {
  const img = picture.querySelector("img");
  const mob = mobileUrl(src);
  picture.querySelectorAll("source").forEach((source) => {
    source.srcset = source.type === "image/avif" ? galleryAvif(src, !!source.media)
      : source.media ? toWebp(mob) : `${toWebp(mob)} 720w, ${toWebp(src)} 1440w`;
  });
  if (img) {
    img.srcset = `${mob} 720w, ${src} 1440w`;
    img.src = src;
    img.alt = alt;
  }
}
