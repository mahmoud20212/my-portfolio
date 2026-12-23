import { Suspense } from "react";
import { T } from "@/app/Language";
import { prisma } from "@/lib/prisma";
import styles from "../../admin.module.css";
import ReviewsManager from "./ReviewsManager";

async function ReviewsContent() {
  const reviews = await prisma.review.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });

  return <ReviewsManager initialReviews={reviews} />;
}

export default function AdminReviewsPage() {
  return (
    <Suspense
      fallback={
        <div className={styles.card}>
          <p style={{ color: "var(--admin-muted)" }}>
            <T en="Loading reviews..." ar="جاري تحميل آراء العملاء..." />
          </p>
        </div>
      }
    >
      <ReviewsContent />
    </Suspense>
  );
}
