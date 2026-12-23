"use client";

import {
  ExternalLink,
  Globe,
  Link2,
  Loader2,
  Mail,
  MessageCircle,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { useLanguage } from "@/app/Language";
import type { PublicSocialLink } from "@/lib/data";
import { useToast } from "../../AdminToast";
import styles from "../../admin.module.css";

const PLATFORM_PRESETS = [
  { platform: "LinkedIn", icon: "linkedin-alt" },
  { platform: "GitHub", icon: "github-alt" },
  { platform: "Instagram", icon: "instagram" },
  { platform: "WhatsApp", icon: "whatsapp" },
  { platform: "Email", icon: "mail" },
  { platform: "X / Twitter", icon: "twitter" },
  { platform: "YouTube", icon: "youtube" },
  { platform: "Facebook", icon: "facebook" },
  { platform: "Telegram", icon: "telegram" },
  { platform: "TikTok", icon: "tiktok" },
  { platform: "Behance", icon: "behance" },
  { platform: "Dribbble", icon: "dribbble" },
  { platform: "Website", icon: "globe" },
] as const;

const ICON_OPTIONS = [
  { key: "linkedin-alt", label: "LinkedIn" },
  { key: "github-alt", label: "GitHub" },
  { key: "instagram", label: "Instagram" },
  { key: "whatsapp", label: "WhatsApp" },
  { key: "mail", label: "Email" },
  { key: "globe", label: "Website" },
  { key: "link", label: "Link" },
] as const;

function SocialIconPreview({ icon, size = 18 }: { icon: string; size?: number }) {
  if (icon === "linkedin-alt" || icon === "github-alt" || icon === "instagram") {
    return (
      <span
        aria-hidden="true"
        style={{
          width: size,
          height: size,
          display: "block",
          backgroundColor: "currentColor",
          WebkitMaskImage: `url(/uil-${icon}.svg)`,
          maskImage: `url(/uil-${icon}.svg)`,
          WebkitMaskRepeat: "no-repeat",
          maskRepeat: "no-repeat",
          WebkitMaskSize: "contain",
          maskSize: "contain",
          WebkitMaskPosition: "center",
          maskPosition: "center",
          flexShrink: 0,
        }}
      />
    );
  }
  if (icon === "whatsapp") {
    return <MessageCircle size={size} strokeWidth={1.9} aria-hidden="true" />;
  }
  if (icon === "mail") {
    return <Mail size={size} strokeWidth={1.9} aria-hidden="true" />;
  }
  if (icon === "globe") {
    return <Globe size={size} strokeWidth={1.9} aria-hidden="true" />;
  }
  return <Link2 size={size} strokeWidth={1.9} aria-hidden="true" />;
}

type SocialForm = {
  platform: string;
  label: string;
  url: string;
  icon: string;
  sortOrder: number;
  published: boolean;
};

const emptyForm: SocialForm = {
  platform: "LinkedIn",
  label: "LinkedIn",
  url: "",
  icon: "linkedin-alt",
  sortOrder: 0,
  published: true,
};

export default function SocialLinksManager({
  initialLinks,
}: {
  initialLinks: PublicSocialLink[];
}) {
  const { ar } = useLanguage();
  const { toast } = useToast();
  const [links, setLinks] = useState<PublicSocialLink[]>(initialLinks);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<SocialForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "PUBLISHED" | "HIDDEN">("ALL");

  const filteredLinks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return links.filter((item) => {
      if (statusFilter === "PUBLISHED" && !item.published) return false;
      if (statusFilter === "HIDDEN" && item.published) return false;
      if (q) {
        const hay = `${item.platform} ${item.label} ${item.url}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [links, searchQuery, statusFilter]);

  const hasActiveFilters = searchQuery.trim() !== "" || statusFilter !== "ALL";

  useEffect(() => {
    if (!showForm) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowForm(false);
        setEditingId(null);
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [showForm]);

  function openNew() {
    setEditingId(null);
    setForm({ ...emptyForm, sortOrder: links.length });
    setError("");
    setShowForm(true);
  }

  function openEdit(item: PublicSocialLink) {
    setEditingId(item.id);
    setForm({
      platform: item.platform,
      label: item.label,
      url: item.url,
      icon: item.icon,
      sortOrder: item.sortOrder,
      published: item.published,
    });
    setError("");
    setShowForm(true);
  }

  function handlePlatformChange(platformName: string) {
    const preset = PLATFORM_PRESETS.find((p) => p.platform === platformName);
    setForm((prev) => ({
      ...prev,
      platform: platformName,
      label: prev.label === prev.platform || !prev.label ? platformName : prev.label,
      icon: preset ? preset.icon : prev.icon || "globe",
    }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");

    const payload = {
      platform: form.platform.trim(),
      label: form.label.trim(),
      url: form.url.trim(),
      icon: form.icon.trim() || "globe",
      sortOrder: Number(form.sortOrder) || 0,
      published: form.published,
    };

    try {
      const url = editingId ? `/api/social-links/${editingId}` : "/api/social-links";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? (ar ? "تعذر حفظ الرابط" : "Failed to save link"));
        return;
      }

      if (editingId) {
        setLinks((prev) =>
          prev
            .map((l) => (l.id === editingId ? data.socialLink : l))
            .sort((a, b) => a.sortOrder - b.sortOrder)
        );
        toast(ar ? "تم تحديث الرابط بنجاح." : "Social link updated successfully.", "success");
      } else {
        setLinks((prev) =>
          [...prev, data.socialLink].sort((a, b) => a.sortOrder - b.sortOrder)
        );
        toast(ar ? "تمت إضافة الرابط بنجاح." : "Social link added successfully.", "success");
      }
      setShowForm(false);
      setEditingId(null);
    } catch {
      setError(ar ? "تعذر الاتصال بالخادم" : "Could not connect to server");
    } finally {
      setSaving(false);
    }
  }

  async function togglePublished(item: PublicSocialLink) {
    try {
      const res = await fetch(`/api/social-links/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ published: !item.published }),
      });
      const data = await res.json();
      if (res.ok) {
        setLinks((prev) => prev.map((l) => (l.id === item.id ? data.socialLink : l)));
      }
    } catch {}
  }

  async function handleDelete(item: PublicSocialLink) {
    if (
      !confirm(
        ar
          ? `هل أنت متأكد من حذف رابط "${item.label}"؟`
          : `Are you sure you want to delete "${item.label}"?`
      )
    )
      return;
    setError("");
    try {
      const res = await fetch(`/api/social-links/${item.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json();
        toast(data.error ?? (ar ? "تعذر حذف الرابط" : "Failed to delete link"), "error");
        return;
      }
      setLinks((prev) => prev.filter((l) => l.id !== item.id));
      toast(ar ? "تم حذف الرابط." : "Social link deleted.", "success");
    } catch {
      toast(ar ? "تعذر الاتصال بالخادم" : "Could not connect to server", "error");
    }
  }

  return (
    <div>
      <div className={styles.pageHeader}>
        <div>
          <h1>{ar ? "روابط التواصل الاجتماعي" : "Social Media Links"}</h1>
          <p>
            {ar
              ? `${links.length} رابط مسجّل ويظهر في أسفل الموقع.`
              : `${links.length} links displayed in the site footer.`}
          </p>
        </div>
        <button type="button" onClick={openNew} className={styles.btnPrimary}>
          <Plus size={16} strokeWidth={2.2} aria-hidden="true" />
          <span>{ar ? "رابط جديد" : "New Link"}</span>
        </button>
      </div>

      {error && !showForm && <div className={styles.errorBox}>{error}</div>}

      {showForm && (
        <div
          className={styles.modalOverlay}
          role="dialog"
          aria-modal="true"
          aria-labelledby="social-modal-title"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setShowForm(false);
              setEditingId(null);
            }
          }}
        >
          <div className={styles.modal} style={{ width: "min(840px, 100%)" }}>
            <div className={styles.modalHeader}>
              <h2 id="social-modal-title">
                {editingId
                  ? ar
                    ? "تعديل رابط تواصل"
                    : "Edit Social Link"
                  : ar
                  ? "إضافة رابط تواصل جديد"
                  : "Add New Social Link"}
              </h2>
              <button
                type="button"
                className={styles.modalClose}
                aria-label={ar ? "إغلاق" : "Close"}
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                }}
              >
                <X size={18} strokeWidth={2} aria-hidden="true" />
              </button>
            </div>

            <form
              id="social-form"
              onSubmit={handleSubmit}
              className={styles.modalBody}
            >
              {error && <div className={styles.errorBox}>{error}</div>}
              <div className={styles.formGrid}>
                <div className={styles.field}>
                  <label>{ar ? "المنصة" : "Platform"}</label>
                  <select
                    value={form.platform}
                    onChange={(e) => handlePlatformChange(e.target.value)}
                  >
                    {PLATFORM_PRESETS.map((p) => (
                      <option key={p.platform} value={p.platform}>
                        {p.platform}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.field}>
                  <label>{ar ? "اسم العرض (Label)" : "Display Label"}</label>
                  <input
                    required
                    value={form.label}
                    onChange={(e) => setForm({ ...form, label: e.target.value })}
                    placeholder="LinkedIn"
                  />
                </div>

                <div className={`${styles.field} ${styles.fullSpan}`}>
                  <label>
                    {ar
                      ? "الرابط أو البريد (https://... أو mailto:...)"
                      : "URL or Email (https://... or mailto:...)"}
                  </label>
                  <input
                    dir="ltr"
                    type="text"
                    required
                    value={form.url}
                    onChange={(e) => setForm({ ...form, url: e.target.value })}
                    placeholder={
                      form.icon === "mail"
                        ? "mailto:name@example.com"
                        : form.icon === "whatsapp"
                        ? "https://wa.me/970..."
                        : "https://..."
                    }
                  />
                </div>

                <div className={`${styles.field} ${styles.fullSpan}`}>
                  <label>{ar ? "اختر الأيقونة" : "Choose Icon"}</label>
                  <div className={styles.iconPickerGrid}>
                    {ICON_OPTIONS.map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, icon: opt.key }))}
                        className={`${styles.iconPickerBtn} ${
                          form.icon === opt.key ? styles.iconPickerBtnActive : ""
                        }`}
                      >
                        <SocialIconPreview icon={opt.key} size={17} />
                        <span>{opt.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className={styles.field}>
                  <label>{ar ? "الترتيب" : "Sort Order"}</label>
                  <input
                    type="number"
                    value={form.sortOrder}
                    onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
                  />
                </div>

                <div className={styles.field} style={{ justifyContent: "flex-end" }}>
                  <div className={styles.checkboxRow} style={{ paddingBottom: 8 }}>
                    <label>
                      <input
                        type="checkbox"
                        checked={form.published}
                        onChange={(e) => setForm({ ...form, published: e.target.checked })}
                      />
                      <span>{ar ? "ظاهر في الموقع" : "Visible on site"}</span>
                    </label>
                  </div>
                </div>
              </div>
            </form>

            <div className={styles.modalFooter}>
              <button
                type="submit"
                form="social-form"
                disabled={saving}
                aria-busy={saving}
                className={styles.btnPrimary}
              >
                {saving && <Loader2 size={16} strokeWidth={2.2} className={styles.spin} aria-hidden="true" />}
                <span>
                  {saving
                    ? ar
                      ? "جاري الحفظ..."
                      : "Saving..."
                    : editingId
                    ? ar
                      ? "حفظ التعديلات"
                      : "Save Changes"
                    : ar
                    ? "إضافة الرابط"
                    : "Add Link"}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                }}
                className={styles.btnSecondary}
              >
                {ar ? "إلغاء" : "Cancel"}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className={styles.card}>
        <div className={styles.filtersBar}>
          <div className={styles.searchWrap}>
            <Search size={16} strokeWidth={2} className={styles.searchIcon} aria-hidden="true" />
            <input
              type="search"
              className={styles.searchInput}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={ar ? "ابحث باسم المنصة أو الرابط..." : "Search by platform or URL..."}
            />
          </div>

          <select
            className={styles.filterSelect}
            aria-label={ar ? "تصفية حسب الحالة" : "Filter by status"}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "ALL" | "PUBLISHED" | "HIDDEN")}
          >
            <option value="ALL">{ar ? "كل الحالات" : "All Statuses"}</option>
            <option value="PUBLISHED">{ar ? "ظاهر" : "Visible"}</option>
            <option value="HIDDEN">{ar ? "مخفي" : "Hidden"}</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setStatusFilter("ALL");
              }}
              className={styles.btnSecondary}
            >
              <RotateCcw size={14} strokeWidth={2} aria-hidden="true" />
              <span>{ar ? "مسح الفلاتر" : "Reset"}</span>
            </button>
          )}
        </div>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>{ar ? "الأيقونة" : "Icon"}</th>
                <th>{ar ? "المنصة" : "Platform"}</th>
                <th>{ar ? "الرابط" : "URL"}</th>
                <th>{ar ? "الترتيب" : "Order"}</th>
                <th>{ar ? "الحالة" : "Status"}</th>
                <th>{ar ? "إجراءات" : "Actions"}</th>
              </tr>
            </thead>
            <tbody>
              {filteredLinks.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    style={{ textAlign: "center", padding: "28px 12px", color: "var(--admin-muted)" }}
                  >
                    {ar ? "لا توجد روابط مطابقة." : "No social links found."}
                  </td>
                </tr>
              ) : (
                filteredLinks.map((item) => {
                  const isExternal = !item.url.startsWith("mailto:");
                  return (
                    <tr key={item.id}>
                      <td>
                        <div
                          style={{
                            width: 38,
                            height: 38,
                            borderRadius: 10,
                            display: "grid",
                            placeItems: "center",
                            background: "var(--admin-surface-2)",
                            border: "1px solid var(--admin-border)",
                            color: "var(--admin-text)",
                          }}
                        >
                          <SocialIconPreview icon={item.icon} size={18} />
                        </div>
                      </td>
                      <td>
                        <strong>{item.label}</strong>
                        <div style={{ fontSize: "0.78rem", color: "var(--admin-muted)" }}>
                          {item.platform}
                        </div>
                      </td>
                      <td style={{ textAlign: "start" }}>
                        <a
                          href={item.url}
                          target={isExternal ? "_blank" : undefined}
                          rel={isExternal ? "noopener noreferrer" : undefined}
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 6,
                            fontSize: "0.85rem",
                            color: "var(--admin-muted)",
                          }}
                        >
                          <bdi dir="ltr">{item.url}</bdi>
                          {isExternal && (
                            <ExternalLink size={13} strokeWidth={2} aria-hidden="true" />
                          )}
                        </a>
                      </td>
                      <td>{item.sortOrder}</td>
                      <td>
                        <div className={styles.statusCell}>
                          <button
                            type="button"
                            onClick={() => togglePublished(item)}
                            className={`${styles.badge} ${item.published ? styles.badgeGreen : styles.badgeAmber}`}
                            style={{ cursor: "pointer" }}
                          >
                            {item.published ? (ar ? "ظاهر" : "Visible") : ar ? "مخفي" : "Hidden"}
                          </button>
                        </div>
                      </td>
                      <td>
                        <div className={styles.actionsCell}>
                          <button
                            type="button"
                            onClick={() => openEdit(item)}
                            className={styles.btnSecondary}
                          >
                            <Pencil size={14} strokeWidth={2} aria-hidden="true" />
                            <span>{ar ? "تعديل" : "Edit"}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item)}
                            className={styles.btnDanger}
                          >
                            <Trash2 size={14} strokeWidth={2} aria-hidden="true" />
                            <span>{ar ? "حذف" : "Delete"}</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className={styles.paginationBar}>
          <div className={styles.paginationInfo}>
            <span>
              {ar
                ? `إجمالي الروابط: ${filteredLinks.length}`
                : `Total links: ${filteredLinks.length}`}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
