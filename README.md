# Himalaya platform

Website, admin panel and API for KMSB Himalaya Inter College, Chaukori.

| Folder | What it is | Status |
|---|---|---|
| `apps/web` | Public website (Next.js 16, Tailwind 4), based on [TailNext](https://github.com/arthelokyo/tailnext) (MIT) | Set up with school palette and fonts; page content is still the template demo |
| `apps/admin` | Staff admin panel (React + Vite) | Not started |
| `apps/api` | API (NestJS, modular monolith) | Not started |
| `packages/shared` | Shared types and Zod validation | Not started |
| `media-kit` | Monthly photo sync from the school's Google Drive, plus staff guide and templates | Ready; see media-kit/README.md |
| `apps/web/public/media` | Photos and documents shown on the site (written by the sync) | Folders created; only the logo so far |

## Run locally

```powershell
npx pnpm@10 install
npx pnpm@10 --filter @himalaya/web dev
```

Then open http://localhost:3000.

## Design tokens

Defined in `apps/web/src/assets/styles/base.css`, taken from the school logo:

| Token | Hex | Use |
|---|---|---|
| `shield` (700) | #2B3D55 | Headings, main text, header, footer |
| `ribbon` | #6AAF3D | Decoration only |
| `primary` (600, "pine") | #3F7D26 | Buttons and links |
| `snow` | #F7F9FA | Page background |
| `ridge` | #DCE3EA | Borders, quiet backgrounds |

Fonts: Baloo 2 (headings) and Mukta (body), both with Devanagari.
