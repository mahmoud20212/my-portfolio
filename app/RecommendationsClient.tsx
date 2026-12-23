"use client";

import Image from "next/image";
import { useRef } from "react";
import type { PublicRecommendation } from "@/lib/data";
import CryptonaatMark from "./CryptonaatMark";
import { useLanguage } from "./Language";
import styles from "./recommendations.module.css";

function RecommendationCard({ item }: { item: PublicRecommendation }) {
  const { ar } = useLanguage();
  const dialog = useRef<HTMLDialogElement>(null);
  const name = ar ? item.nameAr : item.nameEn;
  const role = ar ? item.roleAr : item.roleEn;
  const excerpt = ar ? item.excerptAr : item.excerptEn;
  const text = ar ? item.textAr : item.textEn;
  const orgName = ar ? item.orgNameAr : item.orgNameEn;
  const dateLabel = new Date(item.date).toLocaleDateString(ar ? "ar" : "en-GB", {
    dateStyle: "long",
    timeZone: "UTC",
  });
  const isLetter = Boolean(item.letterUrl);
  const profileUrl =
    item.profile && !isLetter ? `https://www.linkedin.com/in/${item.profile}/` : "";

  const author = (
    <div className={styles.author}>
      {item.photo && <Image src={item.photo} width={56} height={56} alt="" />}
      <div>
        <h3>{name}</h3>
        <small>{role}</small>
      </div>
    </div>
  );

  return (
    <article className={styles.card}>
      <div className={styles.top}>
        {orgName ? (
          <div className={styles.org}>
            {item.orgSrc ? (
              <Image
                className={item.orgSrc.includes("wac.jpg") ? styles.wac : undefined}
                src={item.orgSrc}
                width={68}
                height={68}
                alt=""
                unoptimized
              />
            ) : isLetter ? (
              <CryptonaatMark width={42} height={42} />
            ) : null}
            {orgName}
          </div>
        ) : (
          <span>{ar ? "برنامج العمل الحر" : "Freelancing Program"}</span>
        )}
        {isLetter ? (
          <span>PDF</span>
        ) : profileUrl ? (
          <a
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${name} · LinkedIn`}
            className={styles.linkedin}
          />
        ) : null}
      </div>
      <blockquote>“{excerpt}”</blockquote>
      {author}
      <div className={styles.actions}>
        <time dateTime={item.date}>{dateLabel}</time>
        {isLetter && item.letterUrl ? (
          <a href={item.letterUrl} target="_blank" rel="noopener noreferrer">
            {ar ? "عرض الخطاب ↖" : "View letter ↗"}
          </a>
        ) : (
          <button onClick={() => dialog.current?.showModal()} aria-haspopup="dialog">
            {ar ? "اقرأ المزيد ↖" : "Read more ↗"}
          </button>
        )}
      </div>
      {!isLetter && (
        <dialog ref={dialog} className={styles.dialog} aria-label={name}>
          <form method="dialog">
            <button aria-label={ar ? "إغلاق" : "Close"}>×</button>
          </form>
          {author}
          <p>{text}</p>
          {profileUrl && (
            <a href={profileUrl} target="_blank" rel="noopener noreferrer">
              {ar ? "الملف الشخصي على LinkedIn ↖" : "View LinkedIn profile ↗"}
            </a>
          )}
        </dialog>
      )}
    </article>
  );
}

export default function RecommendationsClient({ items }: { items: PublicRecommendation[] }) {
  const { ar } = useLanguage();
  return (
    <section id="recommendations" className={styles.section} aria-labelledby="rec-title">
      <div className="work-heading">
        <div className="site-container">
          <h2 id="rec-title">{ar ? "التوصيات" : "Recommendations"}</h2>
          <p>
            {ar
              ? "توصيات من مدرّبين ومرشدين وجهات عملت معها."
              : "Recommendations from mentors, instructors and organizations I’ve worked with."}
          </p>
        </div>
      </div>
      <div className={`site-container ${styles.grid}`}>
        {items.map((item) => (
          <RecommendationCard key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}
