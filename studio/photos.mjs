// Every photograph on the site: where it comes from and how it is cropped.
// A crop is [centre x, centre y, width], as fractions of the picture's width and height. Product pictures are always 3:4.
// Without a crop, the largest 3:4 area is used, placed by the centre given in `at`.
const p = (file, crop, at) => ({ file, crop, at });
export const PRODUCT = {
  'minuit-1': p('u206', [.55, .43, .82]), 'minuit-2': p('u201', [.5, .45, .82]), 'minuit-3': p('u195', null, [.5, .55]), 'minuit-4': p('u196', null, [.5, .6]),
  'roseraie-1': p('u15', null, [.5, .55]), 'roseraie-2': p('u15', [.665, .43, .44]), 'corolle-1': p('u568', null, [.5, .55]), 'corolle-2': p('u568', [.5, .4, .56]),
  'sirene-1': p('u63', [.52, .62, .9]), 'sirene-2': p('u63', [.5, .54, .42]), 'volant-1': p('u59', null, [.47, .5]), 'volant-2': p('u466', null, [.44, .5]),
  'nuit-1': p('u62', null, [.5, .52]), 'nuit-2': p('u62', [.53, .32, .58]), 'portefeuille-1': p('u579', null, [.5, .5]), 'portefeuille-2': p('u579', [.58, .7, .62]), 'margaux-1': p('u27', null, [.485, .5]),
  'colonne-1': p('u570', [.52, .53, .9]), 'colonne-2': p('u575', null, [.5, .56]), 'colonne-3': p('u571', null, [.5, .5]), 'velours-1': p('u16', null, [.5, .5]), 'velours-2': p('u16', [.53, .33, .58]),
  'torsade-1': p('u194', null, [.5, .5]), 'torsade-2': p('u194', [.56, .43, .56]), 'sousbois-1': p('u590', null, [.5, .55]), 'sousbois-2': p('u589', null, [.5, .55]), 'sousbois-3': p('u586', null, [.5, .55]),
  'mohair-1': p('b129', null, [.5, .5]), 'mohair-2': p('b129', [.49, .5, .5]), 'rollneck-1': p('b116', null, [.66, .5]), 'cuir-1': p('b111', null, [.5, .65]), 'cuir-2': p('b145', null, [.5, .5]), 'popeline-1': p('b139', null, [.5, .55]), 'popeline-2': p('b139', [.62, .62, .6]),
  'smoking-1': p('u236', null, [.5, .5]), 'smoking-2': p('u241', null, [.5, .5]), 'terre-1': p('u243', null, [.5, .5]), 'terre-2': p('u246', null, [.52, .5]), 'carreaux-1': p('u596', null, [.5, .5]), 'carreaux-2': p('u244', null, [.52, .5]),
  'aube-1': p('u423', null, [.5, .58]), 'aube-2': p('u423', [.52, .47, .72]), 'craie-1': p('u432', null, [.5, .45]), 'craie-2': p('u432', [.62, .66, .66]), 'veste-1': p('u292', null, [.5, .5]), 'veste-2': p('u292', [.4, .43, .6]),
  'camel-1': p('u48', null, [.5, .6]), 'camel-2': p('u45', null, [.5, .6]), 'camel-3': p('u40', null, [.5, .6]), 'camel-4': p('u49', null, [.5, .6]), 'ceinture-1': p('u41', null, [.5, .4]), 'ceinture-2': p('u41', [.48, .42, .62]),
  'pluie-1': p('u396', null, [.5, .5]), 'pluie-2': p('u396', [.55, .66, .5]), 'dune-1': p('u400', null, [.5, .5]),
  'aubergine-1': p('u137', null, [.5, .7]), 'aubergine-2': p('u137', [.66, .62, .56]), 'troispieces-1': p('u142', null, [.5, .5]), 'troispieces-2': p('u142', [.5, .42, .62]), 'diner-1': p('u222', null, [.5, .5]), 'diner-2': p('u223', null, [.5, .5]),
  'ville-1': p('u132', null, [.5, .55]), 'ville-2': p('u132', [.5, .66, .66]), 'promenade-1': p('u502', null, [.5, .5]), 'promenade-2': p('u502', [.5, .33, .55]), 'taupe-1': p('u508', null, [.5, .5]), 'taupe-2': p('u508', [.5, .3, .8]),
  'cote-1': p('u499', null, [.5, .5]), 'cote-2': p('u499', [.47, .33, .52]), 'brique-1': p('u252', null, [.5, .55]), 'brique-2': p('u333', null, [.5, .55]), 'ivoirecoat-1': p('u255', null, [.5, .5]), 'ivoirecoat-2': p('u254', null, [.5, .5]),
  'ulster-1': p('u258', null, [.5, .5]), 'ulster-2': p('u340', null, [.5, .55]), 'chevron-1': p('u251', null, [.5, .6]), 'chevron-2': p('u251', [.52, .64, .6]), 'anthracite-1': p('u344', null, [.5, .5]), 'anthracite-2': p('u336', null, [.5, .5]),
  'rougepump-1': p('u74', null, [.5, .5]), 'rougepump-2': p('u74', [.6, .17, .74]), 'noirpump-1': p('u83', null, [.5, .55]), 'noirpump-2': p('u73', null, [.5, .4]), 'ivoirepump-1': p('u72', null, [.55, .5]), 'stiletto-1': p('u268', [.555, .5, .66]),
  'vernis-1': p('u270', null, [.5, .5]), 'slouch-1': p('u90', null, [.5, .5]), 'slouch-2': p('u90', [.62, .45, .6]), 'brogue-1': p('u148', null, [.62, .5]), 'penny-1': p('u127', null, [.5, .55]), 'penny-2': p('u127', [.5, .48, .66]),
  'lug-1': p('u118', null, [.5, .6]), 'chelsea-1': p('u100', null, [.5, .5]), 'officer-1': p('u87', null, [.5, .55]), 'officer-2': p('u87', [.52, .5, .7]),
  'cabas-1': p('u108', null, [.5, .55]), 'cabas-2': p('u108', [.5, .62, .56]), 'cartable-1': p('u112', null, [.5, .5]), 'cartable-2': p('u112', [.52, .52, .6]),
  'driving-1': p('u324', null, [.68, .5]), 'tangloves-1': p('u330', null, [.27, .5]), 'beret-1': p('u468', null, [.5, .4]),
  'strand-1': p('u515', null, [.62, .5]), 'drop-1': p('u514', null, [.5, .35]), 'loop-1': p('u516', null, [.5, .7]), 'loop-2': p('u516', [.49, .78, .46]), 'rosace-1': p('u523', null, [.5, .5]), 'rosace-2': p('u523', [.5, .55, .36]),
};

/** Editorial pictures keep their own shape. `crop` here is [left, top, width, height] as fractions. */
const e = (file, crop) => ({ file, crop });
export const EDITORIAL = {
  'evening-candles': e('u568'), 'evening-steps': e('u63'), 'evening-tulle': e('u15'), 'oxblood-thread': e('u488'), 'oxblood-knit': e('u571'), 'oxblood-man': e('u499'),
  'air-door': e('u48'), 'air-brick': e('u333'), 'air-street': e('u340'), 'women': e('u196'), 'men': e('u142'), 'beret': e('u468'),
  'craft-hands': e('u349'), 'craft-leather': e('u315'), 'craft-cloth': e('u57'), 'craft-toile': e('u456'), 'craft-tailor': e('u483'), 'craft-red': e('u485'), 'silk': e('u364'),
};
