import type { Metadata } from "next";
import LifeCoordinates from "@/components/LifeCoordinates";
import SiteFooter from "@/components/SiteFooter";
import SiteNav from "@/components/SiteNav";
import { SiteTitle } from "@/lib/i18n";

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

export default function CoordinatesPage() {
  return (
    <>
      <SiteTitle page="coordinates" />
      <SiteNav mode="coordinates" />
      <main id="top" tabIndex={-1}>
        <LifeCoordinates />
      </main>
      <SiteFooter />
    </>
  );
}
