"use client";

import { ChevronLeft, ChevronRight, ExternalLink, ImagePlus, Loader2, Pencil, Plus, RotateCcw, Search, Trash2, Upload, X } from "lucide-react";
import { ChangeEvent, DragEvent, FormEvent, useEffect, useMemo, useState } from "react";
import { useLanguage } from "@/app/Language";
import { categoryAr } from "@/app/work-labels";
import type { ProjectImage, PublicProject } from "@/lib/data";
import { useToast } from "../../AdminToast";
import styles from "../../admin.module.css";

const CATEGORIES = [
  "AI & Automation",
  "Full-Stack",
  "Frontend",
  "Backend & APIs",
  "Desktop Applications",
] as const;

type FormState = {
  slug: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  category: string;
  technologies: string;
  completedOn: string;
  link: string;
  coverSrc: string;
  images: ProjectImage[];
  sortOrder: number;
  featured: boolean;
  published: boolean;
};

const emptyForm: FormState = {
  slug: "",
  nameEn: "",
  nameAr: "",
  descriptionEn: "",
  descriptionAr: "",
  category: "AI & Automation",
  technologies: "",
  completedOn: "",
  link: "",
  coverSrc: "",
  images: [],
  sortOrder: 0,
  featured: false,
  published: true,
};

export default function ProjectsManager({ initialProjects }: { initialProjects: PublicProject[] }) {
  const { ar } = useLanguage();
  const { toast } = useToast();
  const [projects, setProjects] = useState<PublicProject[]>(initialProjects);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [coverDragActive, setCoverDragActive] = useState(false);
  const [galleryDragActive, setGalleryDragActive] = useState(false);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "PUBLISHED" | "DRAFT" | "FEATURED">("ALL");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      if (categoryFilter !== "ALL" && p.category !== categoryFilter) return false;
      if (statusFilter === "PUBLISHED" && !p.published) return false;
      if (statusFilter === "DRAFT" && p.published) return false;
      if (statusFilter === "FEATURED" && !p.featured) return false;
      if (q) {
        const haystack = [
          p.nameAr,
          p.nameEn,
          p.slug,
          p.category,
          ...p.technologies,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [projects, searchQuery, categoryFilter, statusFilter]);

  const hasActiveFilters =
    searchQuery.trim() !== "" || categoryFilter !== "ALL" || statusFilter !== "ALL";

  const totalPages = Math.max(1, Math.ceil(filteredProjects.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const paginatedProjects = filteredProjects.slice(startIdx, startIdx + pageSize);
  const rangeStart = filteredProjects.length === 0 ? 0 : startIdx + 1;
  const rangeEnd = Math.min(startIdx + pageSize, filteredProjects.length);

  function resetFilters() {
    setSearchQuery("");
    setCategoryFilter("ALL");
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
    setForm({ ...emptyForm, sortOrder: projects.length });
    setError("");
    setShowForm(true);
  }

  function openEdit(project: PublicProject) {
    setEditingId(project.id);
    setForm({
      slug: project.slug,
      nameEn: project.nameEn,
      nameAr: project.nameAr,
      descriptionEn: project.descriptionEn,
      descriptionAr: project.descriptionAr,
      category: project.category,
      technologies: project.technologies.join(", "),
      completedOn: project.completedOn ?? "",
      link: project.link,
      coverSrc: project.coverSrc,
      images: project.images ?? [],
      sortOrder: project.sortOrder,
      featured: project.featured,
      published: project.published,
    });
    setError("");
    setShowForm(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (saving || uploadingCover || uploadingImages) return;
    if (!form.coverSrc.trim()) {
      setError(ar ? "يرجى رفع صورة الغلاف للمشروع" : "Please upload a cover image for the project");
      return;
    }
    setSaving(true);
    setError("");

    const payload = {
      slug: form.slug.trim(),
      nameEn: form.nameEn.trim(),
      nameAr: form.nameAr.trim(),
      descriptionEn: form.descriptionEn.trim(),
      descriptionAr: form.descriptionAr.trim(),
      category: form.category,
      technologies: form.technologies
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      completedOn: form.completedOn.trim() || null,
      link: form.link.trim(),
      coverSrc: form.coverSrc.trim(),
      images: form.images,
      sortOrder: Number(form.sortOrder) || 0,
      featured: form.featured,
      published: form.published,
    };

    try {
      const url = editingId ? `/api/projects/${editingId}` : "/api/projects";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? (ar ? "تعذر حفظ المشروع" : "Failed to save project"));
        return;
      }

      if (editingId) {
        setProjects((prev) =>
          prev
            .map((p) => (p.id === editingId ? data.project : p))
            .sort((a, b) => a.sortOrder - b.sortOrder)
        );
        toast(ar ? "تم تحديث المشروع بنجاح." : "Project updated successfully.", "success");
      } else {
        setProjects((prev) =>
          [...prev, data.project].sort((a, b) => a.sortOrder - b.sortOrder)
        );
        toast(ar ? "تم إضافة المشروع بنجاح." : "Project created successfully.", "success");
      }
      setShowForm(false);
      setEditingId(null);
    } catch {
      setError(ar ? "حدث خطأ أثناء الاتصال بالخادم" : "Could not connect to server");
    } finally {
      setSaving(false);
    }
  }

  async function uploadFiles(files: FileList | null): Promise<ProjectImage[] | null> {
    if (!files || files.length === 0) return null;
    const formData = new FormData();
    Array.from(files).forEach((file) => formData.append("files", file));
    const res = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? (ar ? "تعذر رفع الصور" : "Failed to upload images"));
      return null;
    }
    return data.files as ProjectImage[];
  }

  async function processCoverFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setError("");
    setUploadingCover(true);
    try {
      const uploaded = await uploadFiles(files);
      if (uploaded && uploaded[0]) {
        setForm((prev) => ({ ...prev, coverSrc: uploaded[0].src }));
      }
    } catch {
      setError(ar ? "تعذر رفع صورة الغلاف" : "Failed to upload cover image");
    } finally {
      setUploadingCover(false);
    }
  }

  async function processGalleryFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setError("");
    setUploadingImages(true);
    try {
      const uploaded = await uploadFiles(files);
      if (uploaded && uploaded.length > 0) {
        setForm((prev) => ({ ...prev, images: [...prev.images, ...uploaded] }));
      }
    } catch {
      setError(ar ? "تعذر رفع صور المشروع" : "Failed to upload project images");
    } finally {
      setUploadingImages(false);
    }
  }

  async function handleCoverUpload(e: ChangeEvent<HTMLInputElement>) {
    await processCoverFiles(e.target.files);
    e.target.value = "";
  }

  async function handleGalleryUpload(e: ChangeEvent<HTMLInputElement>) {
    await processGalleryFiles(e.target.files);
    e.target.value = "";
  }

  async function handleCoverDrop(e: DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    setCoverDragActive(false);
    await processCoverFiles(e.dataTransfer.files);
  }

  async function handleGalleryDrop(e: DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    setGalleryDragActive(false);
    await processGalleryFiles(e.dataTransfer.files);
  }

  function getFileName(src: string): string {
    const clean = src.split("?")[0] ?? src;
    const parts = clean.split("/");
    return parts[parts.length - 1] || src;
  }

  function removeGalleryImage(index: number) {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, idx) => idx !== index),
    }));
  }

  async function handleDelete(project: PublicProject) {
    const label = ar ? project.nameAr : project.nameEn;
    if (!confirm(ar ? `هل أنت متأكد من حذف "${label}"؟` : `Are you sure you want to delete "${label}"?`)) return;
    setError("");
    try {
      const res = await fetch(`/api/projects/${project.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json();
        toast(data.error ?? (ar ? "تعذر حذف المشروع" : "Failed to delete project"), "error");
        return;
      }
      setProjects((prev) => prev.filter((p) => p.id !== project.id));
      toast(ar ? "تم حذف المشروع." : "Project deleted.", "success");
    } catch {
      toast(ar ? "تعذر الاتصال بالخادم" : "Could not connect to server", "error");
    }
  }

  async function togglePublished(project: PublicProject) {
    try {
      const res = await fetch(`/api/projects/${project.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ published: !project.published }),
      });
      const data = await res.json();
      if (res.ok) {
        setProjects((prev) => prev.map((p) => (p.id === project.id ? data.project : p)));
      }
    } catch {}
  }

  return (
    <div>
      <div className={styles.pageHeader}>
        <div>
          <h1>{ar ? "إدارة المشاريع" : "Manage Projects"}</h1>
          <p>
            {ar
              ? `${projects.length} مشروع مسجّل في قاعدة البيانات.`
              : `${projects.length} projects stored in the database.`}
          </p>
        </div>
        <button type="button" onClick={openNew} className={styles.btnPrimary}>
          <Plus size={16} strokeWidth={2.2} aria-hidden="true" />
          <span>{ar ? "مشروع جديد" : "New Project"}</span>
        </button>
      </div>

      {error && !showForm && <div className={styles.errorBox}>{error}</div>}

      {showForm && (
        <div
          className={styles.modalOverlay}
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setShowForm(false);
              setEditingId(null);
            }
          }}
        >
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <h2 id="project-modal-title">
                {editingId
                  ? ar ? "تعديل مشروع" : "Edit Project"
                  : ar ? "إضافة مشروع جديد" : "Add New Project"}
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
              id="project-form"
              onSubmit={handleSubmit}
              className={styles.modalBody}
            >
              {error && <div className={styles.errorBox}>{error}</div>}
              <div className={styles.formGrid}>
                <div className={styles.field}>
                  <label>{ar ? "الرابط الفريد (Slug)" : "Slug"}</label>
                  <input
                    dir="ltr"
                    required
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    placeholder="my-project"
                  />
                </div>

                <div className={styles.field}>
                  <label>{ar ? "التصنيف" : "Category"}</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {ar ? categoryAr[c] ?? c : c}
                      </option>
                    ))}
                  </select>
                </div>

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

                <div className={`${styles.field} ${styles.fullSpan}`}>
                  <label>{ar ? "الوصف بالعربية" : "Arabic Description"}</label>
                  <textarea
                    dir="rtl"
                    required
                    value={form.descriptionAr}
                    onChange={(e) => setForm({ ...form, descriptionAr: e.target.value })}
                  />
                </div>

                <div className={`${styles.field} ${styles.fullSpan}`}>
                  <label>{ar ? "الوصف بالإنجليزية" : "English Description"}</label>
                  <textarea
                    dir="ltr"
                    required
                    value={form.descriptionEn}
                    onChange={(e) => setForm({ ...form, descriptionEn: e.target.value })}
                  />
                </div>

                <div className={`${styles.field} ${styles.fullSpan}`}>
                  <div className={styles.sectionHeadRow}>
                    <label>{ar ? "صورة الغلاف (Cover Image)" : "Cover Image"}</label>
                  </div>
                  {!form.coverSrc ? (
                    <label
                      className={`${styles.dropzone} ${coverDragActive ? styles.dropzoneActive : ""}`}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setCoverDragActive(true);
                      }}
                      onDragLeave={() => setCoverDragActive(false)}
                      onDrop={handleCoverDrop}
                    >
                      <span className={styles.dropzoneIcon}>
                        <Upload size={20} strokeWidth={1.9} aria-hidden="true" />
                      </span>
                      <span className={styles.dropzoneTitle}>
                        {uploadingCover
                          ? ar ? "جاري رفع صورة الغلاف..." : "Uploading cover image..."
                          : ar ? "اسحب صورة الغلاف وأفلتها هنا، أو اضغط للاختيار" : "Drag & drop cover image here, or click to browse"}
                      </span>
                      <span className={styles.dropzoneHint}>
                        {ar ? "PNG, JPG, WebP, GIF, AVIF (حتى 10MB)" : "PNG, JPG, WebP, GIF, AVIF (up to 10MB)"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        hidden
                        disabled={uploadingCover}
                        onChange={handleCoverUpload}
                      />
                    </label>
                  ) : (
                    <div className={styles.imageRow}>
                      <img src={form.coverSrc} alt="" className={styles.imageThumb} />
                      <div className={styles.imageMeta}>
                        <span className={styles.imageName}>
                          <bdi dir="ltr">{getFileName(form.coverSrc)}</bdi>
                        </span>
                        <span className={styles.imagePath}>
                          <bdi dir="ltr">{form.coverSrc}</bdi>
                        </span>
                      </div>
                      <div className={styles.imageRowActions}>
                        <label className={styles.btnSecondary} style={{ cursor: "pointer" }}>
                          <Upload size={14} strokeWidth={2} aria-hidden="true" />
                          <span>
                            {uploadingCover
                              ? ar ? "جاري الرفع..." : "Uploading..."
                              : ar ? "استبدال" : "Replace"}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            hidden
                            disabled={uploadingCover}
                            onChange={handleCoverUpload}
                          />
                        </label>
                      </div>
                    </div>
                  )}
                </div>

                <div className={styles.field}>
                  <label>{ar ? "رابط المشروع أو فيديو YouTube (اختياري)" : "Project or YouTube URL (optional)"}</label>
                  <input
                    dir="ltr"
                    value={form.link}
                    onChange={(e) => setForm({ ...form, link: e.target.value })}
                    placeholder="https://..."
                  />
                </div>

                <div className={styles.field}>
                  <label>{ar ? "التقنيات (مفصولة بفاصلة)" : "Technologies (comma-separated)"}</label>
                  <input
                    dir="ltr"
                    value={form.technologies}
                    onChange={(e) => setForm({ ...form, technologies: e.target.value })}
                    placeholder="Next.js, Prisma, n8n"
                  />
                </div>

                <div className={styles.field}>
                  <label>{ar ? "تاريخ الإنجاز (اختياري)" : "Completed On (optional)"}</label>
                  <input
                    dir="ltr"
                    type="date"
                    value={form.completedOn}
                    onChange={(e) => setForm({ ...form, completedOn: e.target.value })}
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
                      <span>{ar ? "منشور في الموقع" : "Published on site"}</span>
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        checked={form.featured}
                        onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                      />
                      <span>{ar ? "مميز في الصفحة الرئيسية" : "Featured on homepage"}</span>
                    </label>
                  </div>
                </div>

                <div className={`${styles.field} ${styles.fullSpan}`}>
                  <div className={styles.sectionHeadRow}>
                    <label>
                      {ar
                        ? `صور المشروع (${form.images.length})`
                        : `Project Images (${form.images.length})`}
                    </label>
                    {form.images.length > 0 && (
                      <label className={styles.compactUploadBtn}>
                        <ImagePlus size={14} strokeWidth={2} aria-hidden="true" />
                        <span>
                          {uploadingImages
                            ? ar ? "جاري الرفع..." : "Uploading..."
                            : ar ? "إضافة صور" : "Add images"}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          hidden
                          disabled={uploadingImages}
                          onChange={handleGalleryUpload}
                        />
                      </label>
                    )}
                  </div>
                  {form.images.length === 0 ? (
                    <label
                      className={`${styles.dropzone} ${galleryDragActive ? styles.dropzoneActive : ""}`}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setGalleryDragActive(true);
                      }}
                      onDragLeave={() => setGalleryDragActive(false)}
                      onDrop={handleGalleryDrop}
                    >
                      <span className={styles.dropzoneIcon}>
                        <ImagePlus size={20} strokeWidth={1.9} aria-hidden="true" />
                      </span>
                      <span className={styles.dropzoneTitle}>
                        {uploadingImages
                          ? ar ? "جاري رفع الصور..." : "Uploading images..."
                          : ar ? "اسحب صور المشروع وأفلتها هنا، أو اضغط لاختيار عدة صور" : "Drag & drop project images here, or click to select multiple"}
                      </span>
                      <span className={styles.dropzoneHint}>
                        {ar ? "يمكنك رفع أي عدد من الصور على دفعة أو أكثر" : "Upload as many images as you need in one or more batches"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        hidden
                        disabled={uploadingImages}
                        onChange={handleGalleryUpload}
                      />
                    </label>
                  ) : (
                    <div className={styles.imageList}>
                      {form.images.map((img, idx) => (
                        <div key={`${img.src}-${idx}`} className={styles.imageRow}>
                          <span className={styles.imageIndex}>{idx + 1}</span>
                          <img src={img.src} alt="" className={styles.imageThumb} />
                          <div className={styles.imageMeta}>
                            <span className={styles.imageName}>
                              <bdi dir="ltr">{getFileName(img.src)}</bdi>
                            </span>
                            <span className={styles.imagePath}>
                              <bdi dir="ltr">{img.src}</bdi>
                            </span>
                          </div>
                          <div className={styles.imageRowActions}>
                            <button
                              type="button"
                              className={styles.btnDanger}
                              onClick={() => removeGalleryImage(idx)}
                              aria-label={ar ? "إزالة الصورة" : "Remove image"}
                            >
                              <Trash2 size={14} strokeWidth={2} aria-hidden="true" />
                              <span>{ar ? "إزالة" : "Remove"}</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </form>

            <div className={styles.modalFooter}>
              <button
                type="submit"
                form="project-form"
                disabled={saving || uploadingCover || uploadingImages}
                aria-busy={saving}
                className={styles.btnPrimary}
              >
                {saving && <Loader2 size={16} strokeWidth={2.2} className={styles.spin} aria-hidden="true" />}
                <span>
                  {saving
                    ? ar ? "جاري الحفظ..." : "Saving..."
                    : editingId
                    ? ar ? "حفظ التعديلات" : "Save Changes"
                    : ar ? "إضافة المشروع" : "Add Project"}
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
                ar ? "ابحث بالاسم أو الرابط أو التقنية..." : "Search by name, slug, or tech..."
              }
            />
          </div>

          <select
            className={styles.filterSelect}
            aria-label={ar ? "تصفية حسب التصنيف" : "Filter by category"}
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="ALL">{ar ? "كل التصنيفات" : "All Categories"}</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {ar ? categoryAr[c] ?? c : c}
              </option>
            ))}
          </select>

          <select
            className={styles.filterSelect}
            aria-label={ar ? "تصفية حسب الحالة" : "Filter by status"}
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as "ALL" | "PUBLISHED" | "DRAFT" | "FEATURED");
              setPage(1);
            }}
          >
            <option value="ALL">{ar ? "كل الحالات" : "All Statuses"}</option>
            <option value="PUBLISHED">{ar ? "منشور" : "Published"}</option>
            <option value="DRAFT">{ar ? "مسودة" : "Draft"}</option>
            <option value="FEATURED">{ar ? "مميز" : "Featured"}</option>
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
                <th>{ar ? "الغلاف" : "Cover"}</th>
                <th>{ar ? "المشروع" : "Project"}</th>
                <th>{ar ? "الرابط الفريد" : "Slug"}</th>
                <th>{ar ? "التصنيف" : "Category"}</th>
                <th>{ar ? "الترتيب" : "Order"}</th>
                <th>{ar ? "الحالة" : "Status"}</th>
                <th>{ar ? "إجراءات" : "Actions"}</th>
              </tr>
            </thead>
            <tbody>
              {paginatedProjects.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", padding: "28px 12px", color: "var(--admin-muted)" }}>
                    {ar ? "لا توجد مشاريع مطابقة للفلاتر الحالية." : "No projects match the current filters."}
                  </td>
                </tr>
              ) : (
                paginatedProjects.map((p) => (
                <tr key={p.id}>
                  <td>
                    <img src={p.coverSrc} alt="" className={styles.thumb} />
                  </td>
                  <td>
                    <a
                      href={`/work/${p.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        color: "var(--admin-text)",
                      }}
                      title={ar ? "عرض صفحة المشروع" : "View project page"}
                    >
                      <strong>{ar ? p.nameAr : p.nameEn}</strong>
                      <ExternalLink
                        size={13}
                        strokeWidth={2}
                        style={{ color: "var(--admin-muted)", flexShrink: 0 }}
                        aria-hidden="true"
                      />
                    </a>
                  </td>
                  <td style={{ fontSize: "0.84rem", color: "var(--admin-muted)", textAlign: "start" }}>
                    <a
                      href={`/work/${p.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: "inherit" }}
                    >
                      <span dir="ltr">{p.slug}</span>
                    </a>
                  </td>
                  <td>
                    <span className={styles.badge} style={{ whiteSpace: "nowrap" }}>
                      {ar ? categoryAr[p.category] ?? p.category : p.category}
                    </span>
                  </td>
                  <td>{p.sortOrder}</td>
                  <td>
                    <div className={styles.statusCell}>
                      <button
                        type="button"
                        onClick={() => togglePublished(p)}
                        className={`${styles.badge} ${p.published ? styles.badgeGreen : styles.badgeAmber}`}
                        style={{ cursor: "pointer" }}
                      >
                        {p.published ? (ar ? "منشور" : "Published") : ar ? "مسودة" : "Draft"}
                      </button>
                      {p.featured && (
                        <span className={`${styles.badge} ${styles.badgeBlue}`}>
                          {ar ? "مميز" : "Featured"}
                        </span>
                      )}
                    </div>
                  </td>
                  <td>
                    <div className={styles.actionsCell}>
                      <button type="button" onClick={() => openEdit(p)} className={styles.btnSecondary}>
                        <Pencil size={14} strokeWidth={2} aria-hidden="true" />
                        <span>{ar ? "تعديل" : "Edit"}</span>
                      </button>
                      <button type="button" onClick={() => handleDelete(p)} className={styles.btnDanger}>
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
                ? `عرض ${rangeStart}–${rangeEnd} من ${filteredProjects.length}`
                : `Showing ${rangeStart}–${rangeEnd} of ${filteredProjects.length}`}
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
