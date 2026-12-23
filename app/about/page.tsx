import { SiExpress, SiFlask, SiMake, SiModelcontextprotocol } from "react-icons/si";
import { LuBot, LuBrainCircuit, LuBookOpenCheck, LuSquareTerminal, LuDatabase, LuCable, LuVideo, LuImagePlus } from "react-icons/lu";
import { T } from "../Language";
import translations from "./ar.json";
import Image from "next/image";
import Link from "next/link";
import CryptonaatMark from "../CryptonaatMark";
import { getPublishedSocialLinks } from "@/lib/data";
import SiteShell from "../SiteShell";
import styles from "./about.module.css";

export const metadata = {
  title: "About",
  description: "Meet Mahmoud Ouda, an AI Automation Engineer who draws on full-stack development experience to build AI agents, automate workflows, and integrate APIs.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About | Mahmoud Ouda",
    description: "Meet Mahmoud Ouda, an AI Automation Engineer who draws on full-stack development experience to build AI agents, automate workflows, and integrate APIs.",
    url: "/about",
  },
};

const issuerLogos: Record<string, string> = {
  Barmej: "/education/barmej.svg",
  "Hsoub Academy": "/education/hasoub-acdemy.png",
  Udacity: "/education/udacity.png",
  Udemy: "/education/udemy.jpg",
  freeCodeCamp: "/education/freecodecamp.png",
};

function EducationLogo({src}: {src: string}) {
  return <Image className={styles.logo} src={src} width={64} height={64} quality={95} alt="" />;
}

function localized(text: string) {
  return <T en={text} ar={translations[text as keyof typeof translations] ?? text} />;
}

const skills = {
  "AI & Automation": [
    ["n8n", "Workflow automation", "/skills/n8n.ico"],
    ["Make", "App integrations", SiMake, "#a855f7"],
    ["AI Agents", "Smart assistants", LuBot, "#21b6ac"],
    ["LLMs", "AI integrations", LuBrainCircuit, "#9870ea"],
    ["RAG", "Knowledge-based assistants", LuBookOpenCheck, "#398eee"],
    ["MCP", "Connecting AI & tools", SiModelcontextprotocol, "currentColor"],
    ["Prompt Engineering", "AI instructions & response quality", LuSquareTerminal, "#e99235"],
  ],
  "Frontend Development": [
    ["HTML", "Page structure", "/skills/html.svg"],
    ["CSS", "Page styling", "/skills/css3.svg"],
    ["JavaScript", "Interactive experiences", "/skills/javascript.svg"],
    ["React", "Web interfaces", "/skills/react.svg"],
    ["Next.js", "React applications", "/skills/nextjs.svg"],
    ["Bootstrap", "Responsive layouts", "/skills/bootstrap.svg"],
    ["Tailwind CSS", "Responsive design", "/skills/tailwindcss.svg"],
  ],
  "Backend Development": [
    ["Python", "Application development", "/skills/python.svg"],
    ["PHP", "Server-side development", "/skills/php.svg"],
    ["Laravel", "Business applications", "/skills/laravel.svg"],
    ["Django", "Web applications", "/skills/django.svg"],
    ["Node.js", "Backend services", "/skills/nodejs.svg"],
    ["Express.js", "Web APIs", SiExpress, "currentColor"],
    ["Flask", "Lightweight applications", SiFlask, "currentColor"],
    ["FastAPI", "Python APIs", "/skills/fastapi.svg"],
    ["WordPress", "Websites & content", "/skills/wordpress.svg"],
  ],
  "Databases & Development Tools": [
    ["SQL", "Database queries", LuDatabase, "#3999da"],
    ["PostgreSQL", "Relational databases", "/skills/postgresql.svg"],
    ["MySQL", "Data management", "/skills/mysql.svg"],
    ["MongoDB", "Document databases", "/skills/mongodb.svg"],
    ["Redis", "Caching", "/skills/redis.svg"],
    ["Docker", "Containers", "/skills/docker.svg"],
    ["Git", "Version control", "/skills/git.svg"],
    ["Visual Studio Code", "Code editing & development", "/skills/vscode.svg"],
    ["REST APIs", "Service integrations", LuCable, "#23a993"],
  ],
  "Video Editing & AI Content": [
    ["CapCut", "Video editing", "/skills/capcut.ico"],
    ["Adobe Premiere Pro", "Video editing", "/skills/premiere.svg"],
    ["AI Video Generation", "AI-powered videos", LuVideo, "#e55884"],
    ["AI Image Generation", "AI-powered visuals", LuImagePlus, "#9870ea"],
  ],
  "Office Tools": [
    ["Microsoft Excel", "Spreadsheets & data organization", "/skills/excel.svg"],
    ["Microsoft Word", "Documents & formatting", "/skills/word.svg"],
    ["Microsoft PowerPoint", "Presentations & slide design", "/skills/powerpoint.svg"],
  ],
} as const;

