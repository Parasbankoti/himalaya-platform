#!/usr/bin/env node
// Monthly media sync: copies the school's Google Drive folder into the website.
//
//   pnpm media:sync --from "G:\My Drive\Himalaya Website Photos"
//   pnpm media:sync --from "..." --dry-run     (show what would change, write nothing)
//
// What it does, folder by folder:
//   brand/                  copied as they are (logo files)
//   school/**               photos shrunk to 2400px wide, names cleaned
//   people/<group>/         photos shrunk to 800px; people.txt -> people.json
//   classes/<year>/         photos shrunk to 2000px, names cleaned
//   events/<year>/<event>/  needs about.txt; photos renumbered 01.jpg, 02.jpg...;
//                           shrunk to 2000px; about.txt -> event.json; files/ copied
//   documents/<group>/      PDFs copied as they are
//   00-inbox, _templates    skipped (sorted by hand)
//
// Every photo is re-encoded, which removes its hidden metadata, including GPS location.
// A folder is only rebuilt when something in it changed in Drive.
// Nothing is ever deleted from the website just because it disappeared from Drive;
// such folders are listed in the report instead.

import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync, copyFileSync } from 'node:fs';
import { basename, dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const here = dirname(fileURLToPath(import.meta.url));

// ---------- arguments ----------
const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const FROM = opt('--from');
const TO = resolve(opt('--to') ?? join(here, '..', 'apps', 'web', 'public', 'media'));
const DRY = args.includes('--dry-run');
if (!FROM || !existsSync(FROM)) {
  console.error('Give the Drive folder with --from "<path>". Example:');
  console.error('  pnpm media:sync --from "G:\\My Drive\\Himalaya Website Photos"');
  process.exit(1);
}

// ---------- helpers ----------
const IMAGE = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const DOC = new Set(['.pdf']);
const UNSUPPORTED_IMAGE = new Set(['.heic', '.heif']);
const VIDEO = new Set(['.mp4', '.mov', '.avi', '.3gp', '.mkv']);
const SIGNATURE = '.source.json';

const report = { updated: [], unchanged: 0, photos: 0, files: 0, warnings: [], inbox: 0, removedFromDrive: [] };
const warn = (where, msg) => report.warnings.push(`${where}: ${msg}`);

const slug = (name) =>
  name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const naturalSort = (a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });

const entries = (dir) =>
  readdirSync(dir, { withFileTypes: true })
    .filter((e) => !e.name.startsWith('.') && e.name !== 'desktop.ini' && e.name !== 'Thumbs.db')
    .sort((a, b) => naturalSort(a.name, b.name));

const filesIn = (dir) => entries(dir).filter((e) => e.isFile()).map((e) => e.name);
const dirsIn = (dir) => entries(dir).filter((e) => e.isDirectory()).map((e) => e.name);

// A signature of everything in a source folder (names, sizes, dates, and text file contents).
function signatureOf(dir) {
  const h = createHash('sha1');
  const walk = (d) => {
    for (const e of entries(d)) {
      const p = join(d, e.name);
      if (e.isDirectory()) walk(p);
      else {
        const s = statSync(p);
        h.update(`${relative(dir, p)}|${s.size}|${Math.round(s.mtimeMs)}\n`);
        if (e.name.endsWith('.txt')) h.update(readFileSync(p));
      }
    }
  };
  walk(dir);
  return h.digest('hex');
}

function unchanged(outDir, sig) {
  const f = join(outDir, SIGNATURE);
  return existsSync(f) && JSON.parse(readFileSync(f, 'utf8')).signature === sig;
}

function resetOutDir(outDir) {
  if (DRY) return;
  if (existsSync(outDir)) {
    for (const name of readdirSync(outDir)) {
      if (name === '.gitkeep') continue;
      const p = join(outDir, name);
      // Keep sub-folders that are synced on their own (e.g. events inside a year).
      if (statSync(p).isDirectory() && name !== 'files') continue;
      rmSync(p, { recursive: true, force: true });
    }
  }
  mkdirSync(outDir, { recursive: true });
}

function markDone(outDir, sig, rel) {
  if (!DRY) writeFileSync(join(outDir, SIGNATURE), JSON.stringify({ signature: sig, syncedAt: new Date().toISOString() }, null, 2));
  report.updated.push(rel);
}

async function writePhoto(src, dest, width) {
  report.photos++;
  if (DRY) return;
  await sharp(src, { failOn: 'none' })
    .rotate() // apply the phone's orientation before metadata is dropped
    .resize({ width, withoutEnlargement: true })
    .jpeg({ quality: 80, mozjpeg: true })
    .toFile(dest); // sharp drops EXIF (including GPS) unless told to keep it
}

