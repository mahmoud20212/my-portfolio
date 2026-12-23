import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { socialLinkSchema } from "@/lib/validation";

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

    const socialLinks = await prisma.socialLink.findMany({
      where: includeAll ? undefined : { published: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });

    return NextResponse.json({ socialLinks });
  } catch (err) {
    console.error("GET /api/social-links error:", err);
    return NextResponse.json({ error: "تعذر جلب روابط التواصل" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = socialLinkSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "بيانات الرابط غير صالحة" },
        { status: 400 }
      );
    }

    const created = await prisma.socialLink.create({
      data: parsed.data,
    });

    revalidateTag("social-links", { expire: 0 });
    revalidatePath("/", "layout");

    return NextResponse.json({ socialLink: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/social-links error:", err);
    return NextResponse.json({ error: "تعذر إضافة الرابط" }, { status: 500 });
  }
}
