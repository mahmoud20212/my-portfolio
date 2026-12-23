"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Loader2, Save, X } from "lucide-react";
import { useLanguage } from "@/app/Language";
import { useToast } from "../../AdminToast";
import styles from "../../admin.module.css";
import PasswordInput from "../../PasswordInput";
import { saveSettings } from "./actions";

const notices = {
  saved: ["Changes saved.", "تم حفظ التغييرات."],
  wrong: ["Incorrect current password.", "كلمة المرور الحالية غير صحيحة."],
  mismatch: ["The new passwords don’t match.", "كلمتا المرور الجديدتان غير متطابقتين."],
  same: ["Choose a different password.", "اختر كلمة مرور مختلفة عن الحالية."],
  duplicate: ["This email is already in use.", "هذا البريد مستخدم بالفعل."],
  invalid: ["Check your name, email and password length.", "تحقّق من الاسم والبريد وطول كلمة المرور."],
  failed: ["Couldn’t save changes. Please try again.", "تعذّر الحفظ. حاول مرة أخرى."],
};

export default function SettingsForm({
  name,
  email,
  hideHeader = false,
}: {
  name: string;
  email: string;
  hideHeader?: boolean;
}) {
  const { ar } = useLanguage();
  const { toast } = useToast();
  const [pending, start] = useTransition();
  const [result, setResult] = useState<keyof typeof notices>();
  const [changingPassword, setChangingPassword] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [pendingData, setPendingData] = useState<FormData | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const currentInputRef = useRef<HTMLInputElement>(null);

  const fields = [
    ["name", ar ? "الاسم" : "Name", "text", "name"],
    ["email", ar ? "بريد تسجيل الدخول" : "Sign-in email", "email", "username"],
    ["password", ar ? "كلمة المرور الجديدة" : "New password", "password", "new-password"],
    ["confirmation", ar ? "تأكيد كلمة المرور الجديدة" : "Confirm new password", "password", "new-password"],
  ];

  useEffect(() => {
    if (!confirmOpen) return;
    currentInputRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !pending) {
        setConfirmOpen(false);
        setCurrentPassword("");
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [confirmOpen, pending]);

  function handleOpenConfirm(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const pwd = String(data.get("password") ?? "");
    const confirmation = String(data.get("confirmation") ?? "");

    setResult(undefined);

    if (pwd || confirmation) {
      if (pwd !== confirmation) {
        setResult("mismatch");
        return;
      }
      if (pwd.length < 8 || pwd.length > 128) {
        setResult("invalid");
        return;
      }
    }

    setPendingData(data);
    setCurrentPassword("");
    setConfirmOpen(true);
  }

  function handleConfirmSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || !pendingData || !currentPassword) return;

    const data = new FormData();
    pendingData.forEach((value, key) => data.set(key, value));
    data.set("current", currentPassword);

    setResult(undefined);
    start(async () => {
      try {
        const status = await saveSettings(data);
        setResult(status);
        if (status === "saved") {
          setConfirmOpen(false);
          setCurrentPassword("");
          setPendingData(null);
          setChangingPassword(false);
          toast(notices.saved[ar ? 1 : 0], "success");
          formRef.current
            ?.querySelectorAll<HTMLInputElement>('input[type="password"]')
            .forEach((input) => (input.value = ""));
        }
      } catch {
        setResult("failed");
      }
    });
  }

  const emailChanged =
    pendingData !== null && String(pendingData.get("email") ?? "").trim().toLowerCase() !== email.toLowerCase();
  const willSignOut = emailChanged || changingPassword;

  return (
    <div>
      {!hideHeader && (
        <div className={styles.pageHeader}>
          <div>
            <h1>{ar ? "إعدادات الحساب" : "Account settings"}</h1>
            <p>
              {ar
                ? "هذه البيانات خاصة بلوحة الإدارة ولا تغيّر معلومات التواصل في الموقع."
                : "These settings only affect your admin account. Public contact details stay unchanged."}
            </p>
          </div>
        </div>
      )}

      <form
        ref={formRef}
        onChange={(event) => {
          if (!confirmOpen) setResult(undefined);
          const { password, confirmation } = event.currentTarget.elements as HTMLFormControlsCollection & {
            password: HTMLInputElement;
            confirmation: HTMLInputElement;
          };
          setChangingPassword(Boolean(password.value || confirmation.value));
        }}
        onSubmit={handleOpenConfirm}
      >
        {[
          [ar ? "بيانات الحساب" : "Profile", "", false],
          [
            ar ? "تغيير كلمة المرور" : "Change password",
            ar
              ? "استخدم 8 إلى 128 حرفًا، أو اترك الحقلين فارغين للاحتفاظ بكلمة المرور الحالية."
              : "Use 8–128 characters or leave both fields blank to keep your password.",
            true,
          ],
        ].map(([title, note, optional], index) => (
          <section key={index} className={styles.card}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: note ? 16 : 16 }}>
              <h2 style={{ margin: 0 }}>{title}</h2>
              {optional && (
                <span className={styles.badge} style={{ fontSize: "0.75rem" }}>
                  {ar ? "اختياري" : "Optional"}
                </span>
              )}
            </div>
            {note && <p className={styles.settingsNote}>{note}</p>}
            <div className={styles.formGrid}>
              {fields.slice(index * 2, index * 2 + 2).map(([key, label, type, complete]) => (
                <div key={key} className={styles.field}>
                  <label htmlFor={key}>
                    {label}
                    {(complete !== "new-password" || changingPassword) && (
                      <span className={styles.requiredMark} aria-hidden="true">
                        *
                      </span>
                    )}
                  </label>
                  {type === "password" ? (
                    <PasswordInput
                      id={key}
                      name={key}
                      autoComplete={complete}
                      style={{ textAlign: ar ? "right" : "left" }}
                      required={complete !== "new-password" || changingPassword}
                      disabled={pending}
                      minLength={complete === "new-password" ? 8 : undefined}
                      maxLength={complete === "new-password" ? 128 : undefined}
                      showLabel={ar ? "إظهار كلمة المرور" : "Show password"}
                      hideLabel={ar ? "إخفاء كلمة المرور" : "Hide password"}
                    />
                  ) : (
                    <input
                      id={key}
                      name={key}
                      type={type}
                      autoComplete={complete}
                      defaultValue={key === "name" ? name : key === "email" ? email : undefined}
                      dir={key === "email" ? "ltr" : undefined}
                      style={{ textAlign: ar ? "right" : "left" }}
                      required={complete !== "new-password" || changingPassword}
                      disabled={pending}
                      maxLength={key === "name" ? 100 : key === "email" ? 254 : undefined}
                    />
                  )}
                </div>
              ))}
            </div>
          </section>
        ))}

        {result && !confirmOpen && result !== "saved" && (
          <div role="status" className={styles.errorBox}>
            {notices[result][ar ? 1 : 0]}
          </div>
        )}

        <button type="submit" className={styles.btnPrimary} disabled={pending}>
          <Save size={17} />
          {ar ? "حفظ التغييرات" : "Save changes"}
        </button>
      </form>

      {confirmOpen && (
        <div
          className={styles.modalOverlay}
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-settings-title"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !pending) {
              setConfirmOpen(false);
              setCurrentPassword("");
            }
          }}
        >
          <div className={styles.modal} style={{ width: "min(520px, 100%)" }}>
            <div className={styles.modalHeader}>
              <h2 id="confirm-settings-title">
                {ar ? "تأكيد التغييرات" : "Confirm changes"}
              </h2>
              <button
                type="button"
                className={styles.modalClose}
                aria-label={ar ? "إغلاق" : "Close"}
                disabled={pending}
                onClick={() => {
                  setConfirmOpen(false);
                  setCurrentPassword("");
                }}
              >
                <X size={18} strokeWidth={2} aria-hidden="true" />
              </button>
            </div>

            <form id="confirm-settings-form" onSubmit={handleConfirmSubmit} className={styles.modalBody}>
              <p className={styles.settingsNote} style={{ marginTop: 0, marginBottom: 16 }}>
                {willSignOut
                  ? ar
                    ? "تغيير البريد أو كلمة المرور يسجّل خروجك من جميع الأجهزة، بما فيها هذا الجهاز. أدخل كلمة المرور الحالية للمتابعة."
                    : "Changing your email or password signs you out on all devices, including this one. Enter your current password to continue."
                  : ar
                  ? "أدخل كلمة المرور الحالية لتأكيد وحفظ التغييرات."
                  : "Enter your current password to confirm and save your changes."}
              </p>

              {result && result !== "saved" && (
                <div role="status" className={styles.errorBox}>
                  {notices[result][ar ? 1 : 0]}
                </div>
              )}

              <div className={styles.field}>
                <label htmlFor="current-confirm">
                  {ar ? "كلمة المرور الحالية" : "Current password"}
                  <span className={styles.requiredMark} aria-hidden="true">
                    *
                  </span>
                </label>
                <PasswordInput
                  ref={currentInputRef}
                  id="current-confirm"
                  name="current"
                  autoComplete="current-password"
                  required
                  disabled={pending}
                  value={currentPassword}
                  onChange={(e) => {
                    setCurrentPassword(e.target.value);
                    if (result) setResult(undefined);
                  }}
                  showLabel={ar ? "إظهار كلمة المرور" : "Show password"}
                  hideLabel={ar ? "إخفاء كلمة المرور" : "Hide password"}
                />
              </div>
            </form>

            <div className={styles.modalFooter}>
              <button
                type="submit"
                form="confirm-settings-form"
                className={styles.btnPrimary}
                disabled={pending || !currentPassword}
                aria-busy={pending}
              >
                {pending ? (
                  <Loader2 size={16} strokeWidth={2.2} className={styles.spin} aria-hidden="true" />
                ) : (
                  <Save size={16} />
                )}
                <span>
                  {pending
                    ? ar
                      ? "جارٍ الحفظ…"
                      : "Saving…"
                    : ar
                    ? "تأكيد وحفظ"
                    : "Confirm & save"}
                </span>
              </button>
              <button
                type="button"
                className={styles.btnSecondary}
                disabled={pending}
                onClick={() => {
                  setConfirmOpen(false);
                  setCurrentPassword("");
                }}
              >
                {ar ? "إلغاء" : "Cancel"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
