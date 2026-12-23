import crypto from "crypto";
import { PrismaClient } from "@prisma/client";
import { projects } from "../app/projects";
import workArDescriptions from "../app/work-ar.json";
import { arabicName } from "../app/work-labels";

const prisma = new PrismaClient();

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

const FEATURED_SLUGS = new Set([
  "qayd",
  "industrial-city",
  "hebashop",
  "8paws",
  "orbit",
  "smart-store-assistant",
  "arabic-voice-agent",
  "qubit",
]);

const initialRecommendations = [
  {
    nameEn: "Mohammed Karam",
    nameAr: "محمد كرم",
    roleEn: "Senior Flutter Engineer · Mentor",
    roleAr: "مهندس Flutter أول · مرشد",
    photo: "/recommendations/karam.jpg",
    profile: "mohammed1karam",
    date: "2026-12-20",
    orgSrc: "/recommendations/wac.jpg",
    orgNameEn: "WAC Freelance Incubator",
    orgNameAr: "حاضنة العمل الحر WAC",
    excerptEn:
      "Mahmoud turns business problems into practical, reliable technical solutions, and his commitment to continuous learning is evident in everything he does.",
    excerptAr:
      "يحوّل محمود مشكلات العمل إلى حلول تقنية عملية وموثوقة، ويظهر التزامه بالتعلّم المستمر في كل ما يفعله.",
    textEn: `Mahmoud is the kind of learner who treats every session as the starting point, not the finish line.

I mentored Mahmoud during the AI & Intelligent Automation training program at WAC. He brought a solid full-stack foundation (Python, Django, FastAPI, Laravel and React) and built on it with real depth in AI agents, RAG systems, LLMs and n8n workflows. He was consistently engaged, asked sharp questions, and often went beyond the assignments to explore how things work in production. His curiosity and positive attitude also lifted the people around him.

Mahmoud turns business problems into practical, reliable technical solutions, and his commitment to continuous learning is evident in everything he does. I highly recommend him for any role in AI engineering or automation. 🤖`,
    textAr: `محمود من المتعلمين الذين يرون في كل جلسة نقطة انطلاق، لا خط النهاية.

أشرفت على تدريب محمود خلال برنامج الذكاء الاصطناعي والأتمتة الذكية في WAC. كان لديه أساس متين في تطوير الويب المتكامل باستخدام Python وDjango وFastAPI وLaravel وReact، وبنى عليه فهمًا عميقًا لوكلاء الذكاء الاصطناعي وأنظمة RAG والنماذج اللغوية الكبيرة وسير العمل باستخدام n8n. كان دائم المشاركة، يطرح أسئلة دقيقة ويتجاوز كثيرًا حدود التكليفات ليستكشف كيف تعمل الأنظمة في بيئات التشغيل الفعلية. وكان لفضوله وروحه الإيجابية أثر طيب في زملائه.

يحوّل محمود مشكلات العمل إلى حلول تقنية عملية وموثوقة، ويظهر التزامه بالتعلّم المستمر في كل ما يفعله. أوصي به بشدّة لأي دور في هندسة الذكاء الاصطناعي أو الأتمتة. 🤖`,
    letterUrl: null,
    sortOrder: 0,
  },
  {
    nameEn: "Mohammed Al-Afifi",
    nameAr: "محمد العفيفي",
    roleEn: "Freelance Trainer",
    roleAr: "مدرّب عمل حر",
    photo: "/recommendations/afifi.png",
    profile: "mohammed-alafifi",
    date: "2026-12-11",
    orgSrc: null,
    orgNameEn: null,
    orgNameAr: null,
    excerptEn:
      "He turns complex ideas into practical, working agent solutions, and he is quick to learn, detail-oriented, and dependable in delivery.",
    excerptAr:
      "يحوّل الأفكار المعقّدة إلى حلول عملية باستخدام الوكلاء الأذكياء، وهو سريع التعلّم، دقيق الملاحظة، ويُعتمد عليه في التسليم.",
    textEn:
      "I met Mahmoud during a freelancing training program, where he stood out for his hands-on expertise in AI and building AI agents. He turns complex ideas into practical, working agent solutions, and he is quick to learn, detail-oriented, and dependable in delivery. I highly recommend him to any team looking to build intelligent, automated systems.",
    textAr:
      "تعرّفت إلى محمود خلال برنامج تدريبي في العمل الحر، حيث تميّز بخبرته العملية في الذكاء الاصطناعي وبناء الوكلاء الأذكياء. يحوّل الأفكار المعقّدة إلى حلول عملية باستخدام الوكلاء الأذكياء، وهو سريع التعلّم، دقيق الملاحظة، ويُعتمد عليه في التسليم. أوصي به بشدّة لأي فريق يسعى إلى بناء أنظمة ذكية ومؤتمتة.",
    letterUrl: null,
    sortOrder: 1,
  },
  {
    nameEn: "Mohannad Hendi",
    nameAr: "مهند هندي",
    roleEn: "Senior AI Engineer · Instructor",
    roleAr: "مهندس ذكاء اصطناعي أول · مدرّب",
    photo: "/recommendations/hendi.jpg",
    profile: "mohannad-hendi",
    date: "2026-11-30",
    orgSrc: "/recommendations/najah.webp",
    orgNameEn: "An-Najah National University",
    orgNameAr: "جامعة النجاح الوطنية",
    excerptEn:
      "Throughout the programme, Mahmoud demonstrated strong commitment, active participation, and a genuine willingness to learn and apply new concepts.",
    excerptAr:
      "طوال البرنامج، أظهر محمود التزامًا كبيرًا ومشاركة فعّالة ورغبة حقيقية في تعلّم مفاهيم جديدة وتطبيقها.",
    textEn: `I had the pleasure of training Mahmoud Ouda during an 80-hour Applied AI and Intelligent Automation programme delivered online by An-Najah National University in collaboration with WAC.

Throughout the programme, Mahmoud demonstrated strong commitment, active participation, and a genuine willingness to learn and apply new concepts.

I am confident that his dedication and proactive attitude will contribute positively to his future professional endeavours.`,
    textAr: `سعدت بتدريب محمود عودة خلال برنامج الذكاء الاصطناعي التطبيقي والأتمتة الذكية الذي قدّمته جامعة النجاح الوطنية عبر الإنترنت بالتعاون مع WAC على مدار 80 ساعة.

طوال البرنامج، أظهر محمود التزامًا كبيرًا ومشاركة فعّالة ورغبة حقيقية في تعلّم مفاهيم جديدة وتطبيقها.

أنا واثق من أن تفانيه وروح المبادرة لديه سيسهمان إيجابًا في مسيرته المهنية مستقبلًا.`,
    letterUrl: null,
    sortOrder: 2,
  },
  {
    nameEn: "Suha Glal",
    nameAr: "سهى جلال",
    roleEn: "Co-founder · Cryptonaat",
    roleAr: "شريكة مؤسّسة · كريبتونات",
    photo: "",
    profile: "cryptonaat-letter",
    date: "2025-10-29",
    orgSrc: null,
    orgNameEn: "Cryptonaat",
    orgNameAr: "كريبتونات",
    excerptEn:
      "During his time with us, Mahmoud showcased a strong work ethic, deep knowledge of SEO techniques, and a keen understanding of evolving algorithms.",
    excerptAr:
      "أظهر محمود خلال عمله معنا أخلاقيات عمل قوية ومعرفة عميقة بتقنيات تحسين محركات البحث وفهمًا دقيقًا لتطور الخوارزميات.",
    textEn:
      "During his time with us, Mahmoud showcased a strong work ethic, deep knowledge of SEO techniques, and a keen understanding of evolving algorithms.",
    textAr:
      "أظهر محمود خلال عمله معنا أخلاقيات عمل قوية ومعرفة عميقة بتقنيات تحسين محركات البحث وفهمًا دقيقًا لتطور الخوارزميات.",
    letterUrl: "/recommendations/cryptonaat-letter.pdf",
    sortOrder: 3,
  },
];

