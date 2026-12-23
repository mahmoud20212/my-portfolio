import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("بريد إلكتروني غير صالح"),
  password: z.string().min(1, "كلمة المرور مطلوبة"),
});

export const projectImageSchema = z.object({
  src: z.string().trim().min(1),
  width: z.number().int().positive().default(1440),
  height: z.number().int().positive().default(810),
});

export const projectSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens only"),
  nameEn: z.string().trim().min(1).max(160),
  nameAr: z.string().trim().min(1).max(160),
  descriptionEn: z.string().trim().min(1),
  descriptionAr: z.string().trim().min(1),
  category: z.enum([
    "AI & Automation",
    "Full-Stack",
    "Frontend",
    "Backend & APIs",
    "Desktop Applications",
  ]),
  technologies: z.array(z.string().trim().min(1)).default([]),
  completedOn: z.string().trim().nullable().optional(),
  link: z.string().trim().default(""),
  featuredCaption: z.string().trim().default(""),
  coverSrc: z.string().trim().min(1),
  images: z.array(projectImageSchema).default([]),
  sortOrder: z.number().int().default(0),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
});

export const projectUpdateSchema = projectSchema.partial();

export const recommendationSchema = z.object({
  nameEn: z.string().trim().min(1).max(120),
  nameAr: z.string().trim().min(1).max(120),
  roleEn: z.string().trim().min(1).max(160),
  roleAr: z.string().trim().min(1).max(160),
  photo: z.string().trim().default(""),
  profile: z.string().trim().default(""),
  date: z.string().trim().min(4).max(30),
  orgSrc: z.string().trim().nullable().optional(),
  orgNameEn: z.string().trim().nullable().optional(),
  orgNameAr: z.string().trim().nullable().optional(),
  excerptEn: z.string().trim().min(1),
  excerptAr: z.string().trim().min(1),
  textEn: z.string().trim().min(1),
  textAr: z.string().trim().min(1),
  letterUrl: z.string().trim().nullable().optional(),
  sortOrder: z.number().int().default(0),
  published: z.boolean().default(true),
});

export const recommendationUpdateSchema = recommendationSchema.partial();

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2, "يرجى إدخال الاسم").max(120),
  email: z.string().trim().email("يرجى إدخال بريد إلكتروني صحيح").max(180),
  subject: z.string().trim().max(180).default(""),
  message: z.string().trim().min(10, "يرجى كتابة رسالة واضحة (10 أحرف على الأقل)").max(4000),
});

export const messageStatusSchema = z.object({
  status: z.enum(["NEW", "READ", "ARCHIVED"]),
});

export const socialLinkSchema = z.object({
  platform: z.string().trim().min(1).max(60),
  label: z.string().trim().min(1).max(80),
  url: z
    .string()
    .trim()
    .min(1, "الرابط مطلوب")
    .refine(
      (val) => /^(https?:\/\/|mailto:)/i.test(val),
      "يجب أن يبدأ الرابط بـ https:// أو mailto:"
    ),
  icon: z.string().trim().min(1).max(40).default("globe"),
  sortOrder: z.number().int().default(0),
  published: z.boolean().default(true),
});

export const socialLinkUpdateSchema = socialLinkSchema.partial();

export const reviewSchema = z.object({
  nameEn: z.string().trim().min(1).max(120),
  nameAr: z.string().trim().min(1).max(120),
  quoteEn: z.string().trim().min(1).max(2000),
  quoteAr: z.string().trim().min(1).max(2000),
  rating: z.number().int().min(1).max(5).default(5),
  mostaqlId: z
    .string()
    .trim()
    .max(500)
    .nullable()
    .optional()
    .refine(
      (val) => !val || /^https?:\/\//i.test(val),
      "يجب أن يبدأ رابط التقييم بـ https://"
    ),
  sortOrder: z.number().int().default(0),
  published: z.boolean().default(true),
});

export const reviewUpdateSchema = reviewSchema.partial();
