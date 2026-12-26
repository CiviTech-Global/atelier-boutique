import { CATEGORIES, products, skuOf, type Category, type Material, type Product, type Tone } from '@rouge/shared';
import type { Live } from './api';

export type Sort = 'featured' | 'newest' | 'price-up' | 'price-down' | 'popular';
export interface Filters { q: string; category: Category | ''; dept: '' | 'women' | 'men'; tones: Tone[]; materials: Material[]; sizes: string[]; min: number | null; max: number | null; exclusive: boolean; inStock: boolean; sort: Sort }
export const NO_FILTERS: Filters = { q: '', category: '', dept: '', tones: [], materials: [], sizes: [], min: null, max: null, exclusive: false, inStock: false, sort: 'featured' };
export const TONES: Tone[] = ['Burgundy', 'Red', 'Black', 'Ivory', 'Camel', 'Brown', 'Grey', 'Navy', 'Gold', 'Silver'];
export const MATERIALS: Material[] = ['Satin', 'Wool', 'Knit', 'Cotton', 'Tulle', 'Velvet', 'Leather', 'Metal', 'Pearl', 'Scent'];

const SORTS: Sort[] = ['featured', 'newest', 'price-up', 'price-down', 'popular'];
const num = (v: string | null) => (v && /^\d{1,6}$/.test(v) ? Number(v) : null);

export function readFilters(p: URLSearchParams): Filters {
  const pick = <T extends string>(k: string, all: readonly T[], d: T) => (all.includes(p.get(k) as T) ? (p.get(k) as T) : d);
  const many = <T extends string>(k: string, all: readonly T[]) => (p.get(k) ?? '').split(',').filter((x): x is T => all.includes(x as T));
  return {
    q: (p.get('q') ?? '').slice(0, 80), category: pick('category', ['', ...CATEGORIES.map((c) => c.id)] as const, ''), dept: pick('for', ['', 'women', 'men'] as const, ''),
    tones: many('colour', TONES), materials: many('material', MATERIALS), sizes: (p.get('size') ?? '').split(',').filter((s) => /^[0-9a-z]{1,3}$/.test(s)).slice(0, 12),
    min: num(p.get('min')), max: num(p.get('max')), exclusive: p.has('exclusive'), inStock: p.has('stock'), sort: pick('sort', SORTS, 'featured'),
  };
}
export function writeFilters(f: Filters) {
  const p = new URLSearchParams();
  if (f.q) p.set('q', f.q); if (f.category) p.set('category', f.category); if (f.dept) p.set('for', f.dept);
  if (f.tones.length) p.set('colour', f.tones.join(',')); if (f.materials.length) p.set('material', f.materials.join(',')); if (f.sizes.length) p.set('size', f.sizes.join(','));
  if (f.min !== null) p.set('min', String(f.min)); if (f.max !== null) p.set('max', String(f.max));
  if (f.exclusive) p.set('exclusive', '1'); if (f.inStock) p.set('stock', '1'); if (f.sort !== 'featured') p.set('sort', f.sort);
  return p.toString().replaceAll('%2C', ',');
}

export const fromPrice = (p: Product, live: Live | null) => Math.min(...p.options.flatMap((o) => p.finishes.map((f) => live?.variants[skuOf(p.id, f.id, o.id)]?.[0] ?? o.price)));
const has = (p: Product, live: Live, sizes: string[]) => p.options.some((o) => (!sizes.length || sizes.includes(o.id)) && p.finishes.some((f) => (live.variants[skuOf(p.id, f.id, o.id)]?.[1] ?? 0) > 0));
export const inStock = (p: Product, live: Live) => has(p, live, []);

