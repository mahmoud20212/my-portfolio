import Link from "next/link";
import { Suspense } from "react";
import { T } from "@/app/Language";
import { prisma } from "@/lib/prisma";
import styles from "../admin.module.css";

async function AdminOverviewContent() {
  const [projectsCount, publishedProjects, recsCount, messagesCount, newMessagesCount, latestMessages] =
    await Promise.all([
      prisma.project.count(),
      prisma.project.count({ where: { published: true } }),
      prisma.recommendation.count(),
      prisma.contactMessage.count(),
      prisma.contactMessage.count({ where: { status: "NEW" } }),
      prisma.contactMessage.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
    ]);

  return (
    <div>
      <div className={styles.pageHeader}>
        <div>
          <h1><T en="Overview" ar="نظرة عامة" /></h1>
          <p>
            <T
              en="A quick summary of your portfolio content and incoming messages."
              ar="ملخص سريع لمحتوى منصتك والرسائل الواردة."
            />
          </p>
        </div>
        <Link href="/admin/projects" className={styles.btnPrimary}>
          <T en="Manage Projects" ar="إدارة المشاريع" />
        </Link>
      </div>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <span><T en="Total Projects" ar="إجمالي المشاريع" /></span>
          <strong>{projectsCount}</strong>
          <small>
            <T en={`${publishedProjects} published`} ar={`${publishedProjects} منشور`} />
          </small>
        </div>
        <div className={styles.statCard}>
          <span><T en="Recommendations" ar="التوصيات" /></span>
          <strong>{recsCount}</strong>
          <small><T en="Displayed on homepage" ar="معروضة في الصفحة الرئيسية" /></small>
        </div>
        <div className={styles.statCard}>
          <span><T en="Contact Messages" ar="رسائل التواصل" /></span>
          <strong>{messagesCount}</strong>
          <small style={{ color: newMessagesCount > 0 ? "#b45309" : undefined }}>
            <T en={`${newMessagesCount} new`} ar={`${newMessagesCount} رسالة جديدة`} />
          </small>
        </div>
      </div>

      <div className={styles.card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h2 style={{ margin: 0 }}><T en="Latest Messages" ar="أحدث الرسائل" /></h2>
          <Link href="/admin/messages" className={styles.btnSecondary}>
            <T en="View all" ar="عرض الكل" />
          </Link>
        </div>

        {latestMessages.length === 0 ? (
          <p style={{ color: "var(--admin-muted)" }}>
            <T
              en="No messages yet. Contact form submissions will appear here."
              ar="لا توجد رسائل بعد. ستظهر رسائل نموذج التواصل هنا."
            />
          </p>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th><T en="Sender" ar="المرسل" /></th>
                  <th><T en="Email" ar="البريد" /></th>
                  <th><T en="Subject" ar="الموضوع" /></th>
                  <th><T en="Status" ar="الحالة" /></th>
                  <th><T en="Date" ar="التاريخ" /></th>
                </tr>
              </thead>
              <tbody>
                {latestMessages.map((msg) => (
                  <tr key={msg.id}>
                    <td>{msg.name}</td>
                    <td dir="ltr">{msg.email}</td>
                    <td>{msg.subject || "—"}</td>
                    <td>
                      <span
                        className={`${styles.badge} ${
                          msg.status === "NEW"
                            ? styles.badgeAmber
                            : msg.status === "READ"
                            ? styles.badgeGreen
                            : ""
                        }`}
                      >
                        {msg.status === "NEW" ? (
                          <T en="New" ar="جديدة" />
                        ) : msg.status === "READ" ? (
                          <T en="Read" ar="مقروءة" />
                        ) : (
                          <T en="Archived" ar="مؤرشفة" />
                        )}
                      </span>
                    </td>
                    <td dir="ltr">{new Date(msg.createdAt).toLocaleDateString("en-CA")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminOverviewPage() {
  return (
    <Suspense
      fallback={
        <div className={styles.card}>
          <p style={{ color: "var(--admin-muted)" }}>
            <T en="Loading overview..." ar="جاري تحميل نظرة عامة..." />
          </p>
        </div>
      }
    >
      <AdminOverviewContent />
    </Suspense>
  );
}
