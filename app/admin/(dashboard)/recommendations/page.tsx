import { Suspense } from "react";
import { T } from "@/app/Language";
import { prisma } from "@/lib/prisma";
import styles from "../../admin.module.css";
import RecommendationsManager from "./RecommendationsManager";

async function RecommendationsContent() {
  const recommendations = await prisma.recommendation.findMany({
    orderBy: [{ sortOrder: "asc" }, { date: "desc" }],
  });

  return <RecommendationsManager initialRecommendations={recommendations} />;
}

export default function AdminRecommendationsPage() {
  return (
    <Suspense
      fallback={
        <div className={styles.card}>
          <p style={{ color: "var(--admin-muted)" }}>
            <T en="Loading recommendations..." ar="جاري تحميل التوصيات..." />
          </p>
        </div>
      }
    >
      <RecommendationsContent />
    </Suspense>
  );
}
