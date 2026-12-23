const rawUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

export const SITE_URL = rawUrl.replace(/\/+$/, "");

export const SITE_NAME = "Mahmoud Ouda";
export const DEFAULT_TITLE = "Mahmoud Ouda | AI Automation Engineer";
export const DEFAULT_DESCRIPTION =
  "Mahmoud Ouda, AI Automation Engineer specializing in AI agents, workflow automation, and API integrations to connect systems and automate business processes.";
