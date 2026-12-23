import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { serializeProject } from "@/lib/data";
import { prisma } from "@/lib/prisma";
import { projectSchema } from "@/lib/validation";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const includeAll = searchParams.get("all") === "1";

    if (includeAll) {
      const admin = await requireAdmin();
      if (!admin) {
        return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
      }
    }

    const category = searchParams.get("category")?.trim();
    const limitParam = searchParams.get("limit");
    const offsetParam = searchParams.get("offset");

    const where = {
      ...(includeAll ? {} : { published: true }),
      ...(category && category !== "All" ? { category } : {}),
    };

    if (limitParam !== null) {
      const limit = Math.min(50, Math.max(1, Number.parseInt(limitParam, 10) || 8));
      const offset = Math.max(0, Number.parseInt(offsetParam ?? "0", 10) || 0);
      const [rows, total] = await Promise.all([
        prisma.project.findMany({
          where,
          orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
          skip: offset,
          take: limit,
        }),
        prisma.project.count({ where }),
      ]);
      return NextResponse.json({
        projects: rows.map(serializeProject),
        total,
        hasMore: offset + rows.length < total,
      });
    }

    const rows = await prisma.project.findMany({
      where,
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });

    return NextResponse.json({ projects: rows.map(serializeProject) });
  } catch (err) {
    console.error("GET /api/projects error:", err);
    return NextResponse.json({ error: "تعذر جلب المشاريع" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = projectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "بيانات المشروع غير صالحة" },
        { status: 400 }
      );
    }

    const existing = await prisma.project.findUnique({ where: { slug: parsed.data.slug } });
    if (existing) {
      return NextResponse.json({ error: "يوجد مشروع بنفس الرابط (slug)" }, { status: 409 });
    }

    const created = await prisma.project.create({
      data: {
        slug: parsed.data.slug,
        nameEn: parsed.data.nameEn,
        nameAr: parsed.data.nameAr,
        descriptionEn: parsed.data.descriptionEn,
        descriptionAr: parsed.data.descriptionAr,
        category: parsed.data.category,
        technologies: JSON.stringify(parsed.data.technologies),
        completedOn: parsed.data.completedOn || null,
        link: parsed.data.link,
        featuredCaption: parsed.data.featuredCaption,
        coverSrc: parsed.data.coverSrc,
        images: JSON.stringify(
          parsed.data.images.length > 0
            ? parsed.data.images
            : [{ src: parsed.data.coverSrc, width: 1440, height: 810 }]
        ),
        sortOrder: parsed.data.sortOrder,
        featured: parsed.data.featured,
        published: parsed.data.published,
      },
    });

    revalidateTag("projects", { expire: 0 });
    revalidatePath("/");
    revalidatePath("/work");
    revalidatePath(`/work/${created.slug}`);

    return NextResponse.json({ project: serializeProject(created) }, { status: 201 });
  } catch (err) {
    console.error("POST /api/projects error:", err);
    return NextResponse.json({ error: "تعذر إنشاء المشروع" }, { status: 500 });
  }
}
