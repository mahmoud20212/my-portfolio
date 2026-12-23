import Image from "next/image";
import { getPublishedProjects, getPublishedSocialLinks } from "@/lib/data";
import { T } from "./Language";
import Link from "next/link";
import styles from "./partners.module.css";
import KindWords from "./KindWords";
import Recommendations from "./Recommendations";
import CryptonaatMark from "./CryptonaatMark";
import SiteShell from "./SiteShell";
import ProjectCard from "./ProjectCard";

const partners = {
  clients: [
    [<CryptonaatMark key="cryptonaat" className={styles.cryptonaat} viewBox="-7 0 141 141" />, "Cryptonaat", "كريبتونات"],
    [<svg key="funds" className={styles.funds} viewBox="137.5 94 172 172" fill="#36a6a6" aria-hidden="true">
      <circle cx="223.5" cy="124" r="22.5" fill="none" stroke="#36a6a6" strokeWidth="9"/>
      <path d="M174 240C157 221 149 186 154 166C158 149 191 153 209 158C238 166 260 196 265 225L258 234C253 194 218 157 172 164C163 165 162 168 162 180Q162 204 176 228Z"/>
      <path d="M229 162C247 153 285 149 291 163C302 190 284 237 252 255Q217 273 180 246Q180 211 199 187L206 192Q190 215 189 242C237 277 291 223 285 172Q285 163 272 163Q256 162 237 168Z"/>
    </svg>, "Orphans’ Funds Management and Development Foundation", "مؤسسة إدارة وتنمية أموال اليتامى"],
    [<Image key="qubit" className={styles.qubit} src="/education/Qubit-Coding-Center.png" width={200} height={200} alt="" sizes="49px" />, "Qubit Coding Center", "مركز كيوبت للبرمجة"],
    [<svg key="heba" viewBox="-0.5 10 75 56" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3.6">
      <path d="M21 26Q36 34 50 28C65 21 58 11 53 18Q48 24 54 35" strokeWidth="4.2"/>
      <circle cx="38" cy="31" r="2.4" fill="#ee7623" stroke="none"/>
      <path d="M3 63V39M3 54C3 45 15 45 15 53V63M33 58C27 67 15 58 21 50Q27 44 33 51L22 60M38 39V63M38 55a7.2 7.2 0 1 0 14.4 0a7.2 7.2 0 1 0-14.4 0M57 49Q71 45 71 54V63M71 54C52 49 54 65 66 62Q71 61 71 57"/>
    </svg>, "Heba Shop", "متجر هبة"],
    [<Image key="8paws" className={styles.paws} src="/partners/8paws.svg" width={152} height={40} alt="" unoptimized />, "8Paws", "8Paws"],
  ],
  platforms: [
    [<svg key="mostaql" viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="35" fill="none" stroke="#28a9df" strokeWidth="25" />
    </svg>, "Mostaql", "مستقل"],
    [<svg key="khamsat" viewBox="60 60 130 130" aria-hidden="true">
      <path fill="#f5a900" d="M83 64h36v21h-15v17q-15 8-21 27zM124 64h39v21h-39zM85 145q1-36 34-43v21q-14 6-14 22zM124 102a44 42 0 0 1 0 84v-20a24 22 0 0 0 0-44zM85 166h34v20H85z"/>
    </svg>, "Khamsat", "خمسات"],
    [<svg key="upwork" viewBox="90 174 374 266" aria-hidden="true">
      <path fill="currentColor" fillRule="evenodd" d="M99 201h36v79c0 66 78 66 78 0v-79h63q8 34 19 56c23-91 160-77 160 23 0 75-82 105-139 59l-13 79h-37l20-111q-24-35-37-81v54c0 109-150 109-150 0zM322 299c36 51 97 33 97-19 0-31-20-51-45-51-34 0-45 26-52 70z"/>
    </svg>, "Upwork", "Upwork"],
    [<svg key="forlanso" viewBox="10 23 180 142" aria-hidden="true">
      <circle fill="#009fcf" cx="73" cy="60" r="23.5"/>
      <circle fill="#b5cf41" cx="124" cy="60" r="23.5"/>
      <path fill="currentColor" d="M14 150a59 59 0 0 1 85-52 59 59 0 0 1 84 52h-14a45 45 0 0 0-87-14h33q-4-10-11-17l14-6q13 16 14 37H66q0-26 18-43a45 45 0 0 0-55 43z"/>
    </svg>, "Forlanso", "فور لانسو"],
    [<svg key="fiverr" className={styles.fiverr} viewBox="20 75 274 124" aria-hidden="true">
      <path fill="currentColor" fillRule="evenodd" d="M22 121h11q0-24 23-24h12v15H56q-6 0-6 9h35v55H68v-40H50v40H33v-40H22zM86 121h19l9 33 10-33h18l-20 55h-16zM193 153h-38q2 10 12 10 7 0 9-6l16 5q-7 15-26 15c-38 0-37-56 0-56q28 0 27 32zM155 143h20q-2-10-10-10t-10 10zM196 121h18v8q4-8 15-8h20v8q6-9 19-8v15h-6q-13 0-13 13v27h-18v-40h-5q-12 0-12 13v27h-18z"/>
      <circle fill="#1dbf73" cx="279" cy="166" r="11"/>
    </svg>, "Fiverr", "Fiverr"],
  ],
} as const;

