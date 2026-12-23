import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { reviewSchema } from "@/lib/validation";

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

    const reviews = await prisma.review.findMany({
      where: includeAll ? undefined : { published: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });

    return NextResponse.json({ reviews });
  } catch (err) {
    console.error("GET /api/reviews error:", err);
    return NextResponse.json({ error: "تعذر جلب آراء العملاء" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "بيانات الرأي غير صالحة" },
        { status: 400 }
      );
    }

    const created = await prisma.review.create({
      data: {
        nameEn: parsed.data.nameEn,
        nameAr: parsed.data.nameAr,
        quoteEn: parsed.data.quoteEn,
        quoteAr: parsed.data.quoteAr,
        rating: parsed.data.rating,
        mostaqlId: parsed.data.mostaqlId || null,
        sortOrder: parsed.data.sortOrder,
        published: parsed.data.published,
      },
    });

    revalidateTag("reviews", { expire: 0 });
    revalidatePath("/");

    return NextResponse.json({ review: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/reviews error:", err);
    return NextResponse.json({ error: "تعذر إضافة الرأي" }, { status: 500 });
  }
}
