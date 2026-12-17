import type { Metadata, Viewport } from "next";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import LifeCoordinates from "@/components/LifeCoordinates";
import SiteFooter from "@/components/SiteFooter";
import SiteNav from "@/components/SiteNav";
import { minifyCss } from "@/lib/css";
import { SiteTitle } from "@/lib/i18n";

const coordinatesCss = minifyCss(
  readFileSync(join(process.cwd(), "app", "coordinates", "coordinates.css"), "utf8")
);

const title = "人生的坐标 | 辰小右";
const description = "<人生的坐标>四城四季手绘原画: 扬州春, 南京秋, 北京冬, 苏州夏.";

export const metadata: Metadata = {
  description,
  alternates: { canonical: "/coordinates/" },
  openGraph: {
    title,
    description,
    type: "website",
    url: "/coordinates/",
    images: ["/assets/coordinates/poster.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3f4f1" },
    { media: "(prefers-color-scheme: dark)", color: "#0c1012" },
  ],
};

export default function CoordinatesPage() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: coordinatesCss }} />
      <SiteTitle page="coordinates" />
      <SiteNav mode="coordinates" />
      <main id="top" tabIndex={-1}>
        <LifeCoordinates />
      </main>
      <SiteFooter />
    </>
  );
}
