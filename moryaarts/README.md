# Morya Arts & Decoration — Product Catalogue

Static product catalogue built on free tiers with **Astro** (`/web`), **Sanity** (`/studio`), and **Cloudflare Pages**. Visitors browse products like a menu and order directly on WhatsApp.

## Folder Structure

- `/web` — Astro static site deployed to Cloudflare Pages
- `/studio` — Sanity Studio editing screen for the client
- `.env.example` — Environment variables template
- `CLIENT_GUIDE.md` — One-page plain-language guide for the client

## 1. Create the Sanity Project

1. Create a free account and project at https://www.sanity.io/manage (dataset: `production`, **Public** dataset).
2. Note your **Project ID**.
3. Copy `.env.example` to `web/.env` (and optionally `studio/.env`), then fill in:
   - `PUBLIC_SANITY_PROJECT_ID`
   - `PUBLIC_SANITY_DATASET=production`
   - `PUBLIC_SANITY_API_VERSION=2026-03-01`
   - `SITE_URL=https://your-site.pages.dev` (your final Cloudflare Pages or custom domain URL)

> **Privacy reminder:** The Sanity dataset is public. Never add cost price, supplier details, or customer details to Sanity.

## 2. Run Locally

### Studio (`/studio`)
```bash
cd studio
npm install
npm run dev
```

### Seed Initial Settings & Categories
Create a temporary **Editor** API token in Sanity Manage (`API → Tokens`), then run:

```bash
cd studio
# PowerShell
$env:PUBLIC_SANITY_PROJECT_ID="your-project-id"
$env:SANITY_API_TOKEN="your-editor-token"
npm run seed
```

This creates the `siteSettings` singleton with Morya Arts & Decoration's exact details and the 6 categories in order:
1. Religious Statues
2. Home Decor
3. Decorative Figurines
4. Festive Decoration
5. Antique Collectibles
6. Herbal Soaps & Powders

After seeding, delete the temporary token if you no longer need it.

### Website (`/web`)
```bash
cd web
npm install
npm run dev
```

To create a production static build:
```bash
cd web
npm run build
```

> If `PUBLIC_SANITY_PROJECT_ID` is not set yet, the site builds with clearly marked sample products so you can preview the layout.

## 3. Deploy Sanity Studio

```bash
cd studio
npx sanity login
npm run deploy
```

You will receive a free hosted Studio URL (`https://<name>.sanity.studio`). Invite the client's email as an **Editor** in https://www.sanity.io/manage → **Members**.

## 4. Deploy Website to Cloudflare Pages

1. Push this repository to GitHub or GitLab.
2. In Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Select the repository and configure:
   - **Root directory:** `web`
   - **Framework preset:** `Astro`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Add environment variables in **Settings → Environment variables**:
   - `PUBLIC_SANITY_PROJECT_ID`
   - `PUBLIC_SANITY_DATASET` = `production`
   - `PUBLIC_SANITY_API_VERSION` = `2026-03-01`
   - `SITE_URL` = your live URL (e.g. `https://moryaarts.pages.dev`)
   - `NODE_VERSION` = `20` (or `22`)
5. Click **Save and Deploy**.

## 5. Set Up Automatic Rebuilds (Sanity Webhook → Cloudflare Deploy Hook)

Because the site is static (`useCdn: false` at build time), a webhook rebuilds the site automatically whenever content changes or is deleted.

1. In Cloudflare Pages → your project → **Settings → Builds → Deploy hooks** → **Add deploy hook**:
   - Name: `Sanity content update`
   - Branch: `main`
   - Copy the generated hook URL.
2. In https://www.sanity.io/manage → your project → **API → Webhooks → Create webhook**:
   - **Name:** `Cloudflare Pages Rebuild`
   - **URL:** paste the Cloudflare Deploy Hook URL
   - **Dataset:** `production`
   - **Trigger on:** check **Create**, **Update**, and **Delete**
   - **Filter:** `_type in ["product", "category", "siteSettings"]`
   - **HTTP method:** `POST`
3. Save the webhook. Publish a test change in Studio and confirm a new build appears in Cloudflare Pages.

## 6. Backups (`sanity dataset export`)

Run a full backup (documents and images) periodically:

```bash
cd studio
npx sanity login
npx sanity dataset export production backups/morya-production-YYYY-MM-DD.tar.gz
```

For a smaller backup without image binaries:
```bash
npx sanity dataset export production backups/morya-production-YYYY-MM-DD.tar.gz --no-assets
```

To restore a backup into a dataset:
```bash
npx sanity dataset import backups/morya-production-YYYY-MM-DD.tar.gz production
```

> Do not commit `.tar.gz` backup files to Git (already listed in `.gitignore`). Store them in Google Drive or another private backup location.

## Logo Replacement

The site currently uses `/web/public/logo.jpg`. To update the logo later without touching code, upload a new image in **Sanity Studio → Site settings → Logo** and click **Publish**.