function copyFile(src, dest) {
  report.files++;
  if (!DRY) copyFileSync(src, dest);
}

function checkFolderName(name, where) {
  const s = slug(name);
  if (!s) {
    warn(where, `folder "${name}" needs an English name (small letters and hyphens); skipped`);
    return null;
  }
  if (s !== name) warn(where, `folder "${name}" will appear on the website as "${s}"`);
  return s;
}

// Sort the files of one folder into photos, documents and problems.
function classify(dir, where) {
  const photos = [];
  const docs = [];
  for (const f of filesIn(dir)) {
    const ext = extname(f).toLowerCase();
    if (IMAGE.has(ext)) photos.push(f);
    else if (DOC.has(ext)) docs.push(f);
    else if (UNSUPPORTED_IMAGE.has(ext)) warn(where, `"${f}" is an iPhone HEIC photo; export it as JPG`);
    else if (VIDEO.has(ext)) warn(where, `"${f}" is a video; videos go on YouTube, not the website`);
    else if (!f.endsWith('.txt')) warn(where, `"${f}" is not a photo or PDF; skipped`);
  }
  return { photos, docs };
}

// Photos named after their content keep that name (cleaned); duplicates get -2, -3.
async function syncPlainPhotos(src, out, width, where) {
  const { photos, docs } = classify(src, where);
  const used = new Set();
  for (const f of photos) {
    let name = slug(basename(f, extname(f))) || 'photo';
    let n = name;
    for (let i = 2; used.has(n); i++) n = `${name}-${i}`;
    used.add(n);
    await writePhoto(join(src, f), join(out, `${n}.jpg`), width);
  }
  for (const f of docs) copyFile(join(src, f), join(out, `${slug(basename(f, extname(f)))}.pdf`));
}

// ---------- about.txt and people.txt ----------
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

function parseDate(raw) {
  const s = raw.trim().toLowerCase().replace(/,/g, ' ').replace(/\s+/g, ' ');
  let y, m, d;
  let r;
  if ((r = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/))) [, y, m, d] = r.map(Number);
  else if ((r = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/))) [, d, m, y] = r.map(Number); // Indian order: day first
  else if ((r = s.match(/^(\d{1,2})(?:st|nd|rd|th)? ([a-z]+) (\d{4})$/))) {
    d = Number(r[1]);
    m = MONTHS.indexOf(r[2].slice(0, 3)) + 1;
    y = Number(r[3]);
  } else if ((r = s.match(/^([a-z]+) (\d{1,2})(?:st|nd|rd|th)? (\d{4})$/))) {
    m = MONTHS.indexOf(r[1].slice(0, 3)) + 1;
    d = Number(r[2]);
    y = Number(r[3]);
  }
  if (!y || !m || !d || m < 1 || m > 12 || d < 1 || d > 31) return null;
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCDate() !== d) return null;
  return date.toISOString().slice(0, 10);
}

// School year runs April to March: 9 Sep 2026 -> "2026-27", 15 Jan 2027 -> "2026-27".
export function schoolYearOf(isoDate) {
  const [y, m] = isoDate.split('-').map(Number);
  const start = m >= 4 ? y : y - 1;
  return `${start}-${String((start + 1) % 100).padStart(2, '0')}`;
}

