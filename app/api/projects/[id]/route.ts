import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { serializeProject } from "@/lib/data";
import { prisma } from "@/lib/prisma";
import { projectUpdateSchema } from "@/lib/validation";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_req: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const row = await prisma.project.findFirst({
      where: { OR: [{ id }, { slug: id }] },
    });
    if (!row) {
      return NextResponse.json({ error: "المشروع غير موجود" }, { status: 404 });
    }
    if (!row.published) {
      const admin = await requireAdmin();
      if (!admin) {
        return NextResponse.json({ error: "المشروع غير موجود" }, { status: 404 });
      }
    }
    return NextResponse.json({ project: serializeProject(row) });
  } catch (err) {
    console.error("GET /api/projects/[id] error:", err);
    return NextResponse.json({ error: "تعذر جلب المشروع" }, { status: 500 });
  }
}

export async function PATCH(req: Request, context: RouteContext) {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
    }

    const { id } = await context.params;
    const existing = await prisma.project.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "المشروع غير موجود" }, { status: 404 });
    }

    const body = await req.json();
    const parsed = projectUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "بيانات التحديث غير صالحة" },
        { status: 400 }
      );
    }

    const data: Record<string, unknown> = {};
    if (parsed.data.slug !== undefined) data.slug = parsed.data.slug;
    if (parsed.data.nameEn !== undefined) data.nameEn = parsed.data.nameEn;
    if (parsed.data.nameAr !== undefined) data.nameAr = parsed.data.nameAr;
    if (parsed.data.descriptionEn !== undefined) data.descriptionEn = parsed.data.descriptionEn;
    if (parsed.data.descriptionAr !== undefined) data.descriptionAr = parsed.data.descriptionAr;
    if (parsed.data.category !== undefined) data.category = parsed.data.category;
    if (parsed.data.technologies !== undefined) data.technologies = JSON.stringify(parsed.data.technologies);
    if (parsed.data.completedOn !== undefined) data.completedOn = parsed.data.completedOn || null;
    if (parsed.data.link !== undefined) data.link = parsed.data.link;
    if (parsed.data.featuredCaption !== undefined) data.featuredCaption = parsed.data.featuredCaption;
    if (parsed.data.coverSrc !== undefined) data.coverSrc = parsed.data.coverSrc;
    if (parsed.data.images !== undefined) data.images = JSON.stringify(parsed.data.images);
    if (parsed.data.sortOrder !== undefined) data.sortOrder = parsed.data.sortOrder;
    if (parsed.data.featured !== undefined) data.featured = parsed.data.featured;
    if (parsed.data.published !== undefined) data.published = parsed.data.published;

    const updated = await prisma.project.update({ where: { id }, data });

    revalidateTag("projects", { expire: 0 });
    revalidatePath("/");
    revalidatePath("/work");
    revalidatePath(`/work/${existing.slug}`);
    revalidatePath(`/work/${updated.slug}`);

    return NextResponse.json({ project: serializeProject(updated) });
  } catch (err) {
    console.error("PATCH /api/projects/[id] error:", err);
    return NextResponse.json({ error: "تعذر تحديث المشروع" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, context: RouteContext) {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
    }

    const { id } = await context.params;
    const existing = await prisma.project.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "المشروع غير موجود" }, { status: 404 });
    }

    await prisma.project.delete({ where: { id } });

    revalidateTag("projects", { expire: 0 });
    revalidatePath("/");
    revalidatePath("/work");
    revalidatePath(`/work/${existing.slug}`);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/projects/[id] error:", err);
    return NextResponse.json({ error: "تعذر حذف المشروع" }, { status: 500 });
  }
}
