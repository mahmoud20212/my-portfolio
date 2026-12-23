"use client";

import { Loader2, LogOut, MonitorSmartphone, ShieldAlert, Trash2, X } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { useLanguage } from "@/app/Language";
import type { ActiveSessionItem } from "@/lib/auth";
import { useToast } from "../../AdminToast";
import styles from "../../admin.module.css";
import { revokeOtherSessions, revokeSession } from "./actions";

type ConfirmTarget =
  | { type: "single"; session: ActiveSessionItem }
  | { type: "others" }
  | null;

export default function SessionsSection({
  initialSessions,
  compact = false,
}: {
  initialSessions: ActiveSessionItem[];
  compact?: boolean;
}) {
  const { ar } = useLanguage();
  const { toast } = useToast();
  const [sessions, setSessions] = useState<ActiveSessionItem[]>(initialSessions);
  const [prevInitial, setPrevInitial] = useState<ActiveSessionItem[]>(initialSessions);
  const [pending, start] = useTransition();
  const [confirmTarget, setConfirmTarget] = useState<ConfirmTarget>(null);

  if (initialSessions !== prevInitial) {
    setPrevInitial(initialSessions);
    setSessions(initialSessions);
  }

  useEffect(() => {
    if (!confirmTarget) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !pending) setConfirmTarget(null);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [confirmTarget, pending]);

  const otherSessionsCount = sessions.filter((s) => !s.isCurrent).length;

  function handleConfirm() {
    if (pending || !confirmTarget) return;
    const target = confirmTarget;

    start(async () => {
      try {
        if (target.type === "single") {
          await revokeSession(target.session.id);
          setSessions((prev) => prev.filter((s) => s.id !== target.session.id));
          toast(ar ? "تم إنهاء الجلسة بنجاح." : "Session revoked successfully.", "success");
        } else {
          const res = await revokeOtherSessions();
          setSessions((prev) => prev.filter((s) => s.isCurrent));
          toast(
            ar
              ? `تم إنهاء ${res.count} جلسة أخرى بنجاح.`
              : `Signed out of ${res.count} other session(s).`,
            "success"
          );
        }
        setConfirmTarget(null);
      } catch (err) {
        // Next.js redirect() throws a special error; let it propagate naturally
        if (
          err &&
          typeof err === "object" &&
          "digest" in err &&
          String((err as { digest?: unknown }).digest).startsWith("NEXT_REDIRECT")
        ) {
          throw err;
        }
        toast(
          ar ? "تعذّر إنهاء الجلسة. حاول مرة أخرى." : "Couldn’t revoke session. Please try again.",
          "error"
        );
      }
    });
  }

  return (
    <section className={styles.card} style={compact ? undefined : { marginTop: 24 }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 12,
          marginBottom: 14,
        }}
      >
        <div>
          <h2 style={{ margin: 0 }}>{ar ? "إدارة الجلسات" : "Active sessions"}</h2>
          <p className={styles.settingsNote} style={{ marginTop: 4, marginBottom: 0 }}>
            {ar
              ? `${sessions.length} جلسة نشطة حالياً على حسابك.`
              : `${sessions.length} active session(s) on your account.`}
          </p>
        </div>

        <button
          type="button"
          className={styles.btnDanger}
          disabled={pending || otherSessionsCount === 0}
          onClick={() => setConfirmTarget({ type: "others" })}
        >
          <ShieldAlert size={15} strokeWidth={2} aria-hidden="true" />
          <span>
            {ar ? "إنهاء جميع الجلسات الأخرى" : "Sign out other sessions"}
          </span>
        </button>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>{ar ? "الجلسة" : "Session"}</th>
              <th>{ar ? "الحالة" : "Status"}</th>
              <th>{ar ? "تاريخ البدء" : "Started"}</th>
              <th>{ar ? "تاريخ الانتهاء" : "Expires"}</th>
              <th>{ar ? "إجراء" : "Action"}</th>
            </tr>
          </thead>
          <tbody>
            {sessions.map((session) => (
              <tr key={session.id}>
                <td>
                  <div style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
                    <MonitorSmartphone size={18} strokeWidth={1.9} aria-hidden="true" />
                    <div>
                      <strong>
                        {session.isCurrent
                          ? ar
                            ? "الجلسة الحالية"
                            : "Current session"
                          : ar
                          ? "جلسة نشطة"
                          : "Active session"}
                      </strong>
                      <div style={{ fontSize: "0.78rem", color: "var(--admin-muted)" }}>
                        <bdi dir="ltr">#{session.id.slice(-8)}</bdi>
                      </div>
                    </div>
                  </div>
                </td>
                <td>
                  <span
                    className={`${styles.badge} ${
                      session.isCurrent ? styles.badgeGreen : styles.badgeBlue
                    }`}
                  >
                    {session.isCurrent
                      ? ar
                        ? "هذا الجهاز"
                        : "This device"
                      : ar
                      ? "نشطة"
                      : "Active"}
                  </span>
                </td>
                <td style={{ textAlign: "start" }}>
                  <bdi dir="ltr">
                    {new Date(session.createdAt).toLocaleString(ar ? "ar-EG" : "en-GB", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </bdi>
                </td>
                <td style={{ textAlign: "start" }}>
                  <bdi dir="ltr">
                    {new Date(session.expiresAt).toLocaleString(ar ? "ar-EG" : "en-GB", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </bdi>
                </td>
                <td>
                  <div className={styles.actionsCell}>
                    <button
                      type="button"
                      className={styles.btnDanger}
                      disabled={pending}
                      onClick={() => setConfirmTarget({ type: "single", session })}
                    >
                      {session.isCurrent ? (
                        <LogOut size={14} strokeWidth={2} aria-hidden="true" />
                      ) : (
                        <Trash2 size={14} strokeWidth={2} aria-hidden="true" />
                      )}
                      <span>
                        {session.isCurrent
                          ? ar
                            ? "تسجيل الخروج"
                            : "Sign out"
                          : ar
                          ? "إنهاء"
                          : "Revoke"}
                      </span>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {confirmTarget && (
        <div
          className={styles.modalOverlay}
          role="dialog"
          aria-modal="true"
          aria-labelledby="revoke-session-title"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !pending) setConfirmTarget(null);
          }}
        >
          <div className={styles.modal} style={{ width: "min(480px, 100%)" }}>
            <div className={styles.modalHeader}>
              <h2 id="revoke-session-title">
                {confirmTarget.type === "others"
                  ? ar
                    ? "إنهاء جميع الجلسات الأخرى"
                    : "Sign out other sessions"
                  : confirmTarget.session.isCurrent
                  ? ar
                    ? "تسجيل الخروج من الجلسة الحالية"
                    : "Sign out of current session"
                  : ar
                  ? "إنهاء الجلسة"
                  : "Revoke session"}
              </h2>
              <button
                type="button"
                className={styles.modalClose}
                aria-label={ar ? "إغلاق" : "Close"}
                disabled={pending}
                onClick={() => setConfirmTarget(null)}
              >
                <X size={18} strokeWidth={2} aria-hidden="true" />
              </button>
            </div>

            <div className={styles.modalBody}>
              <p className={styles.settingsNote} style={{ margin: 0 }}>
                {confirmTarget.type === "others"
                  ? ar
                    ? `سيتم إنهاء ${otherSessionsCount} جلسة أخرى فوراً وإبقاؤك مسجلاً للدخول على هذا الجهاز فقط.`
                    : `This will immediately revoke ${otherSessionsCount} other session(s) and keep you signed in only on this device.`
                  : confirmTarget.session.isCurrent
                  ? ar
                    ? "سيتم تسجيل خروجك من هذا الجهاز وتوجيهك إلى صفحة تسجيل الدخول."
                    : "You will be signed out of this device and redirected to the sign-in page."
                  : ar
                  ? "سيتم إنهاء هذه الجلسة فوراً ولن يتمكن ذلك الجهاز من الوصول إلى لوحة التحكم إلا بعد تسجيل الدخول مجدداً."
                  : "This session will be revoked immediately and will need to sign in again to access the dashboard."}
              </p>
            </div>

            <div className={styles.modalFooter}>
              <button
                type="button"
                className={styles.btnDanger}
                disabled={pending}
                aria-busy={pending}
                onClick={handleConfirm}
              >
                {pending && <Loader2 size={15} strokeWidth={2.2} className={styles.spin} aria-hidden="true" />}
                <span>
                  {pending
                    ? ar
                      ? "جارٍ التنفيذ…"
                      : "Working…"
                    : confirmTarget.type === "others"
                    ? ar
                      ? "تأكيد الإنهاء"
                      : "Confirm sign out"
                    : confirmTarget.session.isCurrent
                    ? ar
                      ? "تسجيل الخروج"
                      : "Sign out"
                    : ar
                    ? "إنهاء الجلسة"
                    : "Revoke session"}
                </span>
              </button>
              <button
                type="button"
                className={styles.btnSecondary}
                disabled={pending}
                onClick={() => setConfirmTarget(null)}
              >
                {ar ? "إلغاء" : "Cancel"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