const certificates = [
  ["PHP Web Application Development", "Hsoub Academy", "Nov 2026", "https://academy.hsoub.com/certificate/14BHW2P9TDUNA35ZNVCHPDF.pdf"],
  ["Responsive Web Design", "freeCodeCamp", "Jan 2022", "https://www.freecodecamp.org/certification/fcce158526b-daed-4bd0-a4c8-701a6793582c/responsive-web-design"],
  ["Simple Web Development Track", "Barmej", "Oct 2021"],
  ["Full Stack Development Track", "Udacity", "Mar 2021"],
  ["Web Design", "Udemy", "Jan 2021"],
];

export default async function AboutPage() {
  const dbSocialLinks = await getPublishedSocialLinks();
  const socialLinks = dbSocialLinks.map((s) => ({
    label: s.label,
    href: s.url,
    icon: s.icon,
  }));
  return (
    <SiteShell socialLinks={socialLinks}>
      <article className={styles.page}>
        <div className="site-container">
          <div className={styles.intro}>
            <div>
              <p className={styles.role}><T en="AI Automation Engineer" ar="مهندس أتمتة بالذكاء الاصطناعي" /></p>
              <h1><T en="Mahmoud Ouda." ar="محمود عودة." /></h1>
              <p>
                <T
                  en="I build AI agents and automate workflows to help teams spend less time on repetitive tasks. My background in full-stack development helps me connect the tools and databases they already use through APIs. I start each project with a question."
                  ar="أطوّر وكلاء ذكاء اصطناعي وأؤتمت سير العمل لمساعدة الفرق على تقليل الوقت الذي تقضيه في المهام المتكررة. وأستفيد من خبرتي في تطوير واجهات الويب والأنظمة الخلفية لربط الأدوات وقواعد البيانات التي تستخدمها الفرق عبر واجهات البرمجة. أبدأ كل مشروع بسؤال."
                />
              </p>
              <blockquote><T en="“Which task takes up too much of your day?”" ar="«ما المهمة التي تستهلك معظم وقتك؟»" /></blockquote>
              <div className={styles.actions}>
                <Link className={styles.link} href="/work"><T en="Explore my work ↗" ar="استكشف أعمالي ↖" /></Link>
                <a href="/Mahmoud-Ouda-CV.pdf" download><T en="Download CV ↓" ar="تحميل السيرة الذاتية ↓" /></a>
              </div>
            </div>
            <Image src="/profile.webp" width={624} height={690} alt="Mahmoud Ouda" unoptimized loading="eager"/>
          </div>
          <section className={styles.row}>
            <h2><T en="Work Experience" ar="الخبرات المهنية" /></h2>
            <ol className={styles.timeline}>
              <li>
                <small><T en="Feb 2023 – Present · Remote" ar="فبراير 2023 – حتى الآن · عن بُعد" /></small>
                <h3><T en="Freelance Full-Stack Developer" ar="مطوّر ويب متكامل مستقل" /></h3>
                <p><T en="I’ve completed five projects through freelance platforms, working directly with clients to define requirements, build features, integrate APIs and manage databases." ar="أنجزت خمسة مشاريع عبر منصات العمل الحر، وتعاونت مباشرةً مع العملاء لتحديد المتطلبات وتطوير الميزات وربط واجهات البرمجة وإدارة قواعد البيانات." /></p>
              </li>
              <li>
                <small><T en="Feb 2022 – Jan 2023 · Remote" ar="فبراير 2022 – يناير 2023 · عن بُعد" /></small>
                <div className={styles.job}>
                  <CryptonaatMark />
                  <div>
                    <h3><T en="WordPress Developer &amp; SEO Specialist" ar="مطوّر ووردبريس ومتخصّص في تحسين محركات البحث" /></h3>
                    <small><T en="Cryptonaat · Abu Dhabi" ar="كريبتونات · أبوظبي" /></small>
                  </div>
                </div>
                <p><T en="I maintained the WordPress site, improved performance and search visibility, and automated workflows using Make and the OpenAI API." ar="أدرت موقع الشركة على ووردبريس، وحسّنت أداءه وظهوره في نتائج البحث، وأتمتّ مهام العمل باستخدام Make وواجهة OpenAI." /></p>
              </li>
            </ol>
          </section>
          <section className={styles.row}>
            <h2><T en="Project Experience" ar="خبرتي في المشاريع" /></h2>
            <div className={styles.examples}>
              <p><T en={<>For a dental clinic, I built an <Link href="/work/arabic-voice-agent">Arabic voice agent</Link> that takes appointment calls and books visits through an automated workflow.</>} ar={<>طوّرت لعيادة أسنان <Link href="/work/arabic-voice-agent">مساعدًا صوتيًا عربيًا</Link> يستقبل المكالمات ويحجز المواعيد تلقائيًا.</>} /></p>
              <p><T en={<>For <Link href="/work/athar">Athar</Link>, an architecture and interior design studio, I built a bilingual website and a dashboard where the team can publish projects and manage email campaigns.</>} ar={<>صمّمت لاستوديو <Link href="/work/athar">أثر</Link> للعمارة والتصميم الداخلي موقعًا بلغتين ولوحة تحكم لنشر المشاريع وإدارة الحملات البريدية.</>} /></p>
              <p><T en={<>With <Link href="/work/qayd">Qayd</Link>, I helped store owners manage invoices and track payments in one place.</>} ar={<>ساعدت أصحاب المتاجر عبر <Link href="/work/qayd">قيد</Link> على إدارة الفواتير ومتابعة المدفوعات في مكان واحد.</>} /></p>
            </div>
          </section>
          <section id="education" className={`${styles.row} ${styles.education}`}>
            <h2><T en="Education &amp; Training" ar="التعليم والتدريب" /></h2>
            <ol className={styles.timeline}>
              <li>
                <small><T en="Aug 2026 – Present · Gaza, Palestine" ar="أغسطس 2026 – حتى الآن · غزة، فلسطين" /></small>
                <h3><T en="AI &amp; Intelligent Automation Trainee" ar="متدرّب في الذكاء الاصطناعي والأتمتة الذكية" /></h3>
                <div className={styles.provider}>
                  <EducationLogo src="/recommendations/wac.jpg" />
                  <Image src="/education/wac-gaza.png" width={64} height={66} alt="" unoptimized />
                  <EducationLogo src="/recommendations/najah.webp" />
                  <Image src="/education/undp.svg" width={32} height={65} alt="" unoptimized />
                  <p><T en="WAC Freelance Incubator · Women’s Affairs Center – Gaza · An-Najah National University · UNDP" ar="حاضنة العمل الحر WAC · مركز شؤون المرأة – غزة · جامعة النجاح الوطنية · برنامج الأمم المتحدة الإنمائي" /></p>
                </div>
                <p><T en="I’ve completed 180 hours of training in intelligent automation, professional English and freelancing." ar="أكملت 180 ساعة تدريبية في الأتمتة الذكية واللغة الإنجليزية المهنية والعمل الحر." /></p>
              </li>
              <li>
                <small><T en="Aug 2020 – Feb 2025" ar="أغسطس 2020 – فبراير 2025" /></small>
                <h3><T en="Bachelor’s in Computer Information Systems" ar="بكالوريوس نظم المعلومات الحاسوبية" /></h3>
                <div className={styles.provider}>
                  <EducationLogo src="/education/qau.jpg" />
                  <p><T en="Al-Quds Open University" ar="جامعة القدس المفتوحة" /></p>
                </div>
                <p><T en="Minor in Information Security · Final grade 89.06%" ar="تخصّص فرعي في أمن المعلومات · المعدل النهائي 89.06٪" /></p>
              </li>
            </ol>
          </section>
          <section className={styles.row}>
            <h2><T en="Certificates" ar="الشهادات" /></h2>
            <dl className={styles.certificates}>
              {certificates.map(([name, issuer, date, url]) => (
                <div key={name}>
                  <dt>
                    {issuerLogos[issuer] && <EducationLogo src={issuerLogos[issuer]} />}
                    {url ? <a href={url} target="_blank" rel="noopener noreferrer">{localized(name)} ↗</a> : localized(name)}
                  </dt>
                  <dd>{localized(issuer)} · {localized(date)}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section className={styles.row}>
            <h2><T en="Skills &amp; Tools" ar="المهارات والأدوات" /></h2>
            <div id="skills" className={styles.skills}>
              {Object.entries(skills).map(([area, tools], index) => (
                <details key={area} open={index === 0}>
                  <summary>{localized(area)}</summary>
                  <dl>
                    {tools.map(([name, description, Icon, color]) => (
                      <div key={name}>
                        <dt><span aria-hidden="true" style={{ color }}>{typeof Icon === "string" ? (
                            <Image src={Icon} alt="" width={30} height={30} unoptimized />
                          ) : <Icon />}</span>{name}</dt>
                        <dd>{localized(description)}</dd>
                      </div>
                    ))}
                  </dl>
                </details>
              ))}
            </div>
          </section>
        </div>
      </article>
    </SiteShell>
  );
}