async function main() {
  const adminEmail = (process.env.ADMIN_EMAIL ?? "mahmoudouda.it@gmail.com").toLowerCase();
  const adminName = process.env.ADMIN_NAME ?? "Mahmoud Ouda";
  const adminPassword = process.env.ADMIN_PASSWORD ?? "ChangeMe123!";

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: adminName,
      passwordHash: hashPassword(adminPassword),
      role: "ADMIN",
    },
  });

  for (let idx = 0; idx < projects.length; idx++) {
    const p = projects[idx];
    const descriptionAr =
      workArDescriptions[p.id as keyof typeof workArDescriptions] ?? p.description;
    await prisma.project.upsert({
      where: { slug: p.id },
      update: {},
      create: {
        slug: p.id,
        nameEn: p.name,
        nameAr: arabicName(p),
        descriptionEn: p.description,
        descriptionAr,
        category: p.category,
        technologies: JSON.stringify(p.technologies),
        completedOn: p.completedOn ?? null,
        link: p.link ?? "",
        featuredCaption: "",
        coverSrc: p.src,
        images: JSON.stringify(p.images),
        sortOrder: idx,
        featured: FEATURED_SLUGS.has(p.id),
        published: true,
      },
    });
  }

  const existingRecs = await prisma.recommendation.count();
  if (existingRecs === 0) {
    for (const rec of initialRecommendations) {
      await prisma.recommendation.create({
        data: { ...rec, published: true },
      });
    }
  }

  const initialSocials = [
    {
      platform: "LinkedIn",
      label: "LinkedIn",
      url: "https://www.linkedin.com/in/mahmoud-ouda-it",
      icon: "linkedin-alt",
      sortOrder: 0,
    },
    {
      platform: "GitHub",
      label: "GitHub",
      url: "https://github.com/mahmoud20212",
      icon: "github-alt",
      sortOrder: 1,
    },
    {
      platform: "Instagram",
      label: "Instagram",
      url: "https://www.instagram.com/mahmoud_.dev/",
      icon: "instagram",
      sortOrder: 2,
    },
    {
      platform: "WhatsApp",
      label: "WhatsApp",
      url: "https://wa.me/970567748014",
      icon: "whatsapp",
      sortOrder: 3,
    },
    {
      platform: "Email",
      label: "Email",
      url: "mailto:mahmoudouda.it@gmail.com",
      icon: "mail",
      sortOrder: 4,
    },
  ];
  for (const link of initialSocials) {
    const exists = await prisma.socialLink.findFirst({
      where: { platform: link.platform },
    });
    if (!exists) {
      await prisma.socialLink.create({
        data: { ...link, published: true },
      });
    }
  }

  const existingReviews = await prisma.review.count();
  if (existingReviews === 0) {
    const initialReviews = [
      {
        nameEn: "Abdullah Adawi",
        nameAr: "عبد الله عدوي",
        quoteEn: "Professional dealings, high flexibility and empowerment.",
        quoteAr: "تعامل احترافي ومرونة عالية وتمكّن.",
        rating: 5,
        mostaqlId: "https://mostaql.com/u/mahmoud20212/reviews/6508280",
        sortOrder: 0,
      },
      {
        nameEn: "Ahmed",
        nameAr: "أحمد",
        quoteEn: "Thank you for your work, Mahmoud.",
        quoteAr: "شكرًا على عملك يا محمود.",
        rating: 5,
        mostaqlId: "https://mostaql.com/u/mahmoud20212/reviews/8324238",
        sortOrder: 1,
      },
      {
        nameEn: "Saad",
        nameAr: "سعد",
        quoteEn:
          "You deserve the highest rating and more. I highly recommend working with Mahmoud. He knows his work, gets things done without unnecessary back-and-forth, and delivers on time. I would not hesitate to work with him again. Thank you very much!",
        quoteAr:
          "تستحق أعلى تقييم وأكثر. أنصح بشدة بالتعامل مع محمود. يعرف شغله وينجز المطلوب من دون أخذ وردّ، ويسلّم في الموعد. لن أتردد في التعامل معه مجددًا. شكرًا جزيلًا!",
        rating: 5,
        mostaqlId: "https://mostaql.com/u/mahmoud20212/reviews/8692995",
        sortOrder: 2,
      },
      {
        nameEn: "Suha",
        nameAr: "سهى",
        quoteEn: "Very good developer and very easy to work with.",
        quoteAr: "مطوّر ممتاز والتعامل معه سهل جدًا.",
        rating: 5,
        mostaqlId: null,
        sortOrder: 3,
      },
    ];
    for (const review of initialReviews) {
      await prisma.review.create({
        data: { ...review, published: true },
      });
    }
  }

  console.log("Seed completed successfully.");
  console.log(`Admin login: ${adminEmail}`);
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
