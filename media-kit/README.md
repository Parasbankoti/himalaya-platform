# Media kit

How photos and documents get from the school's Google Drive onto the website.

```
Google Drive (school's account)  ──monthly──▶  pnpm media:sync  ──▶  apps/web/public/media  ──▶  git push
 staff add photos here                         checks, renames,       what the website shows
                                               shrinks, strips GPS
```

| File | What it is |
|---|---|
| `sync.mjs` | The monthly sync script |
| `HOW-TO-ADD-PHOTOS.md` | Guide for teachers (English + Hindi). Copy it into the Drive folder |
| `templates/about.txt` | Filled in by staff for every event |
| `templates/people.txt` | List of teachers or administrators with their roles |

## 1. Create these folders in Google Drive

Create them in the **school's** Google account, then share the top folder with yourself as an editor.
The names must match exactly (small letters, hyphens), because they mirror the website's folders.

```
Himalaya Website Photos/
├── 00-inbox/                      staff put anything they're unsure about here
├── _templates/                    copy about.txt and people.txt here
├── brand/                         logo files (ask for the original logo, ideally SVG)
├── school/
│   ├── hero/                      one wide photo of the school with the mountains
│   ├── campus/
│   └── facilities/
│       ├── computer-lab/
│       ├── library/
│       ├── science-lab/
│       ├── hostel/
│       └── sports/
├── people/
│   ├── administrators/            photos named after each person + people.txt
│   └── teachers/                  photos named after each person + people.txt
├── classes/
│   └── 2026-27/                   class-6-a.jpg, class-12-b.jpg ...
├── events/
│   └── 2026-27/
│       └── debate-competition/    photos + about.txt (+ files/ for PDFs)
└── documents/
    ├── mandatory-disclosure/      board recognition letters (PDF)
    └── forms/                     admission and other forms (PDF)
```

Also put `HOW-TO-ADD-PHOTOS.md` (or a Google Doc copy of it) in the top folder.

New school year: add `events/2027-28/` and `classes/2027-28/`. The school year runs **April to March**, so an event on 15 January 2027 belongs in `2026-27`.

## 2. Install Google Drive for desktop

Google Drive for desktop shows the Drive as a normal folder (usually `G:\My Drive\...`, or `G:\Shared drives\...` for a shared drive).
Set the "Himalaya Website Photos" folder to **Available offline** so the script can read the photos.

## 3. Monthly update

From the repo root:

```powershell
npx pnpm@10.12.1 media:sync --from "G:\My Drive\Himalaya Website Photos" --dry-run
```

Read the report. Fix anything the staff need to fix, or sort `00-inbox`. Then run it for real:

```powershell
npx pnpm@10.12.1 media:sync --from "G:\My Drive\Himalaya Website Photos"
```

Then check `git status`, commit and push.

## What the script does

| Drive folder | On the website | Processing |
|---|---|---|
| `brand/` | `media/brand/` | Copied as they are |
| `school/**` | `media/school/**` | Photos shrunk to 2400px wide, names cleaned |
| `people/<group>/` | `media/people/<group>/` | Photos shrunk to 800px; `people.txt` becomes `people.json` |
| `classes/<year>/` | `media/classes/<year>/` | Photos shrunk to 2000px |
| `events/<year>/<event>/` | `media/events/<year>/<event>/` | Needs `about.txt` with consent "yes". Photos renumbered `01.jpg`, `02.jpg`... in file-name order and shrunk to 2000px. `about.txt` becomes `event.json`. PDFs go into `files/` |
| `documents/<group>/` | `media/documents/<group>/` | PDFs copied as they are |
| `00-inbox`, `_templates` | not published | Counted in the report |

- **Every photo is re-encoded,** which removes hidden data such as the GPS location where it was taken.
- **Only changed folders are rebuilt.** Each output folder keeps a `.source.json` signature of its Drive folder.
- **Nothing is deleted automatically.** If a folder disappears from Drive, the report lists it, and you remove it by hand if that was intended.
- **Skipped with a warning:** events without `about.txt` or without consent, iPhone HEIC photos, videos, folders with non-English names, and dates that don't match the school-year folder.

## Later

Once the admin panel and AWS storage (S3) exist, staff upload there directly, and the same folder paths are used as S3 keys. The Drive and this script can then be retired.
