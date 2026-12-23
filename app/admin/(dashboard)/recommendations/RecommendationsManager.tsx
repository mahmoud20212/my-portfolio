"use client";

import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { ChangeEvent, DragEvent, FormEvent, useEffect, useMemo, useState } from "react";
import { useLanguage } from "@/app/Language";
import type { PublicRecommendation } from "@/lib/data";
import { useToast } from "../../AdminToast";
import styles from "../../admin.module.css";

type RecForm = {
  nameAr: string;
  nameEn: string;
  roleAr: string;
  roleEn: string;
  date: string;
  profile: string;
  photo: string;
  orgNameAr: string;
  orgNameEn: string;
  orgSrc: string;
  excerptAr: string;
  excerptEn: string;
  textAr: string;
  textEn: string;
  letterUrl: string;
  sortOrder: number;
  published: boolean;
};

const emptyRec: RecForm = {
  nameAr: "",
  nameEn: "",
  roleAr: "",
  roleEn: "",
  date: new Date().toISOString().slice(0, 10),
  profile: "",
  photo: "",
  orgNameAr: "",
  orgNameEn: "",
  orgSrc: "",
  excerptAr: "",
  excerptEn: "",
  textAr: "",
  textEn: "",
  letterUrl: "",
  sortOrder: 0,
  published: true,
};

function getFileName(src: string): string {
  const clean = src.split("?")[0] ?? src;
  const parts = clean.split("/");
  return parts[parts.length - 1] || src;
}

