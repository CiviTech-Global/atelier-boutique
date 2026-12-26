// Turns photographs and studio renders into what the site serves: 3:4 product pictures, editorial pictures, the cover and compressed models.
//   node studio/media.mjs            only what changed since last time
//   node studio/media.mjs --force    everything
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { EDITORIAL, PRODUCT } from './photos.mjs';

const HERE = dirname(fileURLToPath(import.meta.url)), OUT = join(HERE, 'out'), CACHE = join(HERE, '.cache/photos'), WEB = join(HERE, '../apps/web'), MEDIA = join(WEB, 'public/media');
const SOURCES = JSON.parse(readFileSync(join(HERE, 'photos.json'), 'utf8')), force = process.argv.includes('--force');
const stale = (src, dst) => force || !existsSync(dst) || statSync(dst).mtimeMs < statSync(src).mtimeMs;
const pool = async (jobs, n) => { const q = [...jobs]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) await q.shift()(); })); };
for (const d of [CACHE, join(MEDIA, 'p'), join(MEDIA, 'e'), join(WEB, 'public/3d')]) mkdirSync(d, { recursive: true });

// Photographs are not kept in the repository. Fetch any that are missing.
await pool(Object.entries(SOURCES).filter(([k]) => !existsSync(join(CACHE, `${k}.jpg`))).map(([k, s]) => async () => {
  const r = await fetch(s.url); if (!r.ok) throw new Error(`${k}: ${r.status} from ${s.url}`); writeFileSync(join(CACHE, `${k}.jpg`), Buffer.from(await r.arrayBuffer()));
}), 4);

const jobs = [], RATIO = 4 / 3;
async function crop({ file, crop: c, at }) {
  const src = join(CACHE, `${file}.jpg`), { width: W, height: H } = await sharp(src).metadata();
  let w = c ? c[2] * W : Math.min(W, H / RATIO), h = w * RATIO; const [x, y] = c ?? at;
  const left = Math.round(Math.min(Math.max(0, x * W - w / 2), Math.max(0, W - w)));
  if (h <= H) return sharp(src).extract({ left, top: Math.round(Math.min(Math.max(0, y * H - h / 2), H - h)), width: Math.floor(Math.min(w, W)), height: Math.floor(h) });
  const add = Math.ceil((h - H) / 2);                         // plain backdrop above and below, continued from the edge
  return sharp(await sharp(src).extract({ left, top: 0, width: Math.floor(w), height: H }).extend({ top: add, bottom: add, extendWith: 'copy' }).toBuffer());
}
const save = (name, dir, widths, fallback, open) => async () => {
  const img = await (await open()).toBuffer();
  await Promise.all(widths.map((w) => sharp(img).resize(w, null, { withoutEnlargement: true }).avif({ quality: 56, effort: 3 }).toFile(join(MEDIA, dir, `${name}-${w}.avif`))));
  await sharp(img).resize(fallback, null, { withoutEnlargement: true }).jpeg({ quality: 80, mozjpeg: true }).toFile(join(MEDIA, dir, `${name}.jpg`));   // last: its date marks the set as finished
};
for (const [name, spec] of Object.entries(PRODUCT)) if (stale(join(CACHE, `${spec.file}.jpg`), join(MEDIA, 'p', `${name}.jpg`))) jobs.push(save(name, 'p', [400, 800, 1350], 800, () => crop(spec)));

const NAMES = { 'sac-aiguille': 'aiguille' };
const renders = existsSync(OUT) ? readdirSync(OUT).filter((f) => f.endsWith('.png') && !f.startsWith('preview-')) : [];
for (const f of renders.filter((f) => !f.startsWith('scene-'))) {
  let name = f.slice(0, -4).replace('sac-aiguille', NAMES['sac-aiguille']).replace(/^eau-(rouge|ivoire|nuit)-\1-/, 'eau-$1-');
  if (stale(join(OUT, f), join(MEDIA, 'p', `${name}.jpg`))) jobs.push(save(name, 'p', [400, 800, 1350], 800, async () => sharp(join(OUT, f))));
}
for (const [name, { file }] of Object.entries(EDITORIAL)) { const src = join(CACHE, `${file}.jpg`); if (stale(src, join(MEDIA, 'e', `${name}.jpg`))) jobs.push(save(name, 'e', [640, 1200, 1900], 1200, async () => sharp(src))); }
for (const f of renders.filter((f) => f.startsWith('scene-'))) { const name = f.slice(6, -4), src = join(OUT, f); if (stale(src, join(MEDIA, 'e', `${name}.jpg`))) jobs.push(save(name, 'e', [640, 1200, 1900], 1200, async () => sharp(src))); }

