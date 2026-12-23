# Mahmoud Ouda — Portfolio

Bilingual (Arabic / English) full-stack portfolio built with **Next.js 16 (App Router + Turbopack)**, **Prisma 6 (SQLite)**, an authenticated **Admin Dashboard (`/admin`)**, and an interactive **3D AI Assistant**.

## Features

- **Public site:** Home, Work Archive (server-side batch pagination + category filters), Project Details, Services, About, Contact.
- **Bilingual (RTL/LTR) & Dark/Light mode:** Zero-CLS CSS language switching with `localStorage` persistence.
- **SEO ready:** Dynamic `sitemap.xml`, `robots.txt`, `metadataBase`, `canonical`, OpenGraph/Twitter cards, `Person` & `CreativeWork` JSON-LD, and `noindex` on `/admin`.
- **Admin Dashboard (`/admin`):** Manage projects (cover + multi-image drag-and-drop uploads), recommendations, client reviews, social links, contact messages, account settings, and active sessions.
- **AI Chatbot:** Proxied securely via `/api/portfolio-chat`, with lazy-loaded Three.js 3D avatar.

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in your values.
3. **Initialize database & seed data:**
   ```bash
   npm run db:push
   npm run db:seed
   ```
4. **Run locally:**
   ```bash
   npm run dev
   ```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start development server |
| `npm run build` | Build production bundle |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run db:push` | Sync Prisma schema to database |
| `npm run db:seed` | Seed initial admin user & content |
| `npm run db:studio` | Open Prisma Studio |

## Environment Variables

- `DATABASE_URL` — Prisma database URL (default: `file:./dev.db`).
- `ADMIN_EMAIL`, `ADMIN_NAME`, `ADMIN_PASSWORD` — Initial admin credentials used by `npm run db:seed`.
- `NEXT_PUBLIC_SITE_URL` — Public site URL used for `sitemap.xml`, `robots.txt`, canonical URLs, and OpenGraph images (falls back to `VERCEL_URL` or `http://localhost:3000`).
- `PORTFOLIO_CHAT_WEBHOOK_URL` — Optional override for the n8n AI chatbot webhook.

## Production Deployment Notes

- On a **VPS / Docker host with persistent disk**, SQLite (`prisma/dev.db`) and local uploads (`public/uploads/`) work out of the box behind HTTPS.
- On **serverless platforms (e.g. Vercel)**, local filesystem writes do not persist across deployments. Switch `DATABASE_URL` to a hosted database (e.g. Postgres via Neon/Supabase or Turso) and move `/api/upload` to object storage (e.g. Vercel Blob or Cloudinary).
