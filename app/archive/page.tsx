import type { Metadata } from "next";
import Hero from "@/components/Hero";
import Resume from "@/components/Resume";
import SiteFooter from "@/components/SiteFooter";
import SiteNav from "@/components/SiteNav";
import { SiteTitle } from "@/lib/i18n";

const title = "工程档案 | 辰小右";
const description = "辰小右的工程档案，包含测试开发履历、自动化回归、CI 质量门禁和项目架构。";

export const metadata: Metadata = {
  description,
  alternates: { canonical: "/archive/" },
  openGraph: {
    title,
    description,
    type: "website",
    url: "/archive/",
    images: ["/share.jpg"],
  },
};

export default function ArchivePage() {
  return (
    <>
      <SiteTitle page="archive" />
      <SiteNav />
      <main id="top" tabIndex={-1}>
        <Hero />
        <Resume />
      </main>
      <SiteFooter />
    </>
  );
}
