const names: Record<string, string> = {
  "arabic-voice-agent": "المساعد الصوتي العربي", "smart-store-assistant": "مساعد المتجر الذكي",
  "industrial-city": "المدينة الصناعية", "orphan-funds": "إدارة وتنمية أموال اليتامى",
  "next-dashboard": "لوحة التحكم المالية", "blog-api": "واجهة برمجة المدونة",
  "social-api": "واجهة برمجة منصة التواصل", "maps-rating": "تقييم الأماكن",
  athar: "أثر", akhbari: "أخباري", cms: "نظام إدارة المحتوى", qayd: "قيد",
  orbit: "محفظة أوربت الرقمية", dashboard: "لوحة التحكم", hebashop: "متجر هبة",
};

export function arabicName(project: {id: string; name: string}) {
  return names[project.id] ?? project.name;
}

export const categoryAr: Record<string, string> = {
  All: "الكل", "AI & Automation": "الذكاء الاصطناعي والأتمتة",
  "Full-Stack": "تطوير متكامل", Frontend: "الواجهات الأمامية",
  "Backend & APIs": "الأنظمة الخلفية وواجهات البرمجة", "Desktop Applications": "تطبيقات سطح المكتب",
};
