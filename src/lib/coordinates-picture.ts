export const mobileUrl = (src: string) => src.replace(/[^/]+$/, "mobile/$&");
export const toWebp = (src: string) => src.replace(/\.jpe?g$/i, ".webp");
export const toAvif = (src: string) => src.replace(/\.jpe?g$/i, ".avif");

export function galleryAvif(src: string, phone: boolean) {
  const small = toAvif(mobileUrl(src));
  const variant = (width: number) => small.replace("/mobile/", `/${width}/`);
  return phone ? `${variant(540)} 1x, ${small} 2x, ${variant(1080)} 3x`
    : `${variant(540)} 540w, ${small} 720w, ${variant(1080)} 1080w, ${variant(1120)} 1120w, ${toAvif(src)} 1440w`;
}

export function setResponsivePicture(picture: HTMLPictureElement, src: string, alt: string, decoded?: string) {
  const img = picture.querySelector("img");
  const mob = mobileUrl(src);
  picture.querySelectorAll("source").forEach((source) => {
    source.srcset = decoded ?? (source.type === "image/avif" ? galleryAvif(src, !!source.media)
      : source.media ? toWebp(mob) : `${toWebp(mob)} 720w, ${toWebp(src)} 1440w`);
  });
  if (img) {
    img.srcset = decoded ?? `${mob} 720w, ${src} 1440w`;
    img.src = src;
    img.alt = alt;
  }
}
