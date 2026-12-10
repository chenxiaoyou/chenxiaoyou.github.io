import type { Metadata, Viewport } from "next";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { SiteProvider } from "@/lib/i18n";

const siteDescription =
  "辰小右的个人主页：五年多互联网测试开发经验，专注自动化回归、CI 质量门禁与稳定性巡检。";

export const metadata: Metadata = {
  description: siteDescription,
  metadataBase: new URL("https://chenxiaoyou.github.io"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "辰小右：测试开发工程师",
    description: siteDescription,
    type: "website",
    url: "/",
    images: ["/share.jpg"],
  },
  twitter: {
    card: "summary_large_image",
  },
  icons: {
    icon: "/assets/profile.png",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f5f2" },
    { media: "(prefers-color-scheme: dark)", color: "#0c1118" },
  ],
};

// First-paint theme and language bootstrap to avoid flash before hydration
const themeBootstrap =
  "(function(){var r=document.documentElement;try{var s=localStorage.getItem('site-theme');var t=(s==='dark'||s==='light')?s:(window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');r.dataset.theme=t;var l=localStorage.getItem('site-language');if(l==='zh'||l==='en'){r.dataset.lang=l;r.lang=l==='zh'?'zh-CN':'en';}}catch(e){}})()";

// Inline critical sheets at build time to prevent FOUC and layout shift on static export
const tokensCss = readFileSync(join(process.cwd(), "public", "tokens.css"), "utf8");
const baseCss = readFileSync(join(process.cwd(), "public", "base.css"), "utf8");
const pageCss = readFileSync(join(process.cwd(), "app", "globals.css"), "utf8")
  .replace('@import url("tokens.css");', tokensCss)
  .replace('@import url("base.css");', baseCss);

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootstrap }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
        <style dangerouslySetInnerHTML={{ __html: pageCss }} />
      </head>
      <body>
        <SiteProvider>{children}</SiteProvider>
      </body>
    </html>
  );
}
