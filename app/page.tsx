import CommandPalette from "@/components/CommandPalette";
import OpeningDossier from "@/components/OpeningDossier";
import Resume from "@/components/Resume";
import SiteFooter from "@/components/SiteFooter";
import SiteNav from "@/components/SiteNav";
import { SiteTitle } from "@/lib/i18n";

export default function HomePage() {
  return (
    <>
      <SiteTitle page="home" />
      <SiteNav mode="home" />
      <main id="top" tabIndex={-1}>
        <OpeningDossier />
        <Resume />
      </main>
      <SiteFooter />
      <CommandPalette />
    </>
  );
}
