"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Suspense, useEffect, useRef } from "react";

import { Globe, Link2 } from "lucide-react";
import GridCanvas from "./GridCanvas";
import Logo from "./Logo";
import SectionRail from "./SectionRail";
import { LanguageButton, useLanguage } from "./Language";
import { CONTACT, PAYMENT_METHODS, SOCIAL_LINKS } from "./site-config";

type SocialLinkItem = {
  label: string;
  href: string;
  icon: string;
};

const BUILTIN_SOCIAL_ICONS = new Set(["linkedin-alt", "github-alt", "instagram"]);

const THEME_STORAGE_KEY = "portfolio-theme";

function CurrentYear() {
  return new Date().getFullYear();
}

export default function SiteShell({
  children,
  socialLinks,
}: {
  children: React.ReactNode;
  socialLinks?: SocialLinkItem[];
}) {
  const activeSocialLinks = socialLinks ?? SOCIAL_LINKS;
  const whatsappLink = socialLinks
    ? socialLinks.find((item) => item.icon === "whatsapp")
    : { href: CONTACT.whatsapp };
  const path = usePathname();
  const { ar } = useLanguage();
  const themeButton = useRef<HTMLButtonElement>(null);

  function applyTheme(dark: boolean) {
    themeButton.current?.setAttribute("aria-pressed", String(dark));
  }

  useEffect(() => {
    let dark = true;
    try {
      dark = localStorage.getItem(THEME_STORAGE_KEY) !== "light";
    } catch {
      /* Storage may be disabled. */
    }
    applyTheme(dark);
  }, []);

  function toggleTheme() {
    const dark = themeButton.current?.getAttribute("aria-pressed") !== "true";
    if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.startViewTransition(() => applyTheme(dark));
    } else {
      applyTheme(dark);
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, dark ? "dark" : "light");
    } catch {
      /* Keep the selection for this visit. */
    }
  }

  return (
    <main id="home">
      <GridCanvas />
      <header className="grid-bar">
        <div className="site-container">
          <Link href="/" aria-label={ar ? "محمود عودة — الرئيسية" : "Mahmoud Ouda — Home"}>
            <Logo className="nav-logo" />
          </Link>
          <nav aria-label={ar ? "التنقل الرئيسي" : "Main"}>
            <div className="nav-links">
              <Link href="/" aria-current={path === "/" ? "page" : undefined}>
                {ar ? "الرئيسية" : "Home"}
              </Link>
              <Link href="/work" aria-current={path.startsWith("/work") ? "page" : undefined}>
                {ar ? "أعمالي" : "Work"}
              </Link>
              <Link href="/about" aria-current={path === "/about" ? "page" : undefined}>
                {ar ? "عنّي" : "About"}
              </Link>
              <Link href="/services" aria-current={path === "/services" ? "page" : undefined}>
                {ar ? "خدماتي" : "Services"}
              </Link>
              <a href={path === "/contact" ? "#home" : "#contact"} aria-current={path === "/contact" ? "page" : undefined}>{ar ? "تواصل" : "Contact"}</a>
            </div>
            <div className="nav-controls">
              <LanguageButton />
              <button
                ref={themeButton}
                className="theme-toggle"
                aria-label={ar ? "الوضع المظلم" : "Dark mode"}
                title={ar ? "تبديل مظهر الموقع" : "Switch theme"}
                aria-pressed="true"
                onClick={toggleTheme}
              >
                <svg
                  aria-hidden="true"
                  width="19"
                  height="19"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path className="moon" d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z" />
                  <g className="sun">
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4L19 5" />
                  </g>
                </svg>
              </button>
            </div>
          </nav>
        </div>
      </header>
      {path !== "/contact" && <SectionRail key={path + ar} path={path} />}
      {children}
      {path !== "/contact" && <section id="contact" aria-labelledby="cta-title">
        <div className="site-container">
          <h2 id="cta-title">
            {ar ? (
              <>
                الفكرة منك.
                <br />
                والحلّ الذكي منّي.
              </>
            ) : (
              <>
                You bring the idea.
                <br />
                I’ll make it intelligent.
              </>
            )}
          </h2>
          <div className="cta-track">
            <Link href="/contact">
              {ar ? "تواصل معي" : "Get in touch"} <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      </section>}
      <footer className="site-footer" role="contentinfo">
        <div className="site-container">
          <div className="footer-signature">
            <Logo />
          </div>
          <div
            className="footer-channels"
            role="group"
            aria-label={ar ? "حسابات التواصل" : "Social profiles and contact"}
          >
            {activeSocialLinks.map(({ label, href, icon }) => {
              const isExternal = !href.startsWith("mailto:");
              return (
                <a
                  key={`${label}-${href}`}
                  href={href}
                  aria-label={label}
                  title={icon === "mail" ? href.replace(/^mailto:/i, "") : label}
                  target={isExternal ? "_blank" : undefined}
                  rel={isExternal ? "noopener noreferrer" : undefined}
                >
                  {BUILTIN_SOCIAL_ICONS.has(icon) ? (
                    <span aria-hidden="true" style={{ maskImage: `url(/uil-${icon}.svg)` }} />
                  ) : icon === "whatsapp" ? (
                    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9">
                      <path d="M3 21l1.3-4.7a9.4 9.4 0 1 1 3.5 3.4Z" />
                      <path
                        fill="currentColor"
                        stroke="none"
                        d="M8.5 7c-.6 0-1.5 1.2-1.5 2.5 0 2.8 4.7 7.5 7.9 7.5 1.5 0 2.5-1.2 2.5-2.4 0-.3-2.6-1.7-2.9-1.5l-1.2 1.4a8 8 0 0 1-3.8-3.7l1.1-1.3L9.5 7Z"
                      />
                    </svg>
                  ) : icon === "mail" ? (
                    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9">
                      <rect x="2.5" y="4.5" width="19" height="15" rx="2.5" />
                      <path d="m3 6 9 7 9-7" />
                    </svg>
                  ) : icon === "globe" ? (
                    <Globe size={20} strokeWidth={1.9} aria-hidden="true" />
                  ) : (
                    <Link2 size={20} strokeWidth={1.9} aria-hidden="true" />
                  )}
                </a>
              );
            })}
            {!socialLinks && (
              <>
                <a
                  href={CONTACT.whatsapp}
                  aria-label="WhatsApp"
                  title="WhatsApp"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9">
                    <path d="M3 21l1.3-4.7a9.4 9.4 0 1 1 3.5 3.4Z" />
                    <path
                      fill="currentColor"
                      stroke="none"
                      d="M8.5 7c-.6 0-1.5 1.2-1.5 2.5 0 2.8 4.7 7.5 7.9 7.5 1.5 0 2.5-1.2 2.5-2.4 0-.3-2.6-1.7-2.9-1.5l-1.2 1.4a8 8 0 0 1-3.8-3.7l1.1-1.3L9.5 7Z"
                    />
                  </svg>
                </a>
                <a
                  href={`mailto:${CONTACT.email}`}
                  aria-label={ar ? "راسل محمود عودة" : "Email Mahmoud Ouda"}
                  title={CONTACT.email}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9">
                    <rect x="2.5" y="4.5" width="19" height="15" rx="2.5" />
                    <path d="m3 6 9 7 9-7" />
                  </svg>
                </a>
              </>
            )}
          </div>
          <a className="footer-top" href="#home">
            {ar ? "العودة للأعلى" : "Back to top"}
            <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M10 18V2m-7 7 7-7 7 7" fill="none" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </a>
        </div>
        <div className="payment-row">
          <small>
            ©{" "}
            <Suspense fallback={null}>
              <CurrentYear />
            </Suspense>{" "}
            {ar ? "محمود عودة" : "Mahmoud Ouda"}
          </small>
          <ul aria-label={ar ? "وسائل الدفع المتاحة" : "Accepted Payment Methods"}>
            {PAYMENT_METHODS.map(({ file, en, ar: arabic }) => (
              <li key={file} className="payment-badge">
                <Image
                  src={`/payments/${file}`}
                  width={file.endsWith(".svg") ? 56 : 24}
                  height={24}
                  alt=""
                  unoptimized
                />
                <span>{ar ? arabic : en}</span>
              </li>
            ))}
          </ul>
        </div>
      </footer>
      {whatsappLink && (
        <a
          className="whatsapp-float"
          href={whatsappLink.href}
          aria-label={ar ? "تواصل عبر واتساب" : "Chat on WhatsApp"}
          title={ar ? "تواصل عبر واتساب" : "Chat on WhatsApp"}
          target="_blank"
          rel="noopener noreferrer"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9">
            <path d="M3 21l1.3-4.7a9.4 9.4 0 1 1 3.5 3.4Z" />
            <path
              fill="currentColor"
              stroke="none"
              d="M8.5 7c-.6 0-1.5 1.2-1.5 2.5 0 2.8 4.7 7.5 7.9 7.5 1.5 0 2.5-1.2 2.5-2.4 0-.3-2.6-1.7-2.9-1.5l-1.2 1.4a8 8 0 0 1-3.8-3.7l1.1-1.3L9.5 7Z"
            />
          </svg>
        </a>
      )}
    </main>
  );
}
