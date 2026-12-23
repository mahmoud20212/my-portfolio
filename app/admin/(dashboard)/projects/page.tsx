import { Suspense } from "react";
import { T } from "@/app/Language";
import { serializeProject } from "@/lib/data";
import { prisma } from "@/lib/prisma";
import styles from "../../admin.module.css";
import ProjectsManager from "./ProjectsManager";

async function ProjectsContent() {
  const rows = await prisma.project.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });

  return <ProjectsManager initialProjects={rows.map(serializeProject)} />;
}

export default function AdminProjectsPage() {
  return (
    <Suspense
      fallback={
        <div className={styles.card}>
          <p style={{ color: "var(--admin-muted)" }}>
            <T en="Loading projects..." ar="جاري تحميل المشاريع..." />
          </p>
        </div>
      }
    >
      <ProjectsContent />
    </Suspense>
  );
}