// ---------------------------------------------------------------- the cover
// The masthead sits between two copies of one photograph: the whole picture behind, and only the figure in front.
// The wall is a single deep red, so the figure is found by how far each pixel is from that red.
async function cover() {
  const src = join(CACHE, 'u206.jpg'), { width: W, height: H } = await sharp(src).metadata();
  const area = { left: 0, top: Math.round(H * .015), width: W, height: Math.round(H * .66) };
  const photo = await sharp(src).extract(area).toBuffer(), scale = 1500 / area.height, w = Math.round(W * scale), h = 1500;
  const { data } = await sharp(photo).resize(w, h).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const a = Buffer.alloc(w * h), step = (x, lo, hi) => { const t = Math.min(1, Math.max(0, (x - lo) / (hi - lo))); return t * t * (3 - 2 * t); };
  for (let i = 0; i < w * h; i++) {
    const r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2], red = (r - Math.max(g, b)) / Math.max(r, 24);   // about .8 on the wall, near zero on cloth, hair and skin
    a[i] = Math.round(255 * Math.max(1 - step(red, .42, .66), step(g, 58, 92)));
  }
  // Keep the one large shape and drop specks: a pixel survives only where a wide blur agrees that something is there.
  const wide = await sharp(a, { raw: { width: w, height: h, channels: 1 } }).blur(9).toColourspace('b-w').raw().toBuffer();
  for (let i = 0; i < w * h; i++) a[i] = Math.round(a[i] * step(wide[i], 40, 120));
  // Fill what the figure encloses (lips and warm shadows are as red as the wall): seal small gaps, then flood in from the edges.
  const slide = (src, r, pick) => { const go = (s, n, m, ix) => { const o = Buffer.alloc(w * h); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { let v = s[ix(i, j)]; for (let k = -r; k <= r; k++) { const q = i + k; if (q >= 0 && q < n) v = pick(v, s[ix(q, j)]); } o[ix(i, j)] = v; } return o; }; return go(go(src, w, h, (i, j) => j * w + i), h, w, (i, j) => i * w + j); };
  const solid = Buffer.from(a.map((v) => (v > 110 ? 255 : 0))), sealed = slide(slide(solid, 5, Math.max), 5, Math.min), outside = new Uint8Array(w * h), queue = [];
  const visit = (i) => { if (!outside[i] && !sealed[i]) { outside[i] = 1; queue.push(i); } };
  for (let y = 0; y < h; y++) { visit(y * w); visit(y * w + w - 1); } for (let x = 0; x < w; x++) visit(x);
  while (queue.length) { const i = queue.pop(), x = i % w; if (x) visit(i - 1); if (x < w - 1) visit(i + 1); if (i >= w) visit(i - w); if (i < w * (h - 1)) visit(i + w); }
  const inner = slide(Buffer.from(outside.map((o) => (o ? 0 : 255))), 2, Math.min);
  for (let i = 0; i < w * h; i++) a[i] = Math.max(a[i], inner[i]);
  const soft = await sharp(a, { raw: { width: w, height: h, channels: 1 } }).blur(.8).toColourspace('b-w').raw().toBuffer();
  const TOP = 560, tallWall = Buffer.alloc(w * (h + TOP) * 3), tallCut = Buffer.alloc(w * (h + TOP) * 4); let ts = 11; const noise = () => { ts = (ts * 16807) % 2147483647; return (ts / 2147483647 - .5) * 5; };
  for (let y = 0; y < h + TOP; y++) for (let x = 0; x < w; x++) {
    const o = y * w + x, i = (Math.max(0, y - TOP) * w + x) * 3, up = y < TOP;   // above the photo, its top edge is carried upward, blurred sideways and slightly darker
    for (let q = 0; q < 3; q++) { let v = data[i + q]; if (up) { v = 0; for (let k = -20; k <= 20; k += 4) v += data[(Math.floor(TOP - y) % 6 * w + Math.min(w - 1, Math.max(0, x + k))) * 3 + q]; v = v / 11 * (1 - .16 * (TOP - y) / TOP) + noise(); } tallWall[o * 3 + q] = Math.max(0, Math.min(255, v)); tallCut[o * 4 + q] = data[i + q]; }
    tallCut[o * 4 + 3] = up ? 0 : soft[i / 3];
  }
  const tallBack = await sharp(tallWall, { raw: { width: w, height: h + TOP, channels: 3 } }).png().toBuffer(), tallFigure = await sharp(tallCut, { raw: { width: w, height: h + TOP, channels: 4 } }).png().toBuffer();
  const figure = await sharp(data, { raw: { width: w, height: h, channels: 3 } }).joinChannel(soft, { raw: { width: w, height: h, channels: 1 } }).png().toBuffer();

  // Wide version: the wall is carried on to both sides from the colour of each edge, row by row, with a little grain.
  const CW = 2600, at = Math.round(CW * .64 - w / 2), wall = Buffer.alloc(CW * h * 3);
  const edge = (x0) => { const rows = []; for (let y = 0; y < h; y++) { const s = [0, 0, 0]; let n = 0; for (let yy = Math.max(0, y - 14); yy <= Math.min(h - 1, y + 14); yy += 2) for (let x = x0; x < x0 + 16; x += 2) { const i = (yy * w + x) * 3; s[0] += data[i]; s[1] += data[i + 1]; s[2] += data[i + 2]; n++; } rows.push(s.map((v) => v / n)); } return rows; };
  const L = edge(2), R = edge(w - 18); let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 - .5; };
  for (let y = 0; y < h; y++) for (let x = 0; x < CW; x++) {
    const right = x > at + w / 2, c = right ? R[y] : L[y], far = right ? (x - at - w) / (CW - at - w) : (at - x) / at, k = 1 - .22 * Math.max(0, far), g = rnd() * 5, i = (y * CW + x) * 3;
    for (let q = 0; q < 3; q++) wall[i + q] = Math.max(0, Math.min(255, c[q] * k + g));
  }
  // Feather the photograph into the painted wall.
  const mask = Buffer.alloc(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) mask[y * w + x] = Math.round(255 * step(Math.min(x, w - 1 - x), 0, 70));
  const feathered = await sharp(data, { raw: { width: w, height: h, channels: 3 } }).joinChannel(mask, { raw: { width: w, height: h, channels: 1 } }).png().toBuffer();
  const wideBack = await sharp(wall, { raw: { width: CW, height: h, channels: 3 } }).composite([{ input: feathered, left: at, top: 0 }]).png().toBuffer();
  const wideFigure = await sharp({ create: { width: CW, height: h, channels: 4, background: { r: 60, g: 5, b: 16, alpha: 0 } } }).composite([{ input: figure, left: at, top: 0 }]).png().toBuffer();
  const out = (n) => join(MEDIA, 'e', n), done = [];
  for (const [name, b, f, widths] of [['cover-wide', wideBack, wideFigure, [1300, 1900, 2600]], ['cover-tall', tallBack, tallFigure, [600, 1000]]]) for (const width of widths) {
    done.push(sharp(b).resize(width).avif({ quality: 58, effort: 4 }).toFile(out(`${name}-${width}.avif`)), sharp(f).resize(width).avif({ quality: 58, effort: 4 }).toFile(out(`${name}-figure-${width}.avif`)));
  }
  done.push(sharp(wideBack).resize(1900).jpeg({ quality: 80, mozjpeg: true }).toFile(out('cover-wide.jpg')), sharp(wideFigure).resize(1900).webp({ quality: 82 }).toFile(out('cover-wide-figure.webp')), sharp(tallBack).resize(1000).jpeg({ quality: 80 }).toFile(out('cover-tall.jpg')), sharp(tallFigure).resize(1000).webp({ quality: 82 }).toFile(out('cover-tall-figure.webp')));
  done.push(sharp(wideBack).extract({ left: 500, top: 40, width: 2000, height: 1050 }).resize(1200, 630).jpeg({ quality: 84, mozjpeg: true }).toFile(join(WEB, 'public/share.jpg')));
  await Promise.all(done);
}
if (stale(join(CACHE, 'u206.jpg'), join(MEDIA, 'e/cover-wide.jpg'))) jobs.push(cover);

