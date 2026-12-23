import existing from "./work.json";
import media from "./work-media.json";

const web = ["HTML", "CSS", "JavaScript"];
const django = ["Django", "Python", "PostgreSQL", ...web];
const laravel = ["Laravel", "PHP", "MySQL", "Bootstrap", ...web];
const api = ["Python", "Django", "Django REST Framework"];
const stacks: Record<string, string[]> = {
  "8paws": [...django, "Google Maps", "Payment Gateway", "WebSocket"],
  "industrial-city": [...django, "WebSocket"],
  akhbari: ["PHP", "MySQL", "WordPress", ...web],
  hebashop: [...django, "Payment Gateway", "Bootstrap"],
  "maps-rating": [...laravel, "Maps"],
  hsoubgram: [...laravel, "Livewire"],
  CMS: laravel,
};

const additions: [keyof typeof media, string, string, string[]][] = [
  ["bookmarks", "Bookmarks", "Bookmarks is a social bookmarking platform designed to streamline the collection, management, and discovery of visual content across the web.\n\nThe project addresses the fragmentation of visual references across multiple websites, browser bookmarks, and local storage. This fragmentation makes retrieving previously discovered content difficult, increases manual effort, and disrupts creative workflows, particularly for designers and content creators.\n\nTo address these challenges, the platform integrates a custom Bookmarklet that enables users to extract images directly from external websites while browsing. The tool detects available images, eliminates duplicate results, and presents them through an interactive interface, allowing users to capture visual references without manually downloading and re-uploading files.\n\nThe platform separates private collections from public posts, giving users control over how they organize and share their visual references. It also incorporates an activity feed that tracks social interactions and updates from followed accounts, alongside a popularity-ranking system powered by Redis Sorted Sets to dynamically rank images based on view counts.\n\nThe project aims to reduce friction in visual content collection, centralize scattered references, and connect content discovery with social engagement through a unified digital experience.", ["Python", "Django", "OAuth 2.0", "Fetch API", ...web]],
  ["folio", "Folio", "Folio is a full-featured personal blogging platform that enables writers to publish articles and share their ideas, knowledge, and experiences in an independent digital space. The project addresses the challenge of scattered content and the growing difficulty of managing and retrieving articles, which can affect content discoverability and reader engagement.\n\nThe platform provides a centralized content management system that allows writers to create, edit, save drafts, and publish articles with Markdown formatting support. It also features tag-based organization, article archives, advanced full-text search with relevance-based ranking, and related article recommendations.\n\nReaders can engage through comments, share articles via email, and stay updated with the latest publications through RSS feeds. The platform also supports XML sitemaps to facilitate search engine indexing. Together, these features simplify content management for writers while making it easier for readers to discover, follow, and interact with relevant content.", [...django, "Markdown", "Django Taggit"]],
  ["next-dashboard", "Next Dashboard", "I developed a financial dashboard to address the challenges of tracking invoices, monitoring outstanding payments, and managing customer data across multiple tools. To streamline these processes, I designed a unified, responsive interface that brings together invoice and customer management, financial metrics, and revenue visualization. The application also features search functionality, payment status tracking, and user authentication. By centralizing financial information, the dashboard aims to reduce administrative effort, improve visibility into collected and pending payments, and help business owners make more informed financial decisions.", ["Next.js", "React", "TypeScript", "PostgreSQL", "Tailwind CSS", "NextAuth.js", "Zod"]],
  ["pixel-positions", "Pixel Positions", "Pixel Positions is a job board platform designed to connect job seekers with employers and simplify access to career opportunities. The project addresses the challenge of scattered job listings and the difficulty of finding opportunities that match individual skills and interests. This often results in wasted time, increased effort, and missed opportunities. To address this challenge, a centralized platform was developed that allows employers to publish and categorize job listings while enabling job seekers to explore, search, and filter opportunities through a simple and organized interface.", ["PHP", "Laravel 12", "Blade", "Tailwind CSS", "JavaScript", "SQLite", "Eloquent ORM", "Vite"]],
  ["studybuddy", "StudyBuddy", "I developed StudyBuddy to address the challenges of finding study partners and managing educational discussions scattered across multiple communication platforms. I decided to build a centralized platform that connects learners through topic-based discussion rooms, featuring search and filtering, user management, and activity tracking. I focused on designing a modern, responsive interface that delivers a seamless experience across devices, making study communities easier to discover while encouraging collaborative learning and knowledge sharing in one organized environment.", ["Python", "Django", "SQLite", ...web]],
  ["orphan-funds", "Orphan Funds Management", "A comprehensive desktop application developed for the Orphans’ Funds Management and Development Foundation to address fragmented data, difficulties in tracking financial entitlements, and errors caused by manual processes. The system centralizes records of orphans, guardians, and deceased individuals, automates the distribution of financial entitlements, and manages multi-currency balances. It also provides financial and administrative reporting, role-based access control, and data backups, helping improve operational efficiency, increase financial accuracy, reduce human error, and enhance transparency in managing orphans’ funds.", ["Python", "PyQt6", "SQLAlchemy", "MySQL", "SQLite", "Pandas", "OpenPyXL", "WeasyPrint", "PyInstaller"]],
  ["mealsrater", "MealsRater", "A meal rating and management backend designed to address the difficulty of choosing meals without a centralized platform for user feedback. The system provides a RESTful API that enables users to submit and update ratings, prevents duplicate ratings, and automatically calculates average scores, enhancing rating reliability and helping users make more informed meal choices.", [...api, "SQLite", "Token Authentication"]],
  ["social-api", "Social Media API", "A social media backend designed to address the complexity of managing users, content, and social interactions through RESTful APIs. The system adopts a modular architecture to separate user management, authentication, posts, comments, and likes. JWT-based authentication and reusable components help reduce code duplication, improve maintainability and extensibility, and simplify integration with web and mobile applications.", [...api, "JWT", "Django Filter", "Pillow", "Pytest"]],
  ["blog-api", "Blog API", "Blog API is a blog management system that allows users to create accounts, publish articles, read other people's posts, and easily edit or delete their own content.\n\nManaging articles from multiple writers can become challenging, especially when each writer needs control over their own content. To solve this problem, the system provides each user with a personal account to manage their articles while allowing them to browse posts published by others. Articles are also organized into pages for easier browsing.\n\nThe project helps keep content organized, gives writers control over their publications, and makes articles easier to access. It also allows the same system to support both websites and mobile applications without requiring a separate system for each platform.", [...api, "dj-rest-auth", "Swagger UI", "ReDoc"]],
  ["leon", "Leon", "Creative agencies often struggle to showcase their services and work without overwhelming visitors. To address this, I developed a minimalist, responsive website that uses generous whitespace and a clear visual hierarchy, making it easier for visitors to explore services, discover projects, and get in touch.", web],
  ["kasper", "Kasper", "Presenting a wide range of services, projects, and pricing plans can make it difficult for visitors to find what they need. I developed a responsive interface with engaging visuals and dedicated sections for portfolios, statistics, and pricing, helping visitors understand the offerings, compare options, and decide whether to get in touch.", web],
  ["elzero", "Elzero", "Content-rich websites can be difficult to navigate, making it harder for users to find relevant information. I developed a responsive website with a mega menu, consistent components, and JavaScript-powered animations and interactive counters, making content easier to explore while creating a more engaging browsing experience.", web],
  ["dashboard", "Dashboard", "Managing large amounts of data across multiple administrative tasks can make information difficult to track. I developed a responsive eight-page dashboard with structured cards, tables, and a custom reusable CSS framework, making data easier to scan and navigation more intuitive while improving consistency, maintainability, and scalability.", web],
];

