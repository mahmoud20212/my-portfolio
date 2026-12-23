import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { recommendationUpdateSchema } from "@/lib/validation";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, context: RouteContext) {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
    }

    const { id } = await context.params;
    const existing = await prisma.recommendation.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "التوصية غير موجودة" }, { status: 404 });
    }

    const body = await req.json();
    const parsed = recommendationUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "بيانات التحديث غير صالحة" },
        { status: 400 }
      );
    }

    const updated = await prisma.recommendation.update({
      where: { id },
      data: parsed.data,
    });

    revalidateTag("recommendations", { expire: 0 });
    revalidatePath("/");
    return NextResponse.json({ recommendation: updated });
  } catch (err) {
    console.error("PATCH /api/recommendations/[id] error:", err);
    return NextResponse.json({ error: "تعذر تحديث التوصية" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, context: RouteContext) {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
    }

    const { id } = await context.params;
    const existing = await prisma.recommendation.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "التوصية غير موجودة" }, { status: 404 });
    }

    await prisma.recommendation.delete({ where: { id } });
    revalidateTag("recommendations", { expire: 0 });
    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/recommendations/[id] error:", err);
    return NextResponse.json({ error: "تعذر حذف التوصية" }, { status: 500 });
  }
}
