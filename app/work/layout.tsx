import { getPublishedSocialLinks } from "@/lib/data";
import SiteShell from "../SiteShell";

export default async function WorkLayout({ children }: { children: React.ReactNode }) {
  const dbSocialLinks = await getPublishedSocialLinks();
  const socialLinks = dbSocialLinks.map((s) => ({
    label: s.label,
    href: s.url,
    icon: s.icon,
  }));
  return <SiteShell socialLinks={socialLinks}>{children}</SiteShell>;
}
