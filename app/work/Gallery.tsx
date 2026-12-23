"use client";

import { Loader2 } from "lucide-react";
import { useLanguage } from "../Language";
import { categoryAr } from "../work-labels";
import { useState } from "react";
import ProjectCard from "../ProjectCard";

type GalleryCard = {
  id: string;
  name: string;
  nameAr?: string;
  src: string;
  category: string;
};

type ApiProject = {
  slug: string;
  nameEn: string;
  nameAr: string;
  category: string;
  coverSrc: string;
};

function toGalleryCard(p: ApiProject): GalleryCard {
  return {
    id: p.slug,
    name: p.nameEn,
    nameAr: p.nameAr,
    category: p.category,
    src: p.slug === "industrial-city" ? "/work/industrial-city/cover2.webp" : p.coverSrc,
  };
}

function buildGalleryRows(items: GalleryCard[], hasLeadRow: boolean): GalleryCard[][] {
  const rows: GalleryCard[][] = [];
  for (let i = hasLeadRow ? 3 : 0; i < items.length; ) {
    const remaining = items.length - i;
    const isTwoColumnRow = remaining === 4 || rows.length % 2 === 0;
    const size = remaining <= 3 ? remaining : isTwoColumnRow ? 2 : 3;
    rows.push(items.slice(i, i + size));
    i += size;
  }
  return rows;
}

export default function Gallery({
  items: initialItems,
  categories,
  initialTotal,
  pageSize = 8,
}: {
  items: GalleryCard[];
  categories: string[];
  initialTotal: number;
  pageSize?: number;
}) {
  const { ar } = useLanguage();
  const [active, setActive] = useState("All");
  const [items, setItems] = useState<GalleryCard[]>(initialItems);
  const [total, setTotal] = useState(initialTotal);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const remaining = Math.max(0, total - items.length);
  const featured = active === "All";
  const rows = buildGalleryRows(items, featured);
  const renderCard = (project: GalleryCard) => <ProjectCard key={project.id} project={project} />;

  async function fetchBatch(category: string, offset: number, append: boolean) {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({
        limit: String(pageSize),
        offset: String(offset),
      });
      if (category !== "All") {
        params.set("category", category);
      }
      const res = await fetch(`/api/projects?${params.toString()}`);
      if (!res.ok) {
        setError(ar ? "تعذر تحميل المشاريع. حاول مرة أخرى." : "Failed to load projects. Please try again.");
        return;
      }
      const data = (await res.json()) as { projects: ApiProject[]; total: number };
      const mapped = data.projects.map(toGalleryCard);
      setItems((prev) => (append ? [...prev, ...mapped] : mapped));
      setTotal(data.total);
    } catch {
      setError(ar ? "تعذر الاتصال بالخادم." : "Could not connect to server.");
    } finally {
      setLoading(false);
    }
  }

  async function handleFilter(category: string) {
    if (category === active) return;
    setActive(category);
    await fetchBatch(category, 0, false);
  }

  async function handleLoadMore() {
    if (loading || remaining <= 0) return;
    await fetchBatch(active, items.length, true);
  }

  return (
    <>
      <div className="archive-tools">
        <div role="group" aria-label={ar ? "تصفية المشاريع" : "Filter projects"}>
          {categories.map((category) => (
            <button
              key={category}
              disabled={loading}
              aria-pressed={active === category}
              onClick={() => handleFilter(category)}
            >
              {ar ? categoryAr[category] : category}
            </button>
          ))}
        </div>
        <span role="status">
          {ar
            ? "عدد المشاريع " + total
            : total + (total === 1 ? " project" : " projects")}
        </span>
      </div>

      <div key={active} className="work-grid archive-grid" style={{ opacity: loading && items.length > 0 ? 0.65 : 1, transition: "opacity .2s" }}>
        {featured && <div className="archive-lead">{items.slice(0, 3).map(renderCard)}</div>}
        {rows.map((row) => (
          <div className="archive-row" key={row[0].id}>
            {row.map(renderCard)}
          </div>
        ))}
      </div>

      {error && (
        <p role="alert" style={{ textAlign: "center", marginTop: 24, color: "#e11d48" }}>
          {error}
        </p>
      )}

      {remaining > 0 && (
        <div className="archive-load-more">
          <button
            type="button"
            disabled={loading}
            aria-busy={loading}
            onClick={handleLoadMore}
            style={{ display: "inline-flex", alignItems: "center", gap: 8 }}
          >
            {loading && <Loader2 size={16} strokeWidth={2.2} className="spin-icon" aria-hidden="true" />}
            <span>
              {loading
                ? ar ? "جاري التحميل..." : "Loading..."
                : ar ? `عرض المزيد (${remaining})` : `Load more (${remaining})`}
            </span>
          </button>
        </div>
      )}
    </>
  );
}