function readKeyValues(file) {
  const values = {};
  const captions = {};
  for (const line of readFileSync(file, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const i = line.indexOf(':');
    if (i < 0) continue;
    const key = line.slice(0, i).trim().toLowerCase();
    const value = line.slice(i + 1).trim();
    if (key === 'caption') {
      const [photo, ...rest] = value.split('|');
      if (photo && rest.length) captions[photo.trim().toLowerCase()] = rest.join('|').trim();
    } else values[key] = value;
  }
  return { values, captions };
}

// ---------- sections ----------
async function syncEvent(yearDir, yearSlug, eventName) {
  const where = `events/${yearSlug}/${eventName}`;
  const eventSlug = checkFolderName(eventName, `events/${yearSlug}`);
  if (!eventSlug) return;
  const src = join(yearDir, eventName);
  const out = join(TO, 'events', yearSlug, eventSlug);
  const aboutFile = filesIn(src).find((f) => f.toLowerCase() === 'about.txt');
  if (!aboutFile) return warn(where, 'no about.txt; skipped until it is added');

  const sig = signatureOf(src);
  if (unchanged(out, sig)) return report.unchanged++;

  const { values: v, captions } = readKeyValues(join(src, aboutFile));
  const consent = (v['photos may be shown online'] || '').toLowerCase();
  if (!['yes', 'हाँ', 'हां', 'ha', 'haan'].includes(consent))
    return warn(where, 'about.txt does not say "Photos may be shown online: yes"; skipped');
  if (!v.title) return warn(where, 'about.txt has no Title; skipped');
  const date = v.date ? parseDate(v.date) : null;
  if (!date) return warn(where, `about.txt date "${v.date || ''}" not understood; use e.g. "9 September 2026"; skipped`);
  if (schoolYearOf(date) !== yearSlug)
    warn(where, `date ${date} belongs to school year ${schoolYearOf(date)}, but the folder is in ${yearSlug}`);

  const { photos, docs } = classify(src, where);
  if (!photos.length) warn(where, 'no photos yet');
  resetOutDir(out);

  const photoEntries = [];
  for (const [i, f] of photos.entries()) {
    const name = `${String(i + 1).padStart(2, '0')}.jpg`;
    await writePhoto(join(src, f), join(out, name), 2000);
    photoEntries.push({ file: name, caption: captions[f.toLowerCase()] || '' });
  }
  for (const c of Object.keys(captions))
    if (!photos.some((f) => f.toLowerCase() === c)) warn(where, `caption given for "${c}", but there is no such photo`);

  const fileEntries = [];
  const filesDir = dirsIn(src).find((d) => d.toLowerCase() === 'files');
  for (const f of [...docs.map((d) => ({ dir: src, f: d })), ...(filesDir ? classify(join(src, filesDir), `${where}/files`).docs.map((d) => ({ dir: join(src, filesDir), f: d })) : [])]) {
    const name = `${slug(basename(f.f, extname(f.f)))}.pdf`;
    if (!DRY) mkdirSync(join(out, 'files'), { recursive: true });
    copyFile(join(f.dir, f.f), join(out, 'files', name));
    const size = statSync(join(f.dir, f.f)).size;
    if (size > 5 * 1048576) warn(where, `"${f.f}" is ${(size / 1048576).toFixed(1)} MB; parents on mobile data will struggle to open it`);
    fileEntries.push({ file: `files/${name}`, label: basename(f.f, extname(f.f)), bytes: size });
  }

  const event = {
    slug: eventSlug,
    schoolYear: yearSlug,
    date,
    series: v.series || null,
    title: { en: v.title, hi: v['title (hindi)'] || null },
    summary: { en: v.summary || null, hi: v['summary (hindi)'] || null },
    photographer: v.photographer || null,
    cover: photoEntries[0]?.file ?? null,
    photos: photoEntries,
    files: fileEntries,
  };
  if (!DRY) writeFileSync(join(out, 'event.json'), JSON.stringify(event, null, 2) + '\n');
  markDone(out, sig, where);
}

async function syncEvents(src) {
  for (const year of dirsIn(src)) {
    if (!/^\d{4}-\d{2}$/.test(year)) {
      warn('events', `"${year}" is not a school year folder like "2026-27"; skipped`);
      continue;
    }
    for (const ev of dirsIn(join(src, year))) await syncEvent(join(src, year), year, ev);
    for (const f of filesIn(join(src, year))) warn(`events/${year}`, `"${f}" is loose; put it inside an event folder`);
  }
}

async function syncPeople(src) {
  for (const group of dirsIn(src)) {
    const g = checkFolderName(group, 'people');
    if (!g) continue;
    const dir = join(src, group);
    const out = join(TO, 'people', g);
    const sig = signatureOf(dir);
    if (unchanged(out, sig)) {
      report.unchanged++;
      continue;
    }
    resetOutDir(out);
    await syncPlainPhotos(dir, out, 800, `people/${group}`);
    const listFile = filesIn(dir).find((f) => f.toLowerCase() === 'people.txt');
    if (listFile) {
      const photos = new Set(classify(dir, `people/${group}`).photos.map((f) => slug(basename(f, extname(f)))));
      const people = [];
      for (const line of readFileSync(join(dir, listFile), 'utf8').split(/\r?\n/)) {
        if (!line.trim() || line.trim().startsWith('#')) continue;
        const [name, role = '', subject = ''] = line.split('|').map((s) => s.trim());
        if (!name) continue;
        const photo = photos.has(slug(name)) ? `${slug(name)}.jpg` : null;
        if (!photo) warn(`people/${group}`, `no photo named "${name}"`);
        people.push({ name, role, subject: subject || null, photo });
      }
      if (!DRY) writeFileSync(join(out, 'people.json'), JSON.stringify(people, null, 2) + '\n');
    }
    markDone(out, sig, `people/${group}`);
  }
}

// school/, classes/, documents/: every folder holding files is synced on its own.
async function syncTree(srcRoot, section, width, docsOnly = false) {
  const walk = async (dir, relParts) => {
    const rel = [section, ...relParts].join('/');
    const out = join(TO, section, ...relParts);
    const hasFiles = filesIn(dir).length > 0;
    if (hasFiles) {
      // Signature covers only this folder's own files, not its sub-folders.
      const h = createHash('sha1');
      for (const f of filesIn(dir)) {
        const s = statSync(join(dir, f));
        h.update(`${f}|${s.size}|${Math.round(s.mtimeMs)}\n`);
      }
      const sig = h.digest('hex');
      if (unchanged(out, sig)) report.unchanged++;
      else {
        resetOutDir(out);
        if (docsOnly) {
          const { photos, docs } = classify(dir, rel);
          for (const f of docs) copyFile(join(dir, f), join(out, `${slug(basename(f, extname(f)))}.pdf`));
          if (photos.length) warn(rel, 'photos found in documents; only PDFs are copied');
        } else await syncPlainPhotos(dir, out, width, rel);
        markDone(out, sig, rel);
      }
    }
    for (const sub of dirsIn(dir)) {
      const s = checkFolderName(sub, rel);
      if (s) await walk(join(dir, sub), [...relParts, s]);
    }
  };
  await walk(srcRoot, []);
}

async function syncBrand(src) {
  const out = join(TO, 'brand');
  const sig = signatureOf(src);
  if (unchanged(out, sig)) return report.unchanged++;
  if (!DRY) mkdirSync(out, { recursive: true });
  for (const f of filesIn(src)) {
    const ext = extname(f).toLowerCase();
    if (['.png', '.svg', '.jpg', '.jpeg', '.webp', '.ico'].includes(ext)) copyFile(join(src, f), join(out, `${slug(basename(f, ext))}${ext}`));
    else warn('brand', `"${f}" skipped`);
  }
  markDone(out, sig, 'brand');
}

// Folders that exist on the website but are gone from Drive (never deleted automatically).
function findRemoved() {
  const walk = (outDir, srcDir, rel) => {
    if (!existsSync(outDir)) return;
    for (const e of readdirSync(outDir, { withFileTypes: true })) {
      if (!e.isDirectory() || e.name === 'files') continue;
      const srcMatch = srcDir && existsSync(srcDir) ? dirsIn(srcDir).find((d) => slug(d) === e.name || d === e.name) : null;
      const r = `${rel}/${e.name}`;
      if (!srcMatch && existsSync(join(outDir, e.name, SIGNATURE))) report.removedFromDrive.push(r);
      walk(join(outDir, e.name), srcMatch ? join(srcDir, srcMatch) : null, r);
    }
  };
  for (const top of ['events', 'people', 'school', 'classes', 'documents'])
    walk(join(TO, top), dirsIn(FROM).includes(top) ? join(FROM, top) : null, top);
}

// ---------- run ----------
const sections = {
  brand: (p) => syncBrand(p),
  school: (p) => syncTree(p, 'school', 2400),
  people: (p) => syncPeople(p),
  classes: (p) => syncTree(p, 'classes', 2000),
  events: (p) => syncEvents(p),
  documents: (p) => syncTree(p, 'documents', 0, true),
};

console.log(`${DRY ? 'DRY RUN, nothing written. ' : ''}From: ${FROM}`);
console.log(`To:   ${TO}\n`);

for (const top of dirsIn(FROM)) {
  const p = join(FROM, top);
  if (top === '00-inbox') {
    const count = (d) => entries(d).reduce((n, e) => n + (e.isDirectory() ? count(join(d, e.name)) : 1), 0);
    report.inbox = count(p);
  } else if (top.startsWith('_')) continue;
  else if (sections[top]) await sections[top](p);
  else warn('top level', `"${top}" is not one of: ${Object.keys(sections).join(', ')}, 00-inbox, _templates`);
}
findRemoved();

console.log(`Updated folders (${report.updated.length}):`);
for (const u of report.updated) console.log(`  + ${u}`);
console.log(`Unchanged folders: ${report.unchanged}`);
console.log(`Photos processed: ${report.photos}, files copied: ${report.files}`);
if (report.inbox) console.log(`\n00-inbox has ${report.inbox} file(s) waiting to be sorted.`);
if (report.removedFromDrive.length) {
  console.log(`\nOn the website but no longer in Drive (not deleted, check by hand):`);
  for (const r of report.removedFromDrive) console.log(`  ? ${r}`);
}
if (report.warnings.length) {
  console.log(`\nWarnings (${report.warnings.length}):`);
  for (const w of report.warnings) console.log(`  ! ${w}`);
}
console.log(DRY ? '\nDry run finished. Run again without --dry-run to write.' : '\nDone. Review with "git status", then commit and push.');
