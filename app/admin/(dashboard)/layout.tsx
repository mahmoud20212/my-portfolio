import { redirect } from "next/navigation";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AdminShell from "./AdminShell";
import styles from "../admin.module.css";

export const instant = false;

async function DashboardShell({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  const newMessagesCount = await prisma.contactMessage.count({
    where: { status: "NEW" },
  });

  return (
    <AdminShell adminName={admin.name} newMessagesCount={newMessagesCount}>
      {children}
    </AdminShell>
  );
}

export default function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className={styles.loadingState}>جاري تحميل لوحة التحكم...</div>}>
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}