const groups = {
  "AI & Automation": ["arabic-voice-agent", "smart-store-assistant"],
  "Frontend": ["leon", "kasper", "elzero", "dashboard"],
  "Backend & APIs": ["mealsrater", "social-api", "blog-api"],
  "Desktop Applications": ["orphan-funds"],
};
export const categories = ["All", "AI & Automation", "Full-Stack", "Frontend", "Backend & APIs", "Desktop Applications"];

const order = [
  "arabic-voice-agent", "smart-store-assistant", "qayd", "orbit", "hebashop", "industrial-city",
  "8paws", "qubit", "orphan-funds", "shoply", "educa", "studybuddy", "next-dashboard",
  "bookmarks", "pixel-positions", "folio", "athar", "maps-rating", "hsoubgram", "cms",
  "akhbari", "mealsrater", "social-api", "blog-api", "dashboard", "elzero", "kasper", "leon",
];

const YOUTUBE_SHORT_URL = /^https:\/\/youtu\.be\/([\w-]{11})$/;

function resolveCategory(id: string): string {
  for (const [category, ids] of Object.entries(groups)) {
    if (ids.includes(id)) return category;
  }
  return "Full-Stack";
}

function getCoverSrc(id: string, firstImageSrc: string): string {
  return id === "athar" ? firstImageSrc : `/work/${id}/cover.webp`;
}

function normalizeProject(raw: {
  id: string;
  name: string;
  description: string;
  technologies: string[];
  completedOn?: string | null;
  link: string;
  images: { src: string; width: number; height: number }[];
}) {
  return {
    ...raw,
    src: getCoverSrc(raw.id, raw.images[0].src),
    category: resolveCategory(raw.id),
    videoId: raw.link.match(YOUTUBE_SHORT_URL)?.[1],
  };
}

export const projects = [
  ...existing.map(p => ({
    id: p.id.toLowerCase(),
    name: p.name[0],
    description: p.description[0],
    technologies: stacks[p.id] ?? p.technologies ?? [],
    completedOn: p.completedOn,
    link: p.link.startsWith("https://") ? p.link : "",
    images: p.images ?? media[p.id as keyof typeof media],
  })),
  ...additions.map(([id, name, description, technologies]) => ({
    id,
    name,
    description,
    technologies,
    completedOn: null,
    link: "",
    images: media[id],
  })),
]
  .map(normalizeProject)
  .sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));

export type Project = typeof projects[number];
