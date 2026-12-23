import { Suspense } from "react";
import { T } from "@/app/Language";
import { prisma } from "@/lib/prisma";
import styles from "../../admin.module.css";
import SocialLinksManager from "./SocialLinksManager";

async function SocialLinksContent() {
  const socialLinks = await prisma.socialLink.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });

  return <SocialLinksManager initialLinks={socialLinks} />;
}

export default function AdminSocialLinksPage() {
  return (
    <Suspense
      fallback={
        <div className={styles.card}>
          <p style={{ color: "var(--admin-muted)" }}>
            <T en="Loading social links..." ar="جاري تحميل روابط التواصل..." />
          </p>
        </div>
      }
    >
      <SocialLinksContent />
    </Suspense>
  );
}
