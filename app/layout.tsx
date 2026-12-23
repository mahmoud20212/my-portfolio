import type { Metadata } from "next";
import { DEFAULT_DESCRIPTION, DEFAULT_TITLE, SITE_NAME, SITE_URL } from "@/lib/site";
import "@fontsource-variable/space-grotesk";
import "@fontsource/ibm-plex-sans-arabic/arabic-400.css";
import "@fontsource/ibm-plex-sans-arabic/arabic-500.css";
import "@fontsource/ibm-plex-sans-arabic/arabic-600.css";
import "@fontsource/ibm-plex-sans-arabic/arabic-700.css";
import "./globals.css";
import "./intro.css";
import BrandIntro from "./BrandIntro";
import ChatbotHost from "./components/chatbot/ChatbotHost";
import { LanguageProvider } from "./Language";
import { introArt } from "./intro-art";

// Decide before first paint so a refresh never flashes the intro or flips LTR -> RTL.
const preparePage = `try {
  if (localStorage.getItem("portfolio-language") === "ar") {
    document.documentElement.lang = "ar";
    document.documentElement.dir = "rtl";
  }
  if (!sessionStorage.getItem("mo-intro-seen") &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches &&
      !["/contact", "/flowing-lines"].includes(location.pathname) &&
      !location.pathname.startsWith("/admin")) {
    sessionStorage.setItem("mo-intro-seen", "1");
    document.documentElement.dataset.intro = localStorage.getItem("portfolio-theme") === "light" ? "light" : "dark";
    setTimeout(() => {
      if (!document.querySelector(".brand-intro[data-ready]")) delete document.documentElement.dataset.intro;
    }, 10000);
  }
} catch {}`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: DEFAULT_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: SITE_NAME,
  jobTitle: "AI Automation Engineer",
  url: SITE_URL,
  description: DEFAULT_DESCRIPTION,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{__html:preparePage}} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
      </head>
      <body>
        <BrandIntro><div dangerouslySetInnerHTML={{__html:introArt}} /></BrandIntro>
        <LanguageProvider>
          {children}
          <ChatbotHost />
        </LanguageProvider>
      </body>
    </html>
  );
}
