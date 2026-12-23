import type { Metadata } from "next";
import { getPublishedSocialLinks } from "@/lib/data";
import { T } from "../Language";
import SiteShell from "../SiteShell";
import { LuMail, LuArrowUpRight } from "react-icons/lu";
import { SiWhatsapp } from "react-icons/si";
import ContactForm from "./ContactForm";
import styles from "./contact.module.css";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Mahmoud Ouda to discuss AI automation, AI agents, or web development projects.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact | Mahmoud Ouda",
    description: "Get in touch with Mahmoud Ouda to discuss AI automation, AI agents, or web development projects.",
    url: "/contact",
  },
};

export default async function Contact() {
  const dbSocialLinks = await getPublishedSocialLinks();
  const socialLinks = dbSocialLinks.map((s) => ({
    label: s.label,
    href: s.url,
    icon: s.icon,
  }));
  const emailLink = socialLinks.find((s) => s.icon === "mail");
  const whatsappLink = socialLinks.find((s) => s.icon === "whatsapp");

  return (
    <SiteShell socialLinks={socialLinks}>
      <article className={styles.page}>
        <div className="site-container">
          <div>
            <h1><T en="Get in touch." ar="تواصل معي." /></h1>
            <h2><T en="What would you like to build or automate?" ar="ما الذي تودّ بناءه أو أتمتته؟" /></h2>
            {(emailLink || whatsappLink) && (
              <div className={styles.directLinks}>
                {emailLink && (
                  <a href={emailLink.href}>
                    <LuMail />
                    <bdi>{emailLink.href.replace(/^mailto:/i, "")}</bdi>
                    <LuArrowUpRight />
                  </a>
                )}
                {whatsappLink && (
                  <a href={whatsappLink.href} target="_blank" rel="noopener noreferrer">
                    <SiWhatsapp />
                    <T en="WhatsApp" ar="واتساب" />
                    <LuArrowUpRight />
                  </a>
                )}
              </div>
            )}
          </div>
          <ContactForm />
        </div>
      </article>
    </SiteShell>
  );
}
