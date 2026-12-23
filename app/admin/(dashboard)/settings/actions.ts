"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import {
  destroySession,
  getCurrentSessionId,
  hashPassword,
  requireAdmin,
  verifyPassword,
} from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().toLowerCase().email().max(254),
  current: z.string().min(1),
  password: z.union([z.literal(""), z.string().min(8).max(128)]),
  confirmation: z.string(),
});

export async function saveSettings(form: FormData) {
  const admin = await requireAdmin();
  if (!admin) redirect("/admin/login");
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return "invalid";
  const { name, email, current, password, confirmation } = parsed.data;
  if (password !== confirmation) return "mismatch";
  const user = await prisma.user.findUnique({ where: { id: admin.id } });
  if (!user || !verifyPassword(current, user.passwordHash)) return "wrong";
  if (password === current) return "same";
  const signOut = email !== user.email || !!password;
  try {
    await prisma.user.update({
      where: { id: user.id, updatedAt: user.updatedAt, role: "ADMIN" },
      data: {
        name, email,
        ...(password && { passwordHash: hashPassword(password) }),
        ...(signOut && { sessions: { deleteMany: {} } }),
      },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return "duplicate";
    }
    return "failed";
  }
  if (signOut) {
    await destroySession();
    redirect("/admin/login");
  }
  refresh();
  return "saved";
}

export async function revokeSession(sessionId: string) {
  const admin = await requireAdmin();
  if (!admin) redirect("/admin/login");
  const currentId = await getCurrentSessionId();
  const isCurrent = sessionId === currentId;

  await prisma.session.deleteMany({
    where: { id: sessionId, userId: admin.id },
  });

  if (isCurrent) {
    await destroySession();
    redirect("/admin/login");
  }

  refresh();
  return "revoked";
}

export async function revokeOtherSessions() {
  const admin = await requireAdmin();
  if (!admin) redirect("/admin/login");
  const currentId = await getCurrentSessionId();
  if (!currentId) redirect("/admin/login");

  const result = await prisma.session.deleteMany({
    where: {
      userId: admin.id,
      id: { not: currentId },
    },
  });

  refresh();
  return { count: result.count };
}
