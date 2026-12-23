import type { Metadata } from "next";
import { getProjectBySlug, getPublishedProjects } from "@/lib/data";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { T } from "../../Language";
import { categoryAr } from "../../work-labels";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

function formatDate(date: string, locale: string) {
  return new Date(date).toLocaleDateString(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const all = await getPublishedProjects();
  return all.map((p) => ({ slug: p.slug }));
}

async function resolveProject({ params }: Props) {
  const { slug } = await params;
  return (await getProjectBySlug(slug)) ?? notFound();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const project = await resolveProject(props);
  const path = `/work/${project.slug}`;
  return {
    title: project.nameEn,
    description: project.descriptionEn,
    alternates: { canonical: path },
    openGraph: {
      type: "article",
      title: `${project.nameEn} | ${SITE_NAME}`,
      description: project.descriptionEn,
      url: path,
      images: project.coverSrc ? [{ url: project.coverSrc, alt: project.nameEn }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.nameEn} | ${SITE_NAME}`,
      description: project.descriptionEn,
      images: project.coverSrc ? [project.coverSrc] : undefined,
    },
  };
}

export default async function ProjectPage(props: Props) {
  const project = await resolveProject(props);
  const all = await getPublishedProjects();
  const idx = all.findIndex((p) => p.slug === project.slug);
  const next = all[(idx + 1) % all.length] ?? project;
  const projectJsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.nameEn,
    description: project.descriptionEn,
    url: `${SITE_URL}/work/${project.slug}`,
    image: project.coverSrc
      ? project.coverSrc.startsWith("http")
        ? project.coverSrc
        : `${SITE_URL}${project.coverSrc}`
      : undefined,
    dateCreated: project.completedOn || undefined,
    author: { "@type": "Person", name: SITE_NAME, url: SITE_URL },
    keywords: project.technologies.join(", "),
  };

  return (
    <article className="project-detail site-container">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(projectJsonLd) }}
      />
      <div className="project-nav">
        <Link href="/work"><T en="← All work" ar="→ كل الأعمال" /></Link>
        <span><T en={project.category} ar={categoryAr[project.category] ?? project.category} /></span>
      </div>
      <div className="project-scroll">
        <div className="project-info">
          <h1><T en={project.nameEn} ar={project.nameAr} /></h1>
          <p><T en={project.descriptionEn} ar={project.descriptionAr} /></p>
          <dl>
            {project.completedOn && (
              <>
                <dt><T en="Completed" ar="تاريخ الإنجاز" /></dt>
                <dd>
                  <time dateTime={project.completedOn}>
                    <T
                      en={formatDate(project.completedOn, "en-GB")}
                      ar={formatDate(project.completedOn, "ar")}
                    />
                  </time>
                </dd>
              </>
            )}
            <dt><T en="Technologies" ar="التقنيات المستخدمة" /></dt>
            <dd>{project.technologies.map((tech) => <span key={tech}>{tech}</span>)}</dd>
          </dl>
          {project.link && (
            <a href={project.link} target="_blank" rel="noopener noreferrer">
              <T
                en={project.videoId ? "Watch on YouTube ↗" : "Visit website ↗"}
                ar={project.videoId ? "شاهد على يوتيوب ↖" : "زيارة الموقع ↖"}
              />
            </a>
          )}
        </div>
        <div className="project-photos">
          {project.videoId ? (
            <iframe
              className="project-video"
              title={`${project.nameEn} demo`}
              src={`https://www.youtube-nocookie.com/embed/${project.videoId}`}
              allow="encrypted-media; picture-in-picture; fullscreen"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          ) : (
            project.images.map((image, i) => (
              <Image
                key={image.src}
                src={image.src}
                width={image.width}
                height={image.height}
                unoptimized
                loading={i === 0 ? "eager" : "lazy"}
                alt={`${project.nameEn} preview ${i + 1}`}
              />
            ))
          )}
        </div>
      </div>
      <Link className="project-nav" href={`/work/${next.slug}`}>
        <span><T en="Next project" ar="المشروع التالي" /></span>
        <b><T en={`${next.nameEn} →`} ar={`${next.nameAr} ←`} /></b>
      </Link>
    </article>
  );
}
