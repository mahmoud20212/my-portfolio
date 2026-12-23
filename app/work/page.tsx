import type { Metadata } from "next";
import { getPublishedProjectsPage } from "@/lib/data";
import { T } from "../Language";
import { categories } from "../projects";
import Gallery from "./Gallery";

export const metadata: Metadata = {
  title: "Work",
  description: "Explore AI agents, automation workflows, and web & desktop software built by Mahmoud Ouda.",
  alternates: { canonical: "/work" },
  openGraph: {
    title: "Work | Mahmoud Ouda",
    description: "Explore AI agents, automation workflows, and web & desktop software built by Mahmoud Ouda.",
    url: "/work",
  },
};

const INITIAL_LIMIT = 8;

export default async function Work() {
  const { projects, total } = await getPublishedProjectsPage({
    category: "All",
    limit: INITIAL_LIMIT,
    offset: 0,
  });

  return (
    <div className="archive">
      <div className="site-container">
        <h1><T en="All Work" ar="كل الأعمال" /></h1>
        <p><T en="Explore my AI agents, automation workflows, and software for the web and desktop." ar="استكشف مشاريعي في الذكاء الاصطناعي والأتمتة وتطوير تطبيقات الويب وسطح المكتب." /></p>
        <Gallery
          categories={categories}
          initialTotal={total}
          pageSize={INITIAL_LIMIT}
          items={projects.map((p) => ({
            id: p.slug,
            name: p.nameEn,
            nameAr: p.nameAr,
            category: p.category,
            src: p.slug === "industrial-city" ? "/work/industrial-city/cover2.webp" : p.coverSrc,
          }))}
        />
      </div>
    </div>
  );
}
