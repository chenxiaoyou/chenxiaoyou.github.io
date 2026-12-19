import type { Lang } from "@/lib/i18n";

/**
 * Localizes a ZH-canonical site path to either ZH or EN static routes.
 * Preserves query strings and hash fragments.
 */
export function localizePath(path: string, lang: Lang): string {
  if (!path.startsWith("/") || path.startsWith("//")) return path;
  const match = path.match(/^([^?#]*)(.*)$/);
  const pathname = match?.[1] || "/";
  const suffix = match?.[2] || "";

  // Strip any existing /en prefix first to keep normalization idempotent
  const basePath = pathname === "/en" || pathname === "/en/"
    ? "/"
    : pathname.startsWith("/en/")
      ? pathname.slice(3)
      : pathname;

  if (lang === "zh") {
    return `${basePath}${suffix}`;
  }

  return `${basePath === "/" ? "/en/" : `/en${basePath}`}${suffix}`;
}

export function getAlternatePaths(canonicalBasePath: string): { zh: string; en: string } {
  return {
    zh: localizePath(canonicalBasePath, "zh"),
    en: localizePath(canonicalBasePath, "en"),
  };
}
