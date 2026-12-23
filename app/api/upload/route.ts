import crypto from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { put } from "@vercel/blob";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/avif": ".avif",
};

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB per image
const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads", "projects");

export async function POST(req: Request) {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
    }

    const formData = await req.formData();
    const rawFiles = formData.getAll("files");
    const files = rawFiles.filter((item): item is File => item instanceof File && item.size > 0);

    if (files.length === 0) {
      return NextResponse.json({ error: "لم يتم اختيار أي صورة" }, { status: 400 });
    }

    const useBlob = Boolean(process.env.BLOB_READ_WRITE_TOKEN);
    if (!useBlob) {
      await mkdir(UPLOAD_DIR, { recursive: true });
    }

    const uploaded: { src: string; width: number; height: number }[] = [];

    for (const file of files) {
      const ext = ALLOWED_TYPES[file.type];
      if (!ext) {
        return NextResponse.json(
          { error: `نوع الملف غير مدعوم: ${file.name}` },
          { status: 400 }
        );
      }

      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          { error: `حجم الصورة يتجاوز 10MB: ${file.name}` },
          { status: 400 }
        );
      }

      const filename = `${Date.now()}-${crypto.randomUUID()}${ext}`;

      if (useBlob) {
        const blob = await put(`projects/${filename}`, file, {
          access: "public",
          contentType: file.type,
        });
        uploaded.push({
          src: blob.url,
          width: 1440,
          height: 810,
        });
      } else {
        const buffer = Buffer.from(await file.arrayBuffer());
        await writeFile(path.join(UPLOAD_DIR, filename), buffer);
        uploaded.push({
          src: `/uploads/projects/${filename}`,
          width: 1440,
          height: 810,
        });
      }
    }

    return NextResponse.json({ files: uploaded }, { status: 201 });
  } catch (err) {
    console.error("POST /api/upload error:", err);
    return NextResponse.json({ error: "تعذر رفع الصور" }, { status: 500 });
  }
}
