"use client";

import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { useLanguage } from "@/app/Language";
import type { PublicReview } from "@/lib/data";
import { useToast } from "../../AdminToast";
import styles from "../../admin.module.css";

type ReviewForm = {
  nameAr: string;
  nameEn: string;
  quoteAr: string;
  quoteEn: string;
  rating: number;
  mostaqlId: string;
  sortOrder: number;
  published: boolean;
};

const emptyForm: ReviewForm = {
  nameAr: "",
  nameEn: "",
  quoteAr: "",
  quoteEn: "",
  rating: 5,
  mostaqlId: "",
  sortOrder: 0,
  published: true,
};

export default function ReviewsManager({
  initialReviews,
}: {
  initialReviews: PublicReview[];
}) {
  const { ar } = useLanguage();
  const { toast } = useToast();
  const [reviews, setReviews] = useState<PublicReview[]>(initialReviews);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<ReviewForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "PUBLISHED" | "HIDDEN">("ALL");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filteredReviews = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reviews.filter((r) => {
      if (statusFilter === "PUBLISHED" && !r.published) return false;
      if (statusFilter === "HIDDEN" && r.published) return false;
      if (q) {
        const hay = `${r.nameAr} ${r.nameEn} ${r.quoteAr} ${r.quoteEn} ${r.mostaqlId ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [reviews, searchQuery, statusFilter]);

  const hasActiveFilters = searchQuery.trim() !== "" || statusFilter !== "ALL";
  const totalPages = Math.max(1, Math.ceil(filteredReviews.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const paginatedReviews = filteredReviews.slice(startIdx, startIdx + pageSize);
  const rangeStart = filteredReviews.length === 0 ? 0 : startIdx + 1;
  const rangeEnd = Math.min(startIdx + pageSize, filteredReviews.length);

  function resetFilters() {
    setSearchQuery("");
    setStatusFilter("ALL");
    setPage(1);
  }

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
    setForm({ ...emptyForm, sortOrder: reviews.length });
    setError("");
    setShowForm(true);
  }

  function openEdit(item: PublicReview) {
    setEditingId(item.id);
    setForm({
      nameAr: item.nameAr,
      nameEn: item.nameEn,
      quoteAr: item.quoteAr,
      quoteEn: item.quoteEn,
      rating: item.rating,
      mostaqlId: item.mostaqlId ?? "",
      sortOrder: item.sortOrder,
      published: item.published,
    });
    setError("");
    setShowForm(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");

    const payload = {
      nameAr: form.nameAr.trim(),
      nameEn: form.nameEn.trim(),
      quoteAr: form.quoteAr.trim(),
      quoteEn: form.quoteEn.trim(),
      rating: Number(form.rating) || 5,
      mostaqlId: form.mostaqlId.trim() || null,
      sortOrder: Number(form.sortOrder) || 0,
      published: form.published,
    };

    try {
      const url = editingId ? `/api/reviews/${editingId}` : "/api/reviews";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? (ar ? "تعذر حفظ الرأي" : "Failed to save review"));
        return;
      }

      if (editingId) {
        setReviews((prev) =>
          prev
            .map((r) => (r.id === editingId ? data.review : r))
            .sort((a, b) => a.sortOrder - b.sortOrder)
        );
        toast(ar ? "تم تحديث الرأي بنجاح." : "Review updated successfully.", "success");
      } else {
        setReviews((prev) =>
          [...prev, data.review].sort((a, b) => a.sortOrder - b.sortOrder)
        );
        toast(ar ? "تمت إضافة الرأي بنجاح." : "Review added successfully.", "success");
      }
      setShowForm(false);
      setEditingId(null);
    } catch {
      setError(ar ? "تعذر الاتصال بالخادم" : "Could not connect to server");
    } finally {
      setSaving(false);
    }
  }

  async function togglePublished(item: PublicReview) {
    try {
      const res = await fetch(`/api/reviews/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ published: !item.published }),
      });
      const data = await res.json();
      if (res.ok) {
        setReviews((prev) => prev.map((r) => (r.id === item.id ? data.review : r)));
      }
    } catch {}
  }

  async function handleDelete(item: PublicReview) {
    const label = ar ? item.nameAr : item.nameEn;
    if (
      !confirm(
        ar
          ? `هل أنت متأكد من حذف رأي "${label}"؟`
          : `Are you sure you want to delete the review by "${label}"?`
      )
    )
      return;
    setError("");
    try {
      const res = await fetch(`/api/reviews/${item.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json();
        toast(data.error ?? (ar ? "تعذر حذف الرأي" : "Failed to delete review"), "error");
        return;
      }
      setReviews((prev) => prev.filter((r) => r.id !== item.id));
      toast(ar ? "تم حذف الرأي." : "Review deleted.", "success");
    } catch {
      toast(ar ? "تعذر الاتصال بالخادم" : "Could not connect to server", "error");
    }
  }

  return (
    <div>
      <div className={styles.pageHeader}>
        <div>
          <h1>{ar ? "آراء العملاء" : "Client Reviews"}</h1>
          <p>
            {ar
              ? `${reviews.length} تقييم مسجّل ويظهر في قسم آراء العملاء.`
              : `${reviews.length} reviews displayed in the Kind Words section.`}
          </p>
        </div>
        <button type="button" onClick={openNew} className={styles.btnPrimary}>
          <Plus size={16} strokeWidth={2.2} aria-hidden="true" />
          <span>{ar ? "رأي جديد" : "New Review"}</span>
        </button>
      </div>

      {error && !showForm && <div className={styles.errorBox}>{error}</div>}

      {showForm && (
        <div
          className={styles.modalOverlay}
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-modal-title"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setShowForm(false);
              setEditingId(null);
            }
          }}
        >
          <div className={styles.modal} style={{ width: "min(820px, 100%)" }}>
            <div className={styles.modalHeader}>
              <h2 id="review-modal-title">
                {editingId
                  ? ar
                    ? "تعديل رأي عميل"
                    : "Edit Client Review"
                  : ar
                  ? "إضافة رأي عميل جديد"
                  : "Add New Client Review"}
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
              id="review-form"
              onSubmit={handleSubmit}
              className={styles.modalBody}
            >
              {error && <div className={styles.errorBox}>{error}</div>}
              <div className={styles.formGrid}>
                <div className={styles.field}>
                  <label>{ar ? "اسم العميل بالعربية" : "Client Name (Arabic)"}</label>
                  <input
                    dir="rtl"
                    required
                    value={form.nameAr}
                    onChange={(e) => setForm({ ...form, nameAr: e.target.value })}
                  />
                </div>
                <div className={styles.field}>
                  <label>{ar ? "اسم العميل بالإنجليزية" : "Client Name (English)"}</label>
                  <input
                    dir="ltr"
                    required
                    value={form.nameEn}
                    onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
                  />
                </div>

                <div className={`${styles.field} ${styles.fullSpan}`}>
                  <label>{ar ? "نص الرأي بالعربية" : "Review Text (Arabic)"}</label>
                  <textarea
                    dir="rtl"
                    required
                    value={form.quoteAr}
                    onChange={(e) => setForm({ ...form, quoteAr: e.target.value })}
                  />
                </div>
                <div className={`${styles.field} ${styles.fullSpan}`}>
                  <label>{ar ? "نص الرأي بالإنجليزية" : "Review Text (English)"}</label>
                  <textarea
                    dir="ltr"
                    required
                    value={form.quoteEn}
                    onChange={(e) => setForm({ ...form, quoteEn: e.target.value })}
                  />
                </div>

                <div className={styles.field}>
                  <label>{ar ? "التقييم (من 5)" : "Rating (1–5)"}</label>
                  <div style={{ display: "flex", gap: 6, paddingTop: 4 }}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setForm({ ...form, rating: star })}
                        aria-label={`${star}`}
                        style={{
                          padding: 4,
                          color: star <= form.rating ? "#f59e0b" : "var(--admin-muted)",
                        }}
                      >
                        <Star
                          size={22}
                          fill={star <= form.rating ? "#f59e0b" : "none"}
                          strokeWidth={1.8}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className={styles.field}>
                  <label>
                    {ar ? "رابط التقييم (اختياري)" : "Review URL (optional)"}
                  </label>
                  <input
                    dir="ltr"
                    type="url"
                    value={form.mostaqlId}
                    onChange={(e) => setForm({ ...form, mostaqlId: e.target.value })}
                    placeholder="https://mostaql.com/u/.../reviews/..."
                  />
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
                form="review-form"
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
                    ? "إضافة الرأي"
                    : "Add Review"}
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
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder={
                ar ? "ابحث باسم العميل أو نص الرأي..." : "Search by client name or review text..."
              }
            />
          </div>

          <select
            className={styles.filterSelect}
            aria-label={ar ? "تصفية حسب الحالة" : "Filter by status"}
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as "ALL" | "PUBLISHED" | "HIDDEN");
              setPage(1);
            }}
          >
            <option value="ALL">{ar ? "كل الحالات" : "All Statuses"}</option>
            <option value="PUBLISHED">{ar ? "ظاهر" : "Visible"}</option>
            <option value="HIDDEN">{ar ? "مخفي" : "Hidden"}</option>
          </select>

          {hasActiveFilters && (
            <button type="button" onClick={resetFilters} className={styles.btnSecondary}>
              <RotateCcw size={14} strokeWidth={2} aria-hidden="true" />
              <span>{ar ? "مسح الفلاتر" : "Reset"}</span>
            </button>
          )}
        </div>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>{ar ? "العميل" : "Client"}</th>
                <th>{ar ? "الرأي" : "Review"}</th>
                <th>{ar ? "التقييم" : "Rating"}</th>
                <th>{ar ? "الرابط" : "Link"}</th>
                <th>{ar ? "الحالة" : "Status"}</th>
                <th>{ar ? "إجراءات" : "Actions"}</th>
              </tr>
            </thead>
            <tbody>
              {paginatedReviews.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    style={{ textAlign: "center", padding: "28px 12px", color: "var(--admin-muted)" }}
                  >
                    {ar ? "لا توجد آراء مطابقة." : "No reviews found."}
                  </td>
                </tr>
              ) : (
                paginatedReviews.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{ar ? item.nameAr : item.nameEn}</strong>
                    </td>
                    <td style={{ maxWidth: 360 }}>
                      <div
                        style={{
                          fontSize: "0.86rem",
                          color: "var(--admin-muted)",
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                        }}
                      >
                        {ar ? item.quoteAr : item.quoteEn}
                      </div>
                    </td>
                    <td style={{ whiteSpace: "nowrap" }}>
                      <span className={styles.badge}>
                        <bdi dir="ltr">{item.rating} / 5</bdi>
                      </span>
                    </td>
                    <td>
                      {item.mostaqlId ? (
                        <a
                          href={
                            /^https?:\/\//i.test(item.mostaqlId)
                              ? item.mostaqlId
                              : `https://mostaql.com/u/mahmoud20212/reviews/${item.mostaqlId}`
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 5,
                            fontSize: "0.84rem",
                            color: "var(--admin-muted)",
                            whiteSpace: "nowrap",
                          }}
                        >
                          <span>{ar ? "عرض التقييم" : "View"}</span>
                          <ExternalLink size={13} strokeWidth={2} aria-hidden="true" />
                        </a>
                      ) : (
                        "—"
                      )}
                    </td>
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
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className={styles.paginationBar}>
          <div className={styles.paginationInfo}>
            <span>
              {ar
                ? `عرض ${rangeStart}–${rangeEnd} من ${filteredReviews.length}`
                : `Showing ${rangeStart}–${rangeEnd} of ${filteredReviews.length}`}
            </span>
            <select
              className={styles.filterSelect}
              style={{ height: 34, fontSize: "0.82rem" }}
              aria-label={ar ? "عدد العناصر في الصفحة" : "Items per page"}
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
            >
              {[10, 20, 50].map((size) => (
                <option key={size} value={size}>
                  {ar ? `${size} / صفحة` : `${size} / page`}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.paginationControls}>
            <button
              type="button"
              className={styles.pageBtn}
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              aria-label={ar ? "الصفحة السابقة" : "Previous page"}
            >
              {ar ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
              <span>{ar ? "السابق" : "Prev"}</span>
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
              <button
                key={pageNum}
                type="button"
                className={`${styles.pageBtn} ${pageNum === safePage ? styles.pageBtnActive : ""}`}
                onClick={() => setPage(pageNum)}
                aria-current={pageNum === safePage ? "page" : undefined}
              >
                {pageNum}
              </button>
            ))}

            <button
              type="button"
              className={styles.pageBtn}
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              aria-label={ar ? "الصفحة التالية" : "Next page"}
            >
              <span>{ar ? "التالي" : "Next"}</span>
              {ar ? <ChevronLeft size={15} /> : <ChevronRight size={15} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
