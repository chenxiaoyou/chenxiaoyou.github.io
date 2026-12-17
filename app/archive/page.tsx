import type { Metadata } from "next";
import ArchiveRedirect from "@/components/ArchiveRedirect";
import { SiteTitle } from "@/lib/i18n";

export const metadata: Metadata = {
  description: "辰小右个人主页已整合至根目录.",
  alternates: { canonical: "/" },
  robots: { index: false, follow: true },
};

export default function ArchivePage() {
  return (
    <>
      <SiteTitle page="archive" />
      <meta httpEquiv="refresh" content="0;url=/" />
      <ArchiveRedirect />
    </>
  );
}
