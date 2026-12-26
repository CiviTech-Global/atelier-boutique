import { describe, expect, it } from 'vitest';
import { editById } from '@rouge/shared';
import { browse, near, NO_FILTERS, readFilters, search, writeFilters } from '../src/lib/browse';

const ids = (q: string) => search(q).map((p) => p.id);
describe('search', () => {
  it('puts the obvious answer first', () => {
    expect(ids('minuit')[0]).toBe('minuit-dress'); expect(ids('sac aiguille')[0]).toBe('sac-aiguille'); expect(ids('red beret')[0]).toBe('beret'); expect(ids('trench')[0]).toBe('pluie-trench');
  });
  it('folds accents, both ways', () => { expect(ids('sirene')[0]).toBe('sirene-gown'); expect(ids('Sirène')[0]).toBe('sirene-gown'); });
  it('understands everyday words and slips', () => {
    expect(ids('perfume').sort()).toEqual(['eau-ivoire', 'eau-nuit', 'eau-rouge']); expect(ids('heels')).toContain('rouge-pump'); expect(ids('sweater')).toContain('mohair-knit'); expect(ids('handbag')).toContain('sac-aiguille');
    expect(ids('burgndy dress')).toContain('colonne-dress'); expect(ids('dresses')).toContain('velours-dress'); expect(ids('earrings')[0]).toBe('fil-hoops');
  });
  it('keeps men and women apart', () => {
    expect(search('men’s coat').length).toBeGreaterThan(3); expect(search('men’s coat').every((p) => p.dept !== 'women')).toBe(true); expect(search('womens coat').every((p) => p.dept !== 'men')).toBe(true);
  });
  it('returns nothing for nonsense, and never throws', () => { for (const q of ['zzzz', '', '   ', '(((', '\\', 'coat zzzz']) expect(ids(q)).toEqual([]); });
  it('allows one slip only', () => { expect(near('velvet', 'velevt')).toBe(true); expect(near('velvet', 'vlevte')).toBe(false); expect(near('fil', 'fol')).toBe(false); });
});
describe('filters', () => {
  it('survive a trip through the address bar', () => {
    const f = { ...NO_FILTERS, q: 'long', category: 'outerwear' as const, dept: 'men' as const, tones: ['Camel' as const, 'Grey' as const], materials: ['Wool' as const], sizes: ['48', '50'], min: 200, max: 2000, exclusive: true, inStock: true, sort: 'price-up' as const };
    expect(readFilters(new URLSearchParams(writeFilters(f)))).toEqual(f); expect(writeFilters(NO_FILTERS)).toBe('');
  });
  it('ignore tampering', () => expect(readFilters(new URLSearchParams('category=x&colour=Puce,Red&min=-5&sort=drop&for=dogs&size=<b>,38'))).toEqual({ ...NO_FILTERS, tones: ['Red'], sizes: ['38'] }));
  it('narrow and sort within a page', () => {
    const men = browse({ ...NO_FILTERS, category: 'outerwear', sort: 'price-up' }, null, editById('men')!.has), cost = men.map((p) => p.options[0]!.price);
    expect(men).toHaveLength(5); expect(cost).toEqual([...cost].sort((a, b) => a - b));
    expect(browse({ ...NO_FILTERS, tones: ['Burgundy'], sizes: ['36'] }, null).every((p) => p.options.some((o) => o.id === '36'))).toBe(true);
    expect(browse({ ...NO_FILTERS, sort: 'newest' }, null)[0]!.released).toBe('2026-12');
  });
  it('use live prices and stock when there are any', () => {
    const live = { variants: { 'beret.red.one': [100, 0] as [number, number], 'tan-gloves.camel.m': [26000, 2] as [number, number] }, ratings: {}, sold: {} };
    expect(browse({ ...NO_FILTERS, category: 'accessories', inStock: true }, live).map((p) => p.id)).toEqual(['tan-gloves']);
    expect(browse({ ...NO_FILTERS, category: 'accessories', inStock: true, sizes: ['s'] }, live)).toEqual([]);
    expect(browse({ ...NO_FILTERS, sort: 'price-up' }, live)[0]!.id).toBe('beret');
  });
});
