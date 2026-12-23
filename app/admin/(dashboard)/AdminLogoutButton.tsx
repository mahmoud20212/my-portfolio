"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useLanguage } from "../../Language";
import styles from "../admin.module.css";

export default function AdminLogoutButton() {
  const router = useRouter();
  const { ar } = useLanguage();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <button type="button" onClick={handleLogout} disabled={loading} className={styles.logoutBtn}>
      <LogOut size={17} strokeWidth={1.9} aria-hidden="true" />
      <span>
        {loading
          ? ar
            ? "جاري الخروج..."
            : "Signing out..."
          : ar
          ? "تسجيل الخروج"
          : "Sign out"}
      </span>
    </button>
  );
}
