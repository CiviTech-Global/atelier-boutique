export type Dept = 'women' | 'men' | 'all';
export type Category = 'ready-to-wear' | 'eveningwear' | 'tailoring' | 'outerwear' | 'shoes' | 'bags' | 'accessories' | 'jewelry' | 'fragrance';
export type Tone = 'Burgundy' | 'Red' | 'Black' | 'Ivory' | 'Camel' | 'Brown' | 'Grey' | 'Navy' | 'Gold' | 'Silver';
export type Material = 'Satin' | 'Wool' | 'Knit' | 'Cotton' | 'Tulle' | 'Velvet' | 'Leather' | 'Metal' | 'Pearl' | 'Scent';

export interface Shot {
  /** Name of the picture in studio/photos.mjs and of its files under /media/p. */
  key: string;
  /** What this view shows, said after the product's name: "worn, from the front". */
  view: string;
}
export interface Finish {
  id: string;
  name: string;
  /** Colour chip shown to shoppers. */
  swatch: string;
  /** Colour family, for filtering. */
  tone: Tone;
  shots: Shot[];
  /** Material colours for the 3D viewer, by material name. */
  model?: Record<string, string>;
}
export interface Option {
  id: string;
  label: string;
  /** List price in cents. The database price wins once the API is connected. */
  price: number;
}
export interface Product {
  id: string;
  name: string;
  dept: Dept;
  category: Category;
  /** One line, for cards and previews. */
  line: string;
  description: string;
  /** Year and month it joined the shop. */
  released: string;
  material: Material;
  /** What the options vary: "Size", or undefined when there is only one. */
  optionName?: string;
  options: Option[];
  finishes: Finish[];
  /** Made in small numbers and not restocked. */
  exclusive?: boolean;
  has3d?: boolean;
  fit: string;
  /** Material and construction, then care. */
  details: [label: string, value: string][];
  care: string;
  goesWith: string[];
}
export interface Collection {
  id: string; name: string; season: string; line: string; text: string;
  /** Pictures from the editorial set, in the order they appear. */
  pictures: { key: string; alt: string }[];
  products: string[];
}
