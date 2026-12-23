import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { socialLinkUpdateSchema } from "@/lib/validation";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, context: RouteContext) {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
    }

    const { id } = await context.params;
    const existing = await prisma.socialLink.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "الرابط غير موجود" }, { status: 404 });
    }

    const body = await req.json();
    const parsed = socialLinkUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "بيانات التحديث غير صالحة" },
        { status: 400 }
      );
    }

    const updated = await prisma.socialLink.update({
      where: { id },
      data: parsed.data,
    });

    revalidateTag("social-links", { expire: 0 });
    revalidatePath("/", "layout");

    return NextResponse.json({ socialLink: updated });
  } catch (err) {
    console.error("PATCH /api/social-links/[id] error:", err);
    return NextResponse.json({ error: "تعذر تحديث الرابط" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, context: RouteContext) {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
    }

    const { id } = await context.params;
    const existing = await prisma.socialLink.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "الرابط غير موجود" }, { status: 404 });
    }

    await prisma.socialLink.delete({ where: { id } });
    revalidateTag("social-links", { expire: 0 });
    revalidatePath("/", "layout");

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/social-links/[id] error:", err);
    return NextResponse.json({ error: "تعذر حذف الرابط" }, { status: 500 });
  }
}
