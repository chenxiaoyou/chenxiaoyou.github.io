import Landing from "@/components/Landing";
import SiteNav from "@/components/SiteNav";
import { SiteTitle } from "@/lib/i18n";

export default function HomePage() {
  return (
    <>
      <SiteTitle page="home" />
      <SiteNav home />
      <Landing />
    </>
  );
}