// ---------------------------------------------------------------- 3D: weld, quantise and pack
const glb = join(OUT, 'glb'), models = existsSync(glb) ? readdirSync(glb).filter((f) => stale(join(glb, f), join(WEB, 'public/3d', f))) : [];
if (models.length) {
  const [{ NodeIO }, { ALL_EXTENSIONS }, { dedup, meshopt, prune, weld }, { MeshoptDecoder, MeshoptEncoder }] = await Promise.all([import('@gltf-transform/core'), import('@gltf-transform/extensions'), import('@gltf-transform/functions'), import('meshoptimizer')]);
  await MeshoptEncoder.ready;
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
  for (const f of models) jobs.push(async () => { const d = await io.read(join(glb, f)); await d.transform(dedup(), weld(), prune(), meshopt({ encoder: MeshoptEncoder, level: 'high' })); await io.write(join(WEB, 'public/3d', f), d); });
}
await pool(jobs, 4);

// The size of every editorial picture, so pages can reserve the space, and the credits page.
const sizes = {};
for (const f of readdirSync(join(MEDIA, 'e')).filter((f) => f.endsWith('.jpg'))) { const m = await sharp(join(MEDIA, 'e', f)).metadata(); sizes[f.slice(0, -4)] = [m.width, m.height]; }
writeFileSync(join(WEB, 'src/lib/pictures.json'), JSON.stringify(sizes) + '\n');
const people = [...new Map(Object.values(SOURCES).filter((s) => s.from === 'Unsplash').map((s) => [s.by, { by: s.by, page: s.page }])).values()].sort((a, b) => a.by.localeCompare(b.by));
writeFileSync(join(WEB, 'src/lib/credits.json'), JSON.stringify(people) + '\n');
console.log(`${jobs.length} jobs done`);
