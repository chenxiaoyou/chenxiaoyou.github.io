import type { Metadata, Viewport } from "next";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { SiteProvider } from "@/lib/i18n";

const siteDescription =
  "辰小右的个人主页: 五年多互联网测试开发经验, 专注自动化回归, CI 质量门禁, 稳定性巡检, 以及<人生的坐标>四城四季手绘原画.";

export const metadata: Metadata = {
  description: siteDescription,
  metadataBase: new URL("https://www.chenxiaoyou.com"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "辰小右: 测试开发工程师",
    description: siteDescription,
    type: "website",
    url: "/",
    images: ["/share.jpg"],
  },
  twitter: {
    card: "summary_large_image",
  },
  icons: {
    icon: "/assets/favicon.svg",
    apple: "/assets/profile.png",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8f9fa" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0e14" },
  ],
};

// First-paint theme and language bootstrap to avoid flash before hydration
const themeBootstrap =
  "(function(){var r=document.documentElement;try{var s=localStorage.getItem('site-theme');var t=(s==='dark'||s==='light')?s:(window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');r.dataset.theme=t;var l=localStorage.getItem('site-language');if(l==='zh'||l==='en'){r.dataset.lang=l;r.lang=l==='zh'?'zh-CN':'en';}}catch(e){}})()";

// Self-hosted Fira Code variable font (Latin/numbers/symbols) to avoid blocked third-party CDNs in Mainland China
const fontFaceCss =
  '@font-face{font-family:"Fira Code";font-style:normal;font-weight:400 700;font-display:swap;src:url("/assets/fonts/fira-code-latin.woff2") format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD;}';

function minifyCss(css: string) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s*\n\s*/g, "")
    .replace(/\s*([{}:;,>~])\s*/g, "$1")
    .replace(/;}/g, "}")
    .trim();
}

// Inline critical sheets at build time to prevent FOUC and layout shift on static export
const tokensCss = readFileSync(join(process.cwd(), "public", "tokens.css"), "utf8");
const baseCss = readFileSync(join(process.cwd(), "public", "base.css"), "utf8");
const pageCss =
  fontFaceCss +
  minifyCss(
    readFileSync(join(process.cwd(), "app", "globals.css"), "utf8")
      .replace('@import url("tokens.css");', tokensCss)
      .replace('@import url("base.css");', baseCss)
  );

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootstrap }} />
        <link
          rel="preload"
          href="/assets/fonts/fira-code-latin.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <style dangerouslySetInnerHTML={{ __html: pageCss }} />
      </head>
      <body>
        <SiteProvider>{children}</SiteProvider>
      </body>
    </html>
  );
}