// Accents are folded, so "sirene" finds the Sirène gown.
const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/['’]s\b/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const SYNONYMS: Record<string, string> = { jumper: 'knit', sweater: 'knit', pullover: 'knit', turtleneck: 'rollneck', polo: 'rollneck', heels: 'pump', stilettos: 'stiletto', perfume: 'fragrance', parfum: 'fragrance', scent: 'fragrance', cologne: 'fragrance', handbag: 'bags', purse: 'bags', earrings: 'hoops', earring: 'hoops', bracelet: 'cuff', bangle: 'cuff', jewellery: 'jewelry', tuxedo: 'smoking', trousers: 'trouser', pants: 'trouser', maroon: 'burgundy', wine: 'burgundy', bordeaux: 'burgundy', beige: 'camel', cream: 'ivory', white: 'ivory', hat: 'beret', shoe: 'shoes', woman: 'women', man: 'men', ladies: 'women', jackets: 'jacket' };
const EXTRA: Partial<Record<Category, string>> = { eveningwear: 'evening dress gown', tailoring: 'suit blazer jacket', outerwear: 'coat overcoat', 'ready-to-wear': 'clothes', jewelry: 'jewellery', shoes: 'footwear', bags: 'handbag' };
const INDEX = products.map((p, rank) => ({
  p, rank, name: norm(p.name).split(' '), kind: norm(`${p.category} ${CATEGORIES.find((c) => c.id === p.category)!.name} ${EXTRA[p.category] ?? ''} ${p.dept === 'all' ? 'women men' : p.dept}`).split(' '),
  look: norm([p.material, ...p.finishes.flatMap((f) => [f.name, f.tone])].join(' ')).split(' '), rest: norm([p.line, p.description, ...p.details.flat()].join(' ')).split(' '),
}));

/** Small slips are fine: true when b can be reached from a with one edit. */
export function near(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1 || Math.min(a.length, b.length) < 4) return false;
  let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++;
  const [x, y] = [a.slice(i), b.slice(i)];
  return x.slice(1) === y.slice(1) || x === y.slice(1) || x.slice(1) === y || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}
const same = (n: string, w: string) => n === w || w === `${n}s` || w === `${n}es` || n === `${w}s`;
export function search(q: string): Product[] {
  const words = norm(q).split(' ').filter(Boolean).map((w) => SYNONYMS[w] ?? w);
  if (!words.length) return [];
  const all = INDEX.map((x) => {
    let score = 0;
    for (const w of words) {
      const s = x.name.some((n) => same(n, w)) ? 12 : x.name.some((n) => n.startsWith(w)) ? 9 : x.kind.some((k) => same(k, w)) ? 8 : x.look.some((k) => same(k, w)) ? 7 : w.length > 2 && [...x.kind, ...x.look].some((k) => k.startsWith(w)) ? 6
        : x.name.some((n) => near(n, w)) ? 5 : [...x.kind, ...x.look].some((n) => near(n, w)) ? 4 : w.length > 2 && x.rest.some((n) => n.startsWith(w) || same(n, w)) ? 2 : 0;
      if (!s) return { ...x, score: 0 };       // every word has to match something
      score += s;
    }
    return { ...x, score };
  });
  return all.filter((x) => x.score).sort((a, b) => b.score - a.score || a.rank - b.rank).map((x) => x.p);
}

export function browse(f: Filters, live: Live | null, within: (p: Product) => boolean = () => true): Product[] {
  const list = (f.q ? search(f.q) : [...products]).filter((p) => {
    const price = fromPrice(p, live) / 100;
    return within(p) && (!f.category || p.category === f.category) && (!f.dept || p.dept === 'all' || p.dept === f.dept)
      && (!f.tones.length || p.finishes.some((x) => f.tones.includes(x.tone))) && (!f.materials.length || f.materials.includes(p.material)) && (!f.sizes.length || p.options.some((o) => f.sizes.includes(o.id)))
      && (f.min === null || price >= f.min) && (f.max === null || price <= f.max) && (!f.exclusive || !!p.exclusive) && (!f.inStock || !live || has(p, live, f.sizes));
  });
  const by: Record<Sort, ((a: Product, b: Product) => number) | null> = {
    featured: null, newest: (a, b) => b.released.localeCompare(a.released), 'price-up': (a, b) => fromPrice(a, live) - fromPrice(b, live), 'price-down': (a, b) => fromPrice(b, live) - fromPrice(a, live),
    popular: (a, b) => (live?.sold[b.id] ?? 0) - (live?.sold[a.id] ?? 0),
  };
  return by[f.sort] ? list.sort(by[f.sort]!) : list;
}
