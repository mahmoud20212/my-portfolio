import { cacheTag } from "next/cache";
import { prisma } from "./prisma";

export type ProjectImage = {
  src: string;
  width: number;
  height: number;
};

export type PublicProject = {
  id: string;
  slug: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  category: string;
  technologies: string[];
  completedOn: string | null;
  link: string;
  featuredCaption: string;
  coverSrc: string;
  images: ProjectImage[];
  sortOrder: number;
  featured: boolean;
  published: boolean;
  videoId?: string;
};

export type PublicRecommendation = {
  id: string;
  nameEn: string;
  nameAr: string;
  roleEn: string;
  roleAr: string;
  photo: string;
  profile: string;
  date: string;
  orgSrc: string | null;
  orgNameEn: string | null;
  orgNameAr: string | null;
  excerptEn: string;
  excerptAr: string;
  textEn: string;
  textAr: string;
  letterUrl: string | null;
  sortOrder: number;
  published: boolean;
};

export type PublicSocialLink = {
  id: string;
  platform: string;
  label: string;
  url: string;
  icon: string;
  sortOrder: number;
  published: boolean;
};

export type PublicReview = {
  id: string;
  nameEn: string;
  nameAr: string;
  quoteEn: string;
  quoteAr: string;
  rating: number;
  mostaqlId: string | null;
  sortOrder: number;
  published: boolean;
};

const YOUTUBE_SHORT_URL = /^https:\/\/youtu\.be\/([\w-]{11})$/;

export function parseJsonArray<T>(raw: string, fallback: T[] = []): T[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : fallback;
  } catch {
    return fallback;
  }
}

export function serializeProject(row: {
  id: string;
  slug: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  category: string;
  technologies: string;
  completedOn: string | null;
  link: string;
  featuredCaption: string;
  coverSrc: string;
  images: string;
  sortOrder: number;
  featured: boolean;
  published: boolean;
}): PublicProject {
  return {
    id: row.id,
    slug: row.slug,
    nameEn: row.nameEn,
    nameAr: row.nameAr,
    descriptionEn: row.descriptionEn,
    descriptionAr: row.descriptionAr,
    category: row.category,
    technologies: parseJsonArray<string>(row.technologies),
    completedOn: row.completedOn,
    link: row.link,
    featuredCaption: row.featuredCaption,
    coverSrc: row.coverSrc,
    images: parseJsonArray<ProjectImage>(row.images),
    sortOrder: row.sortOrder,
    featured: row.featured,
    published: row.published,
    videoId: row.link.match(YOUTUBE_SHORT_URL)?.[1],
  };
}

export async function getPublishedProjects(): Promise<PublicProject[]> {
  "use cache";
  cacheTag("projects");
  const rows = await prisma.project.findMany({
    where: { published: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
  return rows.map(serializeProject);
}

export async function getPublishedProjectsPage({
  category = "All",
  limit = 8,
  offset = 0,
}: {
  category?: string;
  limit?: number;
  offset?: number;
} = {}): Promise<{ projects: PublicProject[]; total: number; hasMore: boolean }> {
  "use cache";
  cacheTag("projects");
  const where = {
    published: true,
    ...(category && category !== "All" ? { category } : {}),
  };
  const [rows, total] = await Promise.all([
    prisma.project.findMany({
      where,
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      skip: Math.max(0, offset),
      take: Math.max(1, limit),
    }),
    prisma.project.count({ where }),
  ]);
  return {
    projects: rows.map(serializeProject),
    total,
    hasMore: offset + rows.length < total,
  };
}

export async function getProjectBySlug(slug: string): Promise<PublicProject | null> {
  "use cache";
  cacheTag("projects");
  const row = await prisma.project.findUnique({ where: { slug } });
  if (!row || !row.published) return null;
  return serializeProject(row);
}

export async function getPublishedRecommendations(): Promise<PublicRecommendation[]> {
  "use cache";
  cacheTag("recommendations");
  return prisma.recommendation.findMany({
    where: { published: true },
    orderBy: [{ sortOrder: "asc" }, { date: "desc" }],
  });
}

export async function getPublishedSocialLinks(): Promise<PublicSocialLink[]> {
  "use cache";
  cacheTag("social-links");
  return prisma.socialLink.findMany({
    where: { published: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
}

export async function getPublishedReviews(): Promise<PublicReview[]> {
  "use cache";
  cacheTag("reviews");
  return prisma.review.findMany({
    where: { published: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
}
