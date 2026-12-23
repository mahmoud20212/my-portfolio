import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { recommendationSchema } from "@/lib/validation";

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

    const recommendations = await prisma.recommendation.findMany({
      where: includeAll ? undefined : { published: true },
      orderBy: [{ sortOrder: "asc" }, { date: "desc" }],
    });

    return NextResponse.json({ recommendations });
  } catch (err) {
    console.error("GET /api/recommendations error:", err);
    return NextResponse.json({ error: "تعذر جلب التوصيات" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = recommendationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "بيانات التوصية غير صالحة" },
        { status: 400 }
      );
    }

    const created = await prisma.recommendation.create({
      data: {
        nameEn: parsed.data.nameEn,
        nameAr: parsed.data.nameAr,
        roleEn: parsed.data.roleEn,
        roleAr: parsed.data.roleAr,
        photo: parsed.data.photo,
        profile: parsed.data.profile,
        date: parsed.data.date,
        orgSrc: parsed.data.orgSrc || null,
        orgNameEn: parsed.data.orgNameEn || null,
        orgNameAr: parsed.data.orgNameAr || null,
        excerptEn: parsed.data.excerptEn,
        excerptAr: parsed.data.excerptAr,
        textEn: parsed.data.textEn,
        textAr: parsed.data.textAr,
        letterUrl: parsed.data.letterUrl || null,
        sortOrder: parsed.data.sortOrder,
        published: parsed.data.published,
      },
    });

    revalidateTag("recommendations", { expire: 0 });
    revalidatePath("/");
    return NextResponse.json({ recommendation: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/recommendations error:", err);
    return NextResponse.json({ error: "تعذر إضافة التوصية" }, { status: 500 });
  }
}
