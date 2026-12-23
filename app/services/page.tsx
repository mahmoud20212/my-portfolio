import { T } from "../Language";
import translations from "./ar.json";
import Link from "next/link";
import { getPublishedSocialLinks } from "@/lib/data";
import SiteShell from "../SiteShell";
import styles from "./services.module.css";

export const metadata = {
  title: "Services",
  description: "Web development, AI and automation, video editing and AI-generated content by Mahmoud Ouda.",
  alternates: { canonical: "/services" },
  openGraph: {
    title: "Services | Mahmoud Ouda",
    description: "Web development, AI and automation, video editing and AI-generated content by Mahmoud Ouda.",
    url: "/services",
  },
};

function localized(text: string) {
  return <T en={text} ar={translations[text as keyof typeof translations] ?? text} />;
}

const services = [
  {
    title: "Web Development",
    text: "I build responsive websites, online stores and custom web applications. I develop the interface and backend, then connect your website to payment providers and other services through APIs.",
    label: "View Heba Shop", href: "/work/hebashop",
    graphic: <>{Array.from({length: 10}, (_, i) =>
      <rect key={i} x={9 + i * 5} y={12 + i * 2} width="56" height="40" rx="8" />)}</>,
  },
  {
    title: "AI & Automation",
    text: "I build AI agents and connect your tools with n8n and Make. A voice assistant can book appointments in Arabic, or a chatbot can turn customer messages into orders.",
    label: "View Arabic AI Voice Agent", href: "/work/arabic-voice-agent",
    graphic: <>{[5,12,23,15,8,20,32,26,16,9,19,25,15,8,4].map((h,i) =>
      <path key={i} d={`M${11+i*7} ${40-h}v${2*h}`} strokeWidth="3" strokeLinecap="round" />)}</>,
  },
  {
    title: "Video Editing & AI Content",
    text: "I edit footage in Adobe Premiere Pro and CapCut, shaping the pacing and adding captions. I also generate images and video clips with AI to illustrate ideas that are hard to film.",
    label: "Discuss a video project", href: "/contact",
    graphic: <>{[0,5,10,15].map(x =>
      <path key={x} transform={`translate(${x} 0)`} d="M28 6 89 40 28 74Z" />)}</>,
  },
];

const steps = [
  ["Map the workflow", "We walk through one real example, identify where time gets lost and agree on what a successful result looks like."],
  ["Build a working version", "I build the core flow first so you can try it and give feedback before we expand the scope."],
  ["Test and hand over", "We check common tasks and edge cases together. I document how to use the system and what to do when something needs attention."],
];

const questions = [
  ["Can you work with my existing website or tools?", "Yes. I’ll review the current setup, available APIs and access requirements to see which parts we can reuse."],
  ["Can an AI assistant handle Arabic conversations?", "Yes. We can test sample conversations in the dialect your customers use and decide when the assistant should hand a request to a person."],
  ["How much will my project cost?", "The estimate depends on the features, integrations and testing involved. I’ll outline the scope, timeline and any recurring service fees before we start."],
  ["What should I send to get started?", "Send a short description of the problem, the tools you use and one example of the result you want. A screenshot with private details removed is helpful."],
];

export default async function ServicesPage() {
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
            <h1><T en="Services" ar="خدماتي" /></h1>
            <p><T en="I build websites, automate everyday tasks and create videos that show people how your product works." ar="أطوّر المواقع، وأؤتمت المهام اليومية، وأنتج مقاطع فيديو تشرح للناس كيف يعمل منتجك." /></p>
          </div>
          {services.map(({title,text,label,href,graphic},i) => (
            <section className={styles.service} key={title}>
              <span aria-hidden="true">0{i+1}</span>
              <h2>{localized(title)}</h2>
              <div>
                <p>{localized(text)}</p>
                <Link href={href}>{localized(label)} ↗</Link>
              </div>
              <svg viewBox="0 0 120 80" fill="none" stroke="currentColor" aria-hidden="true">{graphic}</svg>
            </section>
          ))}
          <section className={styles.group}>
            <h2><T en="How I Work" ar="كيف أعمل" /></h2>
            <ol>
              {steps.map(([title,text]) => <li key={title}><h3>{localized(title)}</h3><p>{localized(text)}</p></li>)}
            </ol>
          </section>
          <section className={styles.group}>
            <h2><T en="FAQ" ar="الأسئلة الشائعة" /></h2>
            <div>
              {questions.map(([question,answer]) => (
                <details key={question}><summary>{localized(question)}</summary><p>{localized(answer)}</p></details>
              ))}
            </div>
          </section>
        </div>
      </article>
    </SiteShell>
  );
}
