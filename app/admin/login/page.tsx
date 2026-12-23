"use client";

import { ArrowLeft, ArrowRight, Globe, Loader2, Moon, Sun } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { useLanguage } from "@/app/Language";
import Logo from "@/app/Logo";
import styles from "../admin.module.css";
import PasswordInput from "../PasswordInput";

const THEME_KEY = "admin-theme";

export default function AdminLoginPage() {
  const router = useRouter();
  const { ar, toggle } = useLanguage();
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const saved = localStorage.getItem(THEME_KEY);
        if (saved === "dark" || saved === "light") {
          setTheme(saved);
        } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
          setTheme("dark");
        }
      } catch {}
    });
    return () => cancelAnimationFrame(id);
  }, []);

  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {}
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (loading) return;
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? (ar ? "فشل تسجيل الدخول" : "Sign-in failed"));
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError(ar ? "تعذر الاتصال بالخادم" : "Could not connect to server");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.loginWrap} data-theme={theme} dir={ar ? "rtl" : "ltr"}>
      <div className={styles.loginTopBar}>
        <button
          type="button"
          onClick={toggleTheme}
          className={styles.navActionBtn}
          aria-label={
            theme === "light"
              ? ar
                ? "تفعيل الوضع الداكن"
                : "Switch to dark mode"
              : ar
              ? "تفعيل الوضع الفاتح"
              : "Switch to light mode"
          }
          title={
            theme === "light"
              ? ar
                ? "الوضع الداكن"
                : "Dark mode"
              : ar
              ? "الوضع الفاتح"
              : "Light mode"
          }
        >
          {theme === "light" ? (
            <>
              <Moon size={16} strokeWidth={1.9} aria-hidden="true" />
              <span>{ar ? "داكن" : "Dark"}</span>
            </>
          ) : (
            <>
              <Sun size={16} strokeWidth={1.9} aria-hidden="true" />
              <span>{ar ? "فاتح" : "Light"}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={toggle}
          className={styles.navActionBtn}
          aria-label={ar ? "Switch to English" : "التبديل إلى العربية"}
          title={ar ? "Switch to English" : "التبديل إلى العربية"}
        >
          <Globe size={16} strokeWidth={1.9} aria-hidden="true" />
          <span>{ar ? "EN" : "عربي"}</span>
        </button>
      </div>

      <div className={styles.loginCard}>
        <div className={styles.loginBrand}>
          <Logo className={styles.loginLogo} />
          <h1>{ar ? "لوحة التحكم" : "Admin Dashboard"}</h1>
        </div>
        <p>
          {ar ? "سجّل الدخول للمتابعة." : "Sign in to continue."}
        </p>

        {error && <div className={styles.errorBox}>{error}</div>}

        <form onSubmit={handleSubmit} className={styles.formGrid}>
          <div className={`${styles.field} ${styles.fullSpan}`}>
            <label htmlFor="email">{ar ? "البريد الإلكتروني" : "Email address"}</label>
            <input
              id="email"
              type="email"
              dir="ltr"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
              style={{ textAlign: ar ? "right" : "left" }}
            />
          </div>

          <div className={`${styles.field} ${styles.fullSpan}`}>
            <label htmlFor="password">{ar ? "كلمة المرور" : "Password"}</label>
            <PasswordInput
              id="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              showLabel={ar ? "إظهار كلمة المرور" : "Show password"}
              hideLabel={ar ? "إخفاء كلمة المرور" : "Hide password"}
            />
          </div>

          <div
            className={styles.fullSpan}
            style={{ marginTop: 6, display: "flex", flexDirection: "column", gap: 12 }}
          >
            <button type="submit" className={styles.btnPrimary} disabled={loading} aria-busy={loading}>
              {loading ? (
                <>
                  <Loader2 size={16} strokeWidth={2.2} className={styles.spin} aria-hidden="true" />
                  <span>{ar ? "جاري التحقق..." : "Signing in..."}</span>
                </>
              ) : (
                <span>{ar ? "تسجيل الدخول" : "Sign in"}</span>
              )}
            </button>
            <Link href="/" className={styles.loginBackLink}>
              {ar ? (
                <>
                  <ArrowRight size={15} strokeWidth={1.9} aria-hidden="true" />
                  <span>العودة إلى الموقع</span>
                </>
              ) : (
                <>
                  <ArrowLeft size={15} strokeWidth={1.9} aria-hidden="true" />
                  <span>Back to website</span>
                </>
              )}
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