export default function RecommendationsManager({
  initialRecommendations,
}: {
  initialRecommendations: PublicRecommendation[];
}) {
  const { ar } = useLanguage();
  const { toast } = useToast();
  const [items, setItems] = useState<PublicRecommendation[]>(initialRecommendations);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<RecForm>(emptyRec);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingOrg, setUploadingOrg] = useState(false);
  const [photoDragActive, setPhotoDragActive] = useState(false);
  const [orgDragActive, setOrgDragActive] = useState(false);
  const [error, setError] = useState("");

  // Filters & pagination
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "PUBLISHED" | "HIDDEN">("ALL");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter === "PUBLISHED" && !item.published) return false;
      if (statusFilter === "HIDDEN" && item.published) return false;
      if (q) {
        const haystack = [
          item.nameAr,
          item.nameEn,
          item.roleAr,
          item.roleEn,
          item.orgNameAr ?? "",
          item.orgNameEn ?? "",
          item.excerptAr,
          item.excerptEn,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [items, searchQuery, statusFilter]);

  const hasActiveFilters = searchQuery.trim() !== "" || statusFilter !== "ALL";
  const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const paginatedItems = filteredItems.slice(startIdx, startIdx + pageSize);
  const rangeStart = filteredItems.length === 0 ? 0 : startIdx + 1;
  const rangeEnd = Math.min(startIdx + pageSize, filteredItems.length);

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
    setForm({ ...emptyRec, sortOrder: items.length });
    setError("");
    setShowForm(true);
  }

  function openEdit(item: PublicRecommendation) {
    setEditingId(item.id);
    setForm({
      nameAr: item.nameAr,
      nameEn: item.nameEn,
      roleAr: item.roleAr,
      roleEn: item.roleEn,
      date: item.date,
      profile: item.profile,
      photo: item.photo,
      orgNameAr: item.orgNameAr ?? "",
      orgNameEn: item.orgNameEn ?? "",
      orgSrc: item.orgSrc ?? "",
      excerptAr: item.excerptAr,
      excerptEn: item.excerptEn,
      textAr: item.textAr,
      textEn: item.textEn,
      letterUrl: item.letterUrl ?? "",
      sortOrder: item.sortOrder,
      published: item.published,
    });
    setError("");
    setShowForm(true);
  }

  async function uploadSingleImage(files: FileList | null): Promise<string | null> {
    if (!files || files.length === 0) return null;
    const formData = new FormData();
    formData.append("files", files[0]);
    const res = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? (ar ? "تعذر رفع الصورة" : "Failed to upload image"));
      return null;
    }
    return (data.files?.[0]?.src as string | undefined) ?? null;
  }

  async function processPhotoFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setError("");
    setUploadingPhoto(true);
    try {
      const src = await uploadSingleImage(files);
      if (src) setForm((prev) => ({ ...prev, photo: src }));
    } catch {
      setError(ar ? "تعذر رفع الصورة الشخصية" : "Failed to upload photo");
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function processOrgFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setError("");
    setUploadingOrg(true);
    try {
      const src = await uploadSingleImage(files);
      if (src) setForm((prev) => ({ ...prev, orgSrc: src }));
    } catch {
      setError(ar ? "تعذر رفع شعار الجهة" : "Failed to upload organization logo");
    } finally {
      setUploadingOrg(false);
    }
  }

  async function handlePhotoUpload(e: ChangeEvent<HTMLInputElement>) {
    await processPhotoFiles(e.target.files);
    e.target.value = "";
  }

  async function handleOrgUpload(e: ChangeEvent<HTMLInputElement>) {
    await processOrgFiles(e.target.files);
    e.target.value = "";
  }

  async function handlePhotoDrop(e: DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    setPhotoDragActive(false);
    await processPhotoFiles(e.dataTransfer.files);
  }

  async function handleOrgDrop(e: DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    setOrgDragActive(false);
    await processOrgFiles(e.dataTransfer.files);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (saving || uploadingPhoto || uploadingOrg) return;
    setSaving(true);
    setError("");

    const payload = {
      nameAr: form.nameAr.trim(),
      nameEn: form.nameEn.trim(),
      roleAr: form.roleAr.trim(),
      roleEn: form.roleEn.trim(),
      date: form.date.trim(),
      profile: form.profile.trim(),
      photo: form.photo.trim(),
      orgNameAr: form.orgNameAr.trim() || null,
      orgNameEn: form.orgNameEn.trim() || null,
      orgSrc: form.orgSrc.trim() || null,
      excerptAr: form.excerptAr.trim(),
      excerptEn: form.excerptEn.trim(),
      textAr: form.textAr.trim(),
      textEn: form.textEn.trim(),
      letterUrl: form.letterUrl.trim() || null,
      sortOrder: Number(form.sortOrder) || 0,
      published: form.published,
    };

    try {
      const url = editingId ? `/api/recommendations/${editingId}` : "/api/recommendations";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? (ar ? "تعذر حفظ التوصية" : "Failed to save recommendation"));
        return;
      }

      if (editingId) {
        setItems((prev) =>
          prev
            .map((r) => (r.id === editingId ? data.recommendation : r))
            .sort((a, b) => a.sortOrder - b.sortOrder)
        );
        toast(ar ? "تم تحديث التوصية بنجاح." : "Recommendation updated successfully.", "success");
      } else {
        setItems((prev) =>
          [...prev, data.recommendation].sort((a, b) => a.sortOrder - b.sortOrder)
        );
        toast(ar ? "تمت إضافة التوصية بنجاح." : "Recommendation added successfully.", "success");
      }
      setShowForm(false);
      setEditingId(null);
    } catch {
      setError(ar ? "تعذر الاتصال بالخادم" : "Could not connect to server");
    } finally {
      setSaving(false);
    }
  }

  async function togglePublished(item: PublicRecommendation) {
    try {
      const res = await fetch(`/api/recommendations/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ published: !item.published }),
      });
      const data = await res.json();
      if (res.ok) {
        setItems((prev) => prev.map((r) => (r.id === item.id ? data.recommendation : r)));
      }
    } catch {}
  }

  async function handleDelete(item: PublicRecommendation) {
    const label = ar ? item.nameAr : item.nameEn;
    if (
      !confirm(
        ar
          ? `هل أنت متأكد من حذف توصية "${label}"؟`
          : `Are you sure you want to delete "${label}"?`
      )
    )
      return;
    setError("");
    try {
      const res = await fetch(`/api/recommendations/${item.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json();
        toast(data.error ?? (ar ? "تعذر حذف التوصية" : "Failed to delete recommendation"), "error");
        return;
      }
      setItems((prev) => prev.filter((r) => r.id !== item.id));
      toast(ar ? "تم حذف التوصية." : "Recommendation deleted.", "success");
    } catch {
      toast(ar ? "تعذر الاتصال بالخادم" : "Could not connect to server", "error");
    }
  }

  return (
    <div>
      <div className={styles.pageHeader}>
        <div>
          <h1>{ar ? "إدارة التوصيات" : "Manage Recommendations"}</h1>
          <p>
            {ar
              ? `${items.length} توصية مسجّلة في قاعدة البيانات.`
              : `${items.length} recommendations stored in the database.`}
          </p>
        </div>
        <button type="button" onClick={openNew} className={styles.btnPrimary}>
          <Plus size={16} strokeWidth={2.2} aria-hidden="true" />
          <span>{ar ? "توصية جديدة" : "New Recommendation"}</span>
        </button>
      </div>

      {error && !showForm && <div className={styles.errorBox}>{error}</div>}

      {showForm && (
        <div
          className={styles.modalOverlay}
          role="dialog"
          aria-modal="true"
          aria-labelledby="recommendation-modal-title"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setShowForm(false);
              setEditingId(null);
            }
          }}
        >
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <h2 id="recommendation-modal-title">
                {editingId
                  ? ar
                    ? "تعديل توصية"
                    : "Edit Recommendation"
                  : ar
                  ? "إضافة توصية جديدة"
                  : "Add New Recommendation"}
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
              id="recommendation-form"
              onSubmit={handleSubmit}
              className={styles.modalBody}
            >
              {error && <div className={styles.errorBox}>{error}</div>}
              <div className={styles.formGrid}>
                <div className={styles.field}>
                  <label>{ar ? "الاسم بالعربية" : "Arabic Name"}</label>
                  <input
                    dir="rtl"
                    required
                    value={form.nameAr}
                    onChange={(e) => setForm({ ...form, nameAr: e.target.value })}
                  />
                </div>
                <div className={styles.field}>
                  <label>{ar ? "الاسم بالإنجليزية" : "English Name"}</label>
                  <input
                    dir="ltr"
                    required
                    value={form.nameEn}
                    onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
                  />
                </div>
                <div className={styles.field}>
                  <label>{ar ? "المسمى الوظيفي (عربي)" : "Role (Arabic)"}</label>
                  <input
                    dir="rtl"
                    required
                    value={form.roleAr}
                    onChange={(e) => setForm({ ...form, roleAr: e.target.value })}
                  />
                </div>
                <div className={styles.field}>
                  <label>{ar ? "المسمى الوظيفي (إنجليزي)" : "Role (English)"}</label>
                  <input
                    dir="ltr"
                    required
                    value={form.roleEn}
                    onChange={(e) => setForm({ ...form, roleEn: e.target.value })}
                  />
                </div>
                <div className={styles.field}>
                  <label>{ar ? "التاريخ" : "Date"}</label>
                  <input
                    dir="ltr"
                    type="date"
                    required
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                  />
                </div>
                <div className={styles.field}>
                  <label>{ar ? "معرف LinkedIn (اختياري)" : "LinkedIn Username (optional)"}</label>
                  <input
                    dir="ltr"
                    value={form.profile}
                    onChange={(e) => setForm({ ...form, profile: e.target.value })}
                  />
                </div>
                <div className={styles.field}>
                  <label>{ar ? "الجهة بالعربية (اختياري)" : "Organization (Arabic, optional)"}</label>
                  <input
                    dir="rtl"
                    value={form.orgNameAr}
                    onChange={(e) => setForm({ ...form, orgNameAr: e.target.value })}
                  />
                </div>
                <div className={styles.field}>
                  <label>{ar ? "الجهة بالإنجليزية (اختياري)" : "Organization (English, optional)"}</label>
                  <input
                    dir="ltr"
                    value={form.orgNameEn}
                    onChange={(e) => setForm({ ...form, orgNameEn: e.target.value })}
                  />
                </div>

                <div className={`${styles.field} ${styles.fullSpan}`}>
                  <label>{ar ? "المقتطف بالعربية" : "Excerpt (Arabic)"}</label>
                  <textarea
                    dir="rtl"
                    required
                    value={form.excerptAr}
                    onChange={(e) => setForm({ ...form, excerptAr: e.target.value })}
                  />
                </div>
                <div className={`${styles.field} ${styles.fullSpan}`}>
                  <label>{ar ? "المقتطف بالإنجليزية" : "Excerpt (English)"}</label>
                  <textarea
                    dir="ltr"
                    required
                    value={form.excerptEn}
                    onChange={(e) => setForm({ ...form, excerptEn: e.target.value })}
                  />
                </div>
                <div className={`${styles.field} ${styles.fullSpan}`}>
                  <label>{ar ? "النص الكامل بالعربية" : "Full Text (Arabic)"}</label>
                  <textarea
                    dir="rtl"
                    required
                    value={form.textAr}
                    onChange={(e) => setForm({ ...form, textAr: e.target.value })}
                  />
                </div>
                <div className={`${styles.field} ${styles.fullSpan}`}>
                  <label>{ar ? "النص الكامل بالإنجليزية" : "Full Text (English)"}</label>
                  <textarea
                    dir="ltr"
                    required
                    value={form.textEn}
                    onChange={(e) => setForm({ ...form, textEn: e.target.value })}
                  />
                </div>

                <div className={styles.field}>
                  <label>{ar ? "رابط خطاب PDF (اختياري)" : "PDF Letter URL (optional)"}</label>
                  <input
                    dir="ltr"
                    value={form.letterUrl}
                    onChange={(e) => setForm({ ...form, letterUrl: e.target.value })}
                    placeholder="/recommendations/letter.pdf"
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

                <div className={`${styles.field} ${styles.fullSpan}`}>
                  <div className={styles.checkboxRow}>
                    <label>
                      <input
                        type="checkbox"
                        checked={form.published}
                        onChange={(e) => setForm({ ...form, published: e.target.checked })}
                      />
                      <span>{ar ? "منشورة في الموقع" : "Published on site"}</span>
                    </label>
                  </div>
                </div>

                <div className={`${styles.field} ${styles.fullSpan}`}>
                  <div className={styles.sectionHeadRow}>
                    <label>{ar ? "الصورة الشخصية (اختياري)" : "Personal Photo (optional)"}</label>
                  </div>
                  {!form.photo ? (
                    <label
                      className={`${styles.dropzone} ${photoDragActive ? styles.dropzoneActive : ""}`}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setPhotoDragActive(true);
                      }}
                      onDragLeave={() => setPhotoDragActive(false)}
                      onDrop={handlePhotoDrop}
                    >
                      <span className={styles.dropzoneIcon}>
                        <Upload size={20} strokeWidth={1.9} aria-hidden="true" />
                      </span>
                      <span className={styles.dropzoneTitle}>
                        {uploadingPhoto
                          ? ar ? "جاري رفع الصورة..." : "Uploading photo..."
                          : ar ? "اسحب الصورة الشخصية وأفلتها هنا، أو اضغط للاختيار" : "Drag & drop photo here, or click to browse"}
                      </span>
                      <span className={styles.dropzoneHint}>
                        {ar ? "PNG, JPG, WebP, GIF, AVIF (حتى 10MB)" : "PNG, JPG, WebP, GIF, AVIF (up to 10MB)"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        hidden
                        disabled={uploadingPhoto}
                        onChange={handlePhotoUpload}
                      />
                    </label>
                  ) : (
                    <div className={styles.imageRow}>
                      <img src={form.photo} alt="" className={styles.imageThumb} />
                      <div className={styles.imageMeta}>
                        <span className={styles.imageName}>
                          <bdi dir="ltr">{getFileName(form.photo)}</bdi>
                        </span>
                        <span className={styles.imagePath}>
                          <bdi dir="ltr">{form.photo}</bdi>
                        </span>
                      </div>
                      <div className={styles.imageRowActions}>
                        <label className={styles.btnSecondary} style={{ cursor: "pointer" }}>
                          <Upload size={14} strokeWidth={2} aria-hidden="true" />
                          <span>
                            {uploadingPhoto
                              ? ar ? "جاري الرفع..." : "Uploading..."
                              : ar ? "استبدال" : "Replace"}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            hidden
                            disabled={uploadingPhoto}
                            onChange={handlePhotoUpload}
                          />
                        </label>
                        <button
                          type="button"
                          className={styles.btnDanger}
                          onClick={() => setForm((prev) => ({ ...prev, photo: "" }))}
                        >
                          <Trash2 size={14} strokeWidth={2} aria-hidden="true" />
                          <span>{ar ? "إزالة" : "Remove"}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className={`${styles.field} ${styles.fullSpan}`}>
                  <div className={styles.sectionHeadRow}>
                    <label>{ar ? "شعار الجهة (اختياري)" : "Organization Logo (optional)"}</label>
                  </div>
                  {!form.orgSrc ? (
                    <label
                      className={`${styles.dropzone} ${orgDragActive ? styles.dropzoneActive : ""}`}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setOrgDragActive(true);
                      }}
                      onDragLeave={() => setOrgDragActive(false)}
                      onDrop={handleOrgDrop}
                    >
                      <span className={styles.dropzoneIcon}>
                        <Upload size={20} strokeWidth={1.9} aria-hidden="true" />
                      </span>
                      <span className={styles.dropzoneTitle}>
                        {uploadingOrg
                          ? ar ? "جاري رفع الشعار..." : "Uploading logo..."
                          : ar ? "اسحب شعار الجهة وأفلته هنا، أو اضغط للاختيار" : "Drag & drop organization logo here, or click to browse"}
                      </span>
                      <span className={styles.dropzoneHint}>
                        {ar ? "PNG, JPG, WebP, GIF, AVIF (حتى 10MB)" : "PNG, JPG, WebP, GIF, AVIF (up to 10MB)"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        hidden
                        disabled={uploadingOrg}
                        onChange={handleOrgUpload}
                      />
                    </label>
                  ) : (
                    <div className={styles.imageRow}>
                      <img src={form.orgSrc} alt="" className={styles.imageThumb} />
                      <div className={styles.imageMeta}>
                        <span className={styles.imageName}>
                          <bdi dir="ltr">{getFileName(form.orgSrc)}</bdi>
                        </span>
                        <span className={styles.imagePath}>
                          <bdi dir="ltr">{form.orgSrc}</bdi>
                        </span>
                      </div>
                      <div className={styles.imageRowActions}>
                        <label className={styles.btnSecondary} style={{ cursor: "pointer" }}>
                          <Upload size={14} strokeWidth={2} aria-hidden="true" />
                          <span>
                            {uploadingOrg
                              ? ar ? "جاري الرفع..." : "Uploading..."
                              : ar ? "استبدال" : "Replace"}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            hidden
                            disabled={uploadingOrg}
                            onChange={handleOrgUpload}
                          />
                        </label>
                        <button
                          type="button"
                          className={styles.btnDanger}
                          onClick={() => setForm((prev) => ({ ...prev, orgSrc: "" }))}
                        >
                          <Trash2 size={14} strokeWidth={2} aria-hidden="true" />
                          <span>{ar ? "إزالة" : "Remove"}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </form>

            <div className={styles.modalFooter}>
              <button
                type="submit"
                form="recommendation-form"
                disabled={saving || uploadingPhoto || uploadingOrg}
                aria-busy={saving}
                className={styles.btnPrimary}
              >
                {saving && <Loader2 size={16} strokeWidth={2.2} className={styles.spin} aria-hidden="true" />}
                <span>
                  {saving
                    ? ar ? "جاري الحفظ..." : "Saving..."
                    : editingId
                    ? ar ? "حفظ التعديلات" : "Save Changes"
                    : ar ? "إضافة التوصية" : "Add Recommendation"}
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
                ar ? "ابحث بالاسم أو المسمى أو الجهة..." : "Search by name, role, or org..."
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
            <option value="PUBLISHED">{ar ? "منشورة" : "Published"}</option>
            <option value="HIDDEN">{ar ? "مخفية" : "Hidden"}</option>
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
                <th>{ar ? "الصورة" : "Photo"}</th>
                <th>{ar ? "الاسم" : "Name"}</th>
                <th>{ar ? "المسمى" : "Role"}</th>
                <th>{ar ? "الجهة" : "Organization"}</th>
                <th>{ar ? "التاريخ" : "Date"}</th>
                <th>{ar ? "الحالة" : "Status"}</th>
                <th>{ar ? "إجراءات" : "Actions"}</th>
              </tr>
            </thead>
            <tbody>
              {paginatedItems.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    style={{ textAlign: "center", padding: "28px 12px", color: "var(--admin-muted)" }}
                  >
                    {ar
                      ? "لا توجد توصيات مطابقة للفلاتر الحالية."
                      : "No recommendations match the current filters."}
                  </td>
                </tr>
              ) : (
                paginatedItems.map((item) => (
                  <tr key={item.id}>
                    <td>
                      {item.photo ? (
                        <img
                          src={item.photo}
                          alt=""
                          style={{
                            width: 40,
                            height: 40,
                            borderRadius: "50%",
                            objectFit: "cover",
                            border: "1px solid var(--admin-border)",
                          }}
                        />
                      ) : (
                        <div
                          style={{
                            width: 40,
                            height: 40,
                            borderRadius: "50%",
                            display: "grid",
                            placeItems: "center",
                            fontSize: "0.85rem",
                            fontWeight: 700,
                            background: "var(--admin-badge-bg)",
                            color: "var(--admin-badge-fg)",
                          }}
                        >
                          {(ar ? item.nameAr : item.nameEn).slice(0, 1)}
                        </div>
                      )}
                    </td>
                    <td>
                      <strong>{ar ? item.nameAr : item.nameEn}</strong>
                    </td>
                    <td>{ar ? item.roleAr : item.roleEn}</td>
                    <td>{(ar ? item.orgNameAr : item.orgNameEn) || "—"}</td>
                    <td style={{ textAlign: "start" }}>
                      <bdi dir="ltr">{item.date}</bdi>
                    </td>
                    <td>
                      <div className={styles.statusCell}>
                        <button
                          type="button"
                          onClick={() => togglePublished(item)}
                          className={`${styles.badge} ${item.published ? styles.badgeGreen : styles.badgeAmber}`}
                          style={{ cursor: "pointer" }}
                        >
                          {item.published ? (ar ? "منشورة" : "Published") : ar ? "مخفية" : "Hidden"}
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
                ? `عرض ${rangeStart}–${rangeEnd} من ${filteredItems.length}`
                : `Showing ${rangeStart}–${rangeEnd} of ${filteredItems.length}`}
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
