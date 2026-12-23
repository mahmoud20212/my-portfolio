"use client";

import { MonitorSmartphone, UserCog } from "lucide-react";
import { useState } from "react";
import { useLanguage } from "@/app/Language";
import type { ActiveSessionItem } from "@/lib/auth";
import styles from "../../admin.module.css";
import SessionsSection from "./SessionsSection";
import SettingsForm from "./SettingsForm";

type TabKey = "account" | "sessions";

export default function SettingsTabs({
  name,
  email,
  sessions,
}: {
  name: string;
  email: string;
  sessions: ActiveSessionItem[];
}) {
  const { ar } = useLanguage();
  const [tab, setTab] = useState<TabKey>("account");

  return (
    <div>
      <div className={styles.pageHeader}>
        <div>
          <h1>{ar ? "إعدادات الحساب" : "Account settings"}</h1>
          <p>
            {ar
              ? "إدارة بيانات حساب الإدارة وكلمة المرور والجلسات النشطة."
              : "Manage your admin profile, password, and active sessions."}
          </p>
        </div>
      </div>

      <div className={styles.tabsBar} role="tablist" aria-label={ar ? "أقسام الإعدادات" : "Settings sections"}>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "account"}
          className={`${styles.tabBtn} ${tab === "account" ? styles.tabBtnActive : ""}`}
          onClick={() => setTab("account")}
        >
          <UserCog size={16} strokeWidth={1.9} aria-hidden="true" />
          <span>{ar ? "بيانات الحساب" : "Account"}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === "sessions"}
          className={`${styles.tabBtn} ${tab === "sessions" ? styles.tabBtnActive : ""}`}
          onClick={() => setTab("sessions")}
        >
          <MonitorSmartphone size={16} strokeWidth={1.9} aria-hidden="true" />
          <span>{ar ? "إدارة الجلسات" : "Sessions"}</span>
          <span className={`${styles.badge} ${tab === "sessions" ? styles.tabBadgeActive : styles.badgeBlue}`}>
            {sessions.length}
          </span>
        </button>
      </div>

      <div role="tabpanel" hidden={tab !== "account"}>
        <SettingsForm name={name} email={email} hideHeader />
      </div>

      <div role="tabpanel" hidden={tab !== "sessions"}>
        <SessionsSection initialSessions={sessions} compact />
      </div>
    </div>
  );
}
