"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { PublicReview } from "@/lib/data";
import { useLanguage } from "./Language";

export default function KindWordsClient({ items }: { items: PublicReview[] }) {
  const { ar } = useLanguage();
  const [index, setIndex] = useState(0);
  const start = useRef<React.Touch | null>(null);

  if (items.length === 0) return null;

  const safeIndex = index % items.length;
  const move = (step: number) => setIndex((i) => (i + step + items.length) % items.length);
  const review = items[safeIndex];
  const stars = Math.min(5, Math.max(1, review.rating));

  return (
    <section
      id="kind-words"
      aria-labelledby="words-title"
      aria-roledescription={ar ? "عارض آراء" : "carousel"}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") move(ar ? -1 : 1);
        if (event.key === "ArrowLeft") move(ar ? 1 : -1);
      }}
    >
      <div className="work-heading">
        <div className="site-container">
          <h2 id="words-title">{ar ? "آراء العملاء" : "Kind Words"}</h2>
          <p>
            {ar
              ? "ما قاله العملاء الذين سعدت بالعمل معهم."
              : "Reflections from the people I’ve had the pleasure of working with."}
          </p>
        </div>
      </div>
      <div
        className="site-container reviews"
        onTouchStart={(event) => {
          start.current = event.touches.length === 1 ? event.touches[0] : null;
        }}
        onTouchEnd={(event) => {
          if (!start.current) return;
          const end = event.changedTouches[0];
          const dx = end.clientX - start.current.clientX;
          const dy = end.clientY - start.current.clientY;
          start.current = null;
          if (Math.abs(dx) > Math.max(48, Math.abs(dy) * 1.5)) {
            move((dx < 0 ? 1 : -1) * (ar ? -1 : 1));
          }
        }}
      >
        <div className="review-body" aria-live="polite" aria-atomic="true">
          <div
            className="rating"
            role="img"
            aria-label={ar ? `${stars} من 5 نجوم` : `${stars} out of 5 stars`}
          >
            {"★".repeat(stars)}
          </div>
          <div className="quotes">
            {items.map((item, i) => (
              <blockquote
                key={item.id}
                className={item.quoteEn.length > 120 ? "long" : undefined}
                aria-hidden={i !== safeIndex}
                dir="auto"
              >
                {ar ? item.quoteAr : item.quoteEn}
              </blockquote>
            ))}
          </div>
          <div className="reviewer">
            <Image src="/reviewer.webp" width={46} height={46} alt="" />
            <div>
              <strong>{ar ? review.nameAr : review.nameEn}</strong>
              {review.mostaqlId && (() => {
                const href = /^https?:\/\//i.test(review.mostaqlId)
                  ? review.mostaqlId
                  : `https://mostaql.com/u/mahmoud20212/reviews/${review.mostaqlId}`;
                const host = href.toLowerCase();
                const platform = host.includes("mostaql.com")
                  ? ar ? "مستقل" : "Mostaql"
                  : host.includes("khamsat.com")
                  ? ar ? "خمسات" : "Khamsat"
                  : host.includes("upwork.com")
                  ? "Upwork"
                  : host.includes("fiverr.com")
                  ? "Fiverr"
                  : host.includes("linkedin.com")
                  ? "LinkedIn"
                  : null;
                const label = platform
                  ? ar
                    ? `عرض التقييم على ${platform} ↖`
                    : `View review on ${platform} ↗`
                  : ar
                  ? "عرض التقييم ↖"
                  : "View review ↗";
                return (
                  <a href={href} target="_blank" rel="noopener noreferrer">
                    {label}
                  </a>
                );
              })()}
            </div>
          </div>
        </div>
        <div className="review-controls">
          <span>
            {String(safeIndex + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
          </span>
          {[-1, 1].map((step) => (
            <button
              key={step}
              type="button"
              onClick={() => move(step)}
              aria-label={
                step === 1
                  ? ar
                    ? "الرأي التالي"
                    : "Next review"
                  : ar
                  ? "الرأي السابق"
                  : "Previous review"
              }
            >
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  transform={step === (ar ? -1 : 1) ? undefined : "rotate(180 12 12)"}
                  d="M3 12h18m-7-7 7 7-7 7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                />
              </svg>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
