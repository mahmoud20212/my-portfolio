"use client";

import {
  ExternalLink,
  FolderKanban,
  Globe,
  LayoutDashboard,
  Mail,
  MessageSquareQuote,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Share2,
  Settings,
  Star,
  Sun,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useLanguage } from "../../Language";
import Logo from "../../Logo";
import { AdminToastProvider } from "../AdminToast";
import AdminLogoutButton from "./AdminLogoutButton";
import styles from "../admin.module.css";

type AdminShellProps = {
  adminName: string;
  newMessagesCount: number;
  children: React.ReactNode;
};

const THEME_KEY = "admin-theme";
const SIDEBAR_KEY = "admin-sidebar-collapsed";

export default function AdminShell({ adminName, newMessagesCount, children }: AdminShellProps) {
  const pathname = usePathname();
  const { ar, toggle } = useLanguage();
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 900px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const savedTheme = localStorage.getItem(THEME_KEY);
        if (savedTheme === "dark" || savedTheme === "light") {
          setTheme(savedTheme);
        } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
          setTheme("dark");
        }
        if (localStorage.getItem(SIDEBAR_KEY) === "1") {
          setCollapsed(true);
        }
      } catch {}
    });
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {}
  }

  function handleToggleSidebar() {
    if (window.matchMedia("(max-width: 900px)").matches) {
      setMobileOpen((open) => !open);
      return;
    }
    const next = !collapsed;
    setCollapsed(next);
    try {
      localStorage.setItem(SIDEBAR_KEY, next ? "1" : "0");
    } catch {}
  }

  const navItems = [
    {
      href: "/admin",
      labelAr: "نظرة عامة",
      labelEn: "Overview",
      icon: LayoutDashboard,
      active: pathname === "/admin",
    },
    {
      href: "/admin/projects",
      labelAr: "المشاريع",
      labelEn: "Projects",
      icon: FolderKanban,
      active: pathname.startsWith("/admin/projects"),
    },
    {
      href: "/admin/reviews",
      labelAr: "آراء العملاء",
      labelEn: "Client Reviews",
      icon: Star,
      active: pathname.startsWith("/admin/reviews"),
    },
    {
      href: "/admin/recommendations",
      labelAr: "التوصيات",
      labelEn: "Recommendations",
      icon: MessageSquareQuote,
      active: pathname.startsWith("/admin/recommendations"),
    },
    {
      href: "/admin/social",
      labelAr: "روابط التواصل",
      labelEn: "Social Links",
      icon: Share2,
      active: pathname.startsWith("/admin/social"),
    },
    {
      href: "/admin/messages",
      labelAr: "الرسائل",
      labelEn: "Messages",
      icon: Mail,
      active: pathname.startsWith("/admin/messages"),
      badge: newMessagesCount,
    },
    {
      href: "/admin/settings",
      labelAr: "إعدادات الحساب",
      labelEn: "Account settings",
      icon: Settings,
      active: pathname === "/admin/settings",
    },
  ];

  const currentPage = navItems.find((item) => item.active) ?? navItems[0];
  const isSidebarShown = isMobile ? mobileOpen : !collapsed;
  const ToggleIcon = ar
    ? isSidebarShown
      ? PanelRightClose
      : PanelRightOpen
    : isSidebarShown
    ? PanelLeftClose
    : PanelLeftOpen;

  return (
    <div className={styles.shell} data-theme={theme} dir={ar ? "rtl" : "ltr"}>
      <AdminToastProvider>
      <div
        className={`${styles.sidebarBackdrop} ${mobileOpen ? styles.sidebarBackdropOpen : ""}`}
        aria-hidden="true"
        onClick={() => setMobileOpen(false)}
      />

      <aside
        className={`${styles.sidebar} ${collapsed ? styles.sidebarCollapsed : ""} ${
          mobileOpen ? styles.sidebarMobileOpen : ""
        }`}
      >
        <div className={styles.brand}>
          <div className={styles.brandTop}>
            <Logo className={styles.brandLogo} />
            <div className={styles.brandInfo}>
              <strong>{ar ? "لوحة التحكم" : "Dashboard"}</strong>
              <span><bdi>{adminName}</bdi></span>
            </div>
            <button
              type="button"
              className={styles.sidebarCloseBtn}
              aria-label={ar ? "إغلاق القائمة" : "Close sidebar"}
              onClick={() => setMobileOpen(false)}
            >
              <X size={18} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </div>

        <nav className={styles.nav} aria-label={ar ? "إدارة المحتوى" : "Content navigation"}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const label = ar ? item.labelAr : item.labelEn;
            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? label : undefined}
                onClick={() => setMobileOpen(false)}
                className={`${styles.navLink} ${item.active ? styles.navLinkActive : ""}`}
              >
                <span className={styles.navLinkLabel}>
                  <Icon size={18} strokeWidth={1.9} aria-hidden="true" />
                  <span className={styles.navText}>{label}</span>
                </span>
                {item.badge && item.badge > 0 ? (
                  <span className={`${styles.badge} ${styles.badgeAmber} ${styles.navBadge}`}>
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className={styles.navFooter}>
          <Link
            href="/"
            title={collapsed ? (ar ? "عرض الموقع" : "View site") : undefined}
            onClick={() => setMobileOpen(false)}
            className={styles.navLink}
          >
            <span className={styles.navLinkLabel}>
              <ExternalLink size={17} strokeWidth={1.9} aria-hidden="true" />
              <span className={styles.navText}>{ar ? "عرض الموقع" : "View site"}</span>
            </span>
          </Link>
          <AdminLogoutButton />
        </div>
      </aside>

      <div className={styles.contentCol}>
        <header className={styles.navbar}>
          <div className={styles.navbarTitle}>
            <button
              type="button"
              onClick={handleToggleSidebar}
              className={styles.menuToggleBtn}
              aria-label={
                !isSidebarShown
                  ? ar
                    ? "توسيع القائمة الجانبية"
                    : "Expand sidebar"
                  : ar
                  ? "طي القائمة الجانبية"
                  : "Collapse sidebar"
              }
              title={
                !isSidebarShown
                  ? ar
                    ? "توسيع القائمة"
                    : "Expand sidebar"
                  : ar
                  ? "طي القائمة"
                  : "Collapse sidebar"
              }
              aria-expanded={isSidebarShown}
            >
              <ToggleIcon size={18} strokeWidth={1.9} aria-hidden="true" />
            </button>
            <span>{ar ? currentPage.labelAr : currentPage.labelEn}</span>
          </div>

          <div className={styles.navbarActions}>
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
        </header>

        <main className={styles.main}>{children}</main>
      </div>
      </AdminToastProvider>
    </div>
  );
}