function PartnerStrip({group}: {group: keyof typeof partners}) {
  return (
    <section id={group} className={styles.strip} aria-labelledby={`${group}-title`}>
      <div className="work-heading">
        <div className="site-container">
          <h2 id={`${group}-title`}>{group === "clients"
            ? <T en="Clients & Collaborations" ar="العملاء والتعاون المشترك" />
            : <T en="Freelance Platforms" ar="منصات العمل الحر" />}</h2>
          <p>{group === "clients"
            ? <T en="Companies and organizations I’ve worked with on digital projects." ar="شركات ومؤسسات تعاونت معها في تطوير مشاريع رقمية." />
            : <T en="Where I connect with clients and take on freelance projects." ar="منصات أتواصل عبرها مع العملاء وأعمل على مشاريع مستقلة." />}</p>
        </div>
      </div>
      <div className="site-container">
        <ul className={styles[group]}>
          {partners[group].map(([logo,en,ar]) => (
            <li key={en}>
              {group === "clients" ? (
                <div className={styles.client}>
                  <div className={styles.mark}>{logo}</div>
                  <span className={styles.srOnly}><T en={en} ar={ar} /></span>
                </div>
              ) : <>{logo}<span><T en={en} ar={ar} /></span></>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const HOME_ORDER = [
  "qayd", "industrial-city", "hebashop",
  "8paws", "orbit",
  "smart-store-assistant", "arabic-voice-agent", "qubit",
];

export default async function Home() {
  const [allProjects, dbSocialLinks] = await Promise.all([
    getPublishedProjects(),
    getPublishedSocialLinks(),
  ]);
  const socialLinks = dbSocialLinks.map((s) => ({
    label: s.label,
    href: s.url,
    icon: s.icon,
  }));
  const featured = allProjects.filter(p => p.featured);
  const gallerySource = (featured.length > 0 ? featured : allProjects.slice(0, 8))
    .slice()
    .sort((a, b) => {
      const ia = HOME_ORDER.indexOf(a.slug);
      const ib = HOME_ORDER.indexOf(b.slug);
      return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
    })
    .slice(0, 8);
  const gallery = gallerySource.map(p => ({
    id: p.slug,
    name: p.nameEn,
    nameAr: p.nameAr,
    src: p.coverSrc,
  }));
  const rows = [gallery.slice(0, 3), gallery.slice(3, 5), gallery.slice(5)].filter(r => r.length > 0);
  return (
    <SiteShell socialLinks={socialLinks}>
      <section className="intro-hero site-container" aria-labelledby="intro-title">
        <h1 id="intro-title"><T en={<>I build digital products.<br/>I make them <em>intelligent.</em></>} ar={<>أبني منتجات رقمية.<br/>وأجعلها <em>ذكيّة.</em></>} /></h1>
        <p>
          <T
            en={<>I’m <strong>Mahmoud Ouda</strong>, an AI Automation Engineer specializing in AI Agents, Workflow Automation, and API Integrations. I build custom AI solutions that automate business processes, connect systems, and improve operational efficiency.</>}
            ar={<>أنا <strong>محمود عودة</strong>، مهندس أتمتة بالذكاء الاصطناعي، متخصص في تطوير وكلاء الذكاء الاصطناعي، وأتمتة سير العمل، وتكامل الأنظمة وواجهات البرمجة. أبني حلولًا ذكية مخصصة لأتمتة عمليات الأعمال ورفع الكفاءة التشغيلية.</>}
          />
        </p>
        <div className="intro-links">
          <a href="#selected-work">
            <T en="Explore my work" ar="استكشف أعمالي" /> <span aria-hidden="true">&#8600;</span>
          </a>
          <Link href="/contact"><T en="Let’s talk" ar="لنتحدث" /> <span aria-hidden="true">↗</span></Link>
        </div>
        <a className="work-cue" href="#selected-work">
          <T en="Scroll to work" ar="مرّر لمشاهدة الأعمال" />
          <svg width="18" height="20" viewBox="0 0 18 20" aria-hidden="true">
            <path d="M9 2v15m-6-6 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.6"/>
          </svg>
        </a>
      </section>
      <PartnerStrip group="clients" />
      <section id="selected-work" aria-labelledby="work-title">
        <div className="work-heading">
          <div className="site-container">
            <h2 id="work-title"><T en="Selected Work" ar="أعمال مختارة" /></h2>
            <p><T en="A selection of digital products, AI agents, and automation systems built to solve real-world problems." ar="مختارات من المنتجات الرقمية ووكلاء الذكاء الاصطناعي وأنظمة الأتمتة التي طوّرتها لحل مشكلات واقعية." /></p>
            <span>{String(gallery.length).padStart(2, "0")} <T en="projects" ar="مشاريع" /></span>
          </div>
        </div>
        <div className="site-container">
          <div className="work-grid">
            {rows.map(row => (
              <div className="work-row" key={row[0].id}>
                {row.map(project => <ProjectCard key={project.id} project={project} />)}
              </div>
            ))}
          </div>
          <Link className="all-work-link" href="/work"><T en="View all work ↗" ar="كل الأعمال ↖" /></Link>
        </div>
      </section>
      <KindWords />
      <Recommendations />
      <PartnerStrip group="platforms" />
    </SiteShell>
  );
}
