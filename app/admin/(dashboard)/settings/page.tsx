import { redirect } from "next/navigation";
import { Suspense } from "react";
import { T } from "@/app/Language";
import { listUserSessions, requireAdmin } from "@/lib/auth";
import styles from "../../admin.module.css";
import SettingsTabs from "./SettingsTabs";

export const metadata = { title: "Account settings" };

async function SettingsContent() {
  const admin = await requireAdmin();
  if (!admin) redirect("/admin/login");
  const sessions = await listUserSessions(admin.id);

  return <SettingsTabs name={admin.name} email={admin.email} sessions={sessions} />;
}

export default function SettingsPage() {
  return (
    <Suspense
      fallback={
        <div className={styles.card}>
          <p style={{ color: "var(--admin-muted)" }}>
            <T en="Loading settings..." ar="جاري تحميل الإعدادات..." />
          </p>
        </div>
      }
    >
      <SettingsContent />
    </Suspense>
  );
}
