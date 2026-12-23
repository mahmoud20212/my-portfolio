import { Suspense } from "react";
import { T } from "@/app/Language";
import { prisma } from "@/lib/prisma";
import styles from "../../admin.module.css";
import MessagesManager from "./MessagesManager";

async function MessagesContent() {
  const rows = await prisma.contactMessage.findMany({
    orderBy: [{ createdAt: "desc" }],
  });

  const messages = rows.map((m) => ({
    ...m,
    createdAt: m.createdAt.toISOString(),
  }));

  return <MessagesManager initialMessages={messages} />;
}

export default function AdminMessagesPage() {
  return (
    <Suspense
      fallback={
        <div className={styles.card}>
          <p style={{ color: "var(--admin-muted)" }}>
            <T en="Loading messages..." ar="جاري تحميل الرسائل..." />
          </p>
        </div>
      }
    >
      <MessagesContent />
    </Suspense>
  );
}
