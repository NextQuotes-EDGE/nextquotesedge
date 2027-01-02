# NextQuotesEdge

Engineering portfolio and case-study site for NextQuotes Edge.

Built with React 19, Vite 6, and Tailwind CSS 4.

## What's in this project

- Portfolio homepage with featured case studies and service sections
- AI-powered product case studies, including AI Front Desk
- Case studies index with search, status/category filters, and sorting
- Project detail pages rendered from local Markdown/MDX content
- Contact modal with API-backed form submission
- Command palette (`Ctrl+K`) for quick case-study search
- Locked static `/admin` page under `public/admin/`

## Tech Stack

- React 19 + TypeScript
- Vite 6
- React Router
- Tailwind CSS 4
- Motion (animations)
- Vitest (tests)
- Decap CMS (case-study content)
- Vercel Serverless Functions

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
api/                  Serverless endpoints (contact/config/projects)
public/
  admin/              Decap/Netlify CMS admin assets (config + preview)
src/
  components/         UI components (Navbar, Hero, Contact modal, etc.)
  content/            Site content (projects + site-config.json)
  lib/                Content/config helpers and utilities
  pages/              Route-level pages (Home, Projects, Detail, NotFound)
shared/               Shared helpers used by frontend/API
tests/                Vitest tests
```

## Content & CMS Notes

- Project case studies live in `src/content/projects/` (`.mdx` files).
- Global site content/settings live in `src/content/site-config.json`.
- `/admin` currently serves a locked static page (`public/admin/index.html`).
- GitHub OAuth login has been removed from the project; `public/admin/config.yml` has no configured backend.
- Featured project live demo: [AI Front Desk](https://ai-front-desk-ochre-kappa.vercel.app/). Its deployment URL, repository link, stack, and case study are maintained in `src/content/projects/ai-front-desk.mdx`.

## Deployment

This project is configured for Vercel-style deployment (see `vercel.json`).

Typical setup:
1. Push the repository to GitHub
2. Import into Vercel
3. Set build command to `npm run build` and output directory to `dist`
4. Configure required environment variables (contact email settings used by `api/`, see `.env.example`)

## Troubleshooting

- If `vite` is not recognized, install dependencies first (`npm ci`).
- If a fresh install looks corrupted (missing module files), remove `node_modules/` and run `npm ci` again.


## Security

Please report security vulnerabilities privately as described in [SECURITY.md](SECURITY.md).

## License

Copyright (c) 2026 NEXTQUOTES EDGE LTD. All rights reserved. See [LICENSE](LICENSE).
