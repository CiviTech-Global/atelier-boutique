import localFont from 'next/font/local';
// Files come from the @fontsource-variable packages. Next preloads them and sizes the fallback to match, so text doesn't jump.
export const imbue = localFont({ src: '../../../../node_modules/@fontsource-variable/imbue/files/imbue-latin-standard-normal.woff2', weight: '100 900', variable: '--imbue', adjustFontFallback: 'Times New Roman' });
export const playfair = localFont({ src: [{ path: '../../../../node_modules/@fontsource-variable/playfair/files/playfair-latin-standard-normal.woff2', style: 'normal' }, { path: '../../../../node_modules/@fontsource-variable/playfair/files/playfair-latin-standard-italic.woff2', style: 'italic' }], weight: '300 900', variable: '--playfair', adjustFontFallback: 'Times New Roman' });
export const jost = localFont({ src: '../../../../node_modules/@fontsource-variable/jost/files/jost-latin-wght-normal.woff2', weight: '100 900', variable: '--jost', adjustFontFallback: 'Arial' });
