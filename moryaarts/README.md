# Morya Arts & Decoration — Product Catalogue

Static product catalogue built with **Astro** (`/web`), **Sanity** (`/studio`), and deployed on **Vercel** (`https://morya-arts.vercel.app`). Visitors browse products like a menu and order directly on WhatsApp or via optional Amazon, Flipkart, and Meesho links.

## Folder Structure

- `/web` — Astro static site deployed to Vercel
- `/studio` — Sanity Studio editing screen (`https://morya-arts.sanity.studio`)
- `.env.example` — Environment variables template
- `CLIENT_GUIDE.md` — One-page plain-language guide for the client

## 1. Local Development

### Studio (`/studio`)
```bash
cd studio
npm install
npm run dev
```

### Website (`/web`)
```bash
cd web
npm install
npm run dev -- --host
```

To verify a production build locally:
```bash
cd web
npm run check
npm run build
```

> **Privacy reminder:** The Sanity dataset is public. Never add cost price, supplier details, or customer details to Sanity.

## 2. Deploy Sanity Studio

```bash
cd studio
npx sanity login
npm run deploy
```

Hosted Studio URL: `https://morya-arts.sanity.studio`.

## 3. Deploy Website to Vercel

1. Connect the GitHub repository (`ashutoshshelar2409-prog/Morya-Arts`) to Vercel.
2. Configure:
   - **Root Directory:** `web`
   - **Framework Preset:** `Astro`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Set Environment Variables:
   - `PUBLIC_SANITY_PROJECT_ID` = `n7glskip`
   - `PUBLIC_SANITY_DATASET` = `production`
   - `PUBLIC_SANITY_API_VERSION` = `2026-03-01`
   - `SITE_URL` = `https://morya-arts.vercel.app` *(update to your custom domain once added)*
4. Disable **Vercel Authentication** under **Settings → Deployment Protection** so public customers can view the site without logging in.

## 4. Automatic Rebuilds (Sanity Webhook → Vercel Deploy Hook)

1. In **Vercel → `morya-arts` → Settings → Git → Deploy Hooks**, create a hook on branch `main` and copy its URL.
2. In https://www.sanity.io/manage → project `n7glskip` → **API → Webhooks → Create webhook**:
   - **Name:** `Vercel Rebuild`
   - **URL:** paste the Vercel Deploy Hook URL
   - **Dataset:** `production`
   - **Trigger on:** **Create**, **Update**, and **Delete**
   - **Filter:** `_type in ["product", "category", "review", "siteSettings"]`
   - **HTTP method:** `POST`

## 5. Backups (`sanity dataset export`)

```bash
cd studio
npx sanity login
npx sanity dataset export production backups/morya-production-YYYY-MM-DD.tar.gz
```

Restore from backup:
```bash
npx sanity dataset import backups/morya-production-YYYY-MM-DD.tar.gz production
```

> Do not commit `.tar.gz` backup files or `Catalog.xlsx` to Git (already listed in `.gitignore`).

## Logo

Fallback images live in `web/public/` (`logo.webp`, `logo.jpg`, `favicon.png`, `apple-touch-icon.png`). To change the header logo without editing code, upload a new image in **Sanity Studio → Site settings → Logo** and click **Publish**.
