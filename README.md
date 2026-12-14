# NextQuotesEdge

Engineering portfolio and case-study site for NextQuotes Edge.

Built with React 19, Vite 6, Tailwind CSS 4, and a GitHub-backed CMS flow.

## What''s in this project

- Portfolio homepage with featured case studies and service sections
- Case studies index with search, status/category filters, and sorting
- Project detail pages rendered from local Markdown/MDX content
- Contact modal with API-backed form submission
- `/admin` CMS Studio route (plus static admin assets under `public/admin/`)

## Tech Stack

- React 19 + TypeScript
- Vite 6
- React Router
- Tailwind CSS 4
- Motion (animations)
- Vitest (tests)

## Local Development

### Prerequisites

- Node.js 22+
- npm 10+

### Setup

```bash
npm ci
npm run dev
```

Open `http://localhost:5173`.

## Scripts

- `npm run dev` - start the Vite dev server
- `npm run build` - create a production build in `dist/`
- `npm run start` - preview the production build locally
- `npm run lint` - run TypeScript checks (`tsc --noEmit`)
- `npm run test` - run tests with Vitest
- `npm run clean` - remove the `dist/` folder (PowerShell)

## Project Structure

```text
api/                  Serverless endpoints (auth/contact/config/projects)
public/
  admin/              Decap/Netlify CMS admin assets (config + preview)
src/
  components/         UI components (Navbar, Hero, Contact modal, etc.)
  components/cms/     CMS editor UI components
  content/            Site content (projects + site-config.json)
  lib/                Content/config helpers and utilities
  pages/              Route-level pages (Home, Projects, Detail, Admin)
shared/               Shared helpers used by frontend/API
tests/                Vitest tests
```

## Content & CMS Notes

- Project case studies live in `src/content/projects/` (`.mdx` files).
- Global site content/settings live in `src/content/site-config.json`.
- The app includes an in-app admin route at `/admin` and static CMS assets in `public/admin/`.
- GitHub OAuth/serverless configuration is required for production CMS/auth flows (see `api/` and `public/admin/config.yml`).

## Deployment

This project is configured for Vercel-style deployment (see `vercel.json`).

Typical setup:
1. Push the repository to GitHub
2. Import into Vercel
3. Set build command to `npm run build` and output directory to `dist`
4. Configure required environment variables (for example GitHub OAuth and contact email settings used by `api/`)

## Troubleshooting

- If `vite` is not recognized, install dependencies first (`npm ci`).
- If a fresh install looks corrupted (missing module files), remove `node_modules/` and run `npm ci` again.