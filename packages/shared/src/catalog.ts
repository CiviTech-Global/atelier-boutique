import type { Category, Collection, Dept, Finish, Material, Option, Product, Shot, Tone } from './types.ts';

// The opening catalogue. Prices, compositions and sizes are drafts for the business to confirm (see docs/before-selling.md).
// They are the starting point for the shop: prices and stock are edited in Admin once the API runs.

// --- sizes ----------------------------------------------------------------------------
const sizes = (labels: (string | number)[], euros: number): Option[] => labels.map((l) => ({ id: String(l).toLowerCase(), label: String(l), price: euros * 100 }));
const W = [34, 36, 38, 40, 42, 44], M = [46, 48, 50, 52, 54, 56], WS = [36, 37, 38, 39, 40, 41], MS = [40, 41, 42, 43, 44, 45], KNIT = ['XS', 'S', 'M', 'L'], KNIT_M = ['S', 'M', 'L', 'XL'];
const one = (euros: number, label = 'One size'): Option[] => [{ id: 'one', label, price: euros * 100 }];

// --- fits, care ------------------------------------------------------------------------
const FIT_W = 'True to size, in French sizes. Between two, take the larger.', FIT_M = 'True to size, in French sizes. Your usual jacket size is the one to take.', FIT_SHOE = 'True to size, in European sizes. Between two, take the larger.', FIT_COAT = 'Cut to go over tailoring. Take your usual size.';
const DRY = 'Dry clean only. Hang on a shaped hanger and let creases drop overnight before you reach for steam.', KNIT_CARE = 'Hand wash cool, press in a towel, dry flat. Fold it, never hang it.', HIDE = 'Wipe with a soft dry cloth. Feed with neutral cream twice a year, and keep it away from radiators and long sun.', METAL = 'Put it on last and take it off first. Polish with a dry jewellery cloth and keep it in its pouch.';

// --- shorthand -------------------------------------------------------------------------
const TONE: Record<Tone, string> = { Burgundy: '#5e1224', Red: '#a3101f', Black: '#161313', Ivory: '#ece3d2', Camel: '#b98a5c', Brown: '#4d3020', Grey: '#8b8783', Navy: '#1d2136', Gold: '#cfa15b', Silver: '#c9c9c7' };
const shot = (s: string): Shot => { const [key = '', view = ''] = s.split('|'); return { key, view }; };
const only = (tone: Tone, name: string, ...shots: string[]): Finish[] => [{ id: tone.toLowerCase(), name, swatch: TONE[tone], tone, shots: shots.map(shot) }];

type Row = Omit<Product, 'optionName'>;
const make = (dept: Dept, category: Category, material: Material, id: string, name: string, released: string, rest: Omit<Row, 'dept' | 'category' | 'material' | 'id' | 'name' | 'released'>): Product =>
  ({ dept, category, material, id, name, released, ...rest, ...(rest.options.length > 1 ? { optionName: 'Size' } : {}) });

const PRODUCTS: Product[] = [
  // ---------------------------------------------------------------- eveningwear
  make('women', 'eveningwear', 'Satin', 'minuit-dress', 'Minuit dress', '2026-12', {
    line: 'Navy satin, buttoned on the bias from hip to hem.',
    description: 'A sleeveless dress that hangs straight from the shoulder until a line of covered buttons crosses the hip. Below it the skirt swings out into a pleated point. Wear it with bare arms and one loud earring.',
    options: sizes(W, 1190), finishes: only('Navy', 'Midnight', 'minuit-1|worn, full length', 'minuit-2|with a red bag', 'minuit-3|from the side', 'minuit-4|the buttoned hip'),
    fit: FIT_W, details: [['Fabric', 'Heavy satin, fully lined'], ['Neck', 'High and round'], ['Length', 'Below the knee, longer at one side'], ['Fastening', 'Covered buttons, hidden zip']], care: DRY, goesWith: ['rouge-pump', 'fil-hoops', 'sac-aiguille'],
  }),
  make('women', 'eveningwear', 'Tulle', 'roseraie-gown', 'Roseraie gown', '2026-12', {
    line: 'Burgundy tulle, scattered with cloth roses.', exclusive: true,
    description: 'Strapless, with a pleated bodice and a skirt of sheer spotted tulle that lifts when you walk. Small cloth roses sit close together at the waist and further apart toward the train.',
    options: sizes([34, 36, 38, 40, 42], 4800), finishes: only('Burgundy', 'Burgundy', 'roseraie-1|worn, with the train lifted', 'roseraie-2|the bodice and roses'),
    fit: 'Fitted to the waist and boned. We suggest a fitting before you wear it out.', details: [['Fabric', 'Spotted tulle over a sheer lining'], ['Bodice', 'Boned and pleated'], ['Length', 'To the floor, with a train']], care: DRY, goesWith: ['fil-hoops', 'stiletto-boot'],
  }),
  make('women', 'eveningwear', 'Satin', 'corolle-gown', 'Corolle gown', '2026-11', {
    line: 'A lace bodice above a column of wine satin.', exclusive: true,
    description: 'The bodice opens at the top like a flower, edged in lace and beading. Under it the satin is gathered once at the hip and then left alone, all the way to the floor.',
    options: sizes([34, 36, 38, 40, 42], 4500), finishes: only('Burgundy', 'Wine', 'corolle-1|worn, by candlelight', 'corolle-2|the bodice'),
    fit: 'Fitted through the hip. Between two sizes, take the larger and have the waist taken in.', details: [['Fabric', 'Satin, with a lace bodice'], ['Bodice', 'Boned, strapless'], ['Length', 'To the floor']], care: DRY, goesWith: ['pearl-drop', 'noir-pump'],
  }),
  make('women', 'eveningwear', 'Satin', 'sirene-gown', 'Sirène gown', '2026-11', {
    line: 'Fitted to the knee, then a long pool of satin.', exclusive: true,
    description: 'A sleeveless gown that follows the body as far as the knee and then lets go. The train falls in deep folds and settles into a circle when you stand still.',
    options: sizes([34, 36, 38, 40, 42], 4200), finishes: only('Burgundy', 'Oxblood', 'sirene-1|worn, with the train spread', 'sirene-2|the waist and hip'),
    fit: 'Close from bust to knee. Take your usual size.', details: [['Fabric', 'Heavy satin'], ['Bodice', 'Lightly boned'], ['Length', 'To the floor, with a full train']], care: DRY, goesWith: ['fil-cuff', 'rouge-pump'],
  }),
  make('women', 'eveningwear', 'Tulle', 'volant-gown', 'Volant gown', '2026-10', {
    line: 'Black tiers, short in front and long behind.', exclusive: true,
    description: 'Bare shoulders, a wide collar and tier after tier of ruffled black with a faint glitter in it. The front stops above the knee so that you can dance. The back doesn’t.',
    options: sizes([34, 36, 38, 40, 42], 3900), finishes: only('Black', 'Black', 'volant-1|worn, full length', 'volant-2|with ankle boots'),
    fit: FIT_W, details: [['Fabric', 'Glittered tulle in five tiers'], ['Neck', 'Off the shoulder'], ['Length', 'Above the knee in front, a train behind']], care: DRY, goesWith: ['stiletto-boot', 'fil-hoops'],
  }),
  make('women', 'eveningwear', 'Satin', 'nuit-gown', 'Nuit gown', '2026-10', {
    line: 'Black satin with a drape at the waist and a high slit.',
    description: 'A plain long dress until you move. Thin straps, a neckline that folds softly, and a gather at one hip that opens into the slit.',
    options: sizes(W, 1650), finishes: only('Black', 'Black', 'nuit-1|worn, full length', 'nuit-2|the neckline and drape'),
    fit: FIT_W, details: [['Fabric', 'Satin with a little stretch'], ['Straps', 'Adjustable'], ['Length', 'To the floor']], care: DRY, goesWith: ['pearl-drop', 'noir-pump'],
  }),
  make('women', 'eveningwear', 'Satin', 'portefeuille-dress', 'Portefeuille dress', '2026-12', {
    line: 'A satin wrap, tied low on one side.',
    description: 'Wine satin crossed over the front and held by a sash. The folds collect where the knot sits, so it looks a little different every time you tie it.',
    options: sizes(W, 1150), finishes: only('Burgundy', 'Wine', 'portefeuille-1|worn, from the front', 'portefeuille-2|the tie'),
    fit: 'The wrap adjusts by about a size either way.', details: [['Fabric', 'Satin'], ['Neck', 'Deep V, halter back'], ['Fastening', 'Sash and a hidden snap']], care: DRY, goesWith: ['fil-cuff', 'rouge-pump', 'eau-rouge'],
  }),
  make('women', 'eveningwear', 'Knit', 'margaux-dress', 'Margaux dress', '2026-11', {
    line: 'Thin straps, close fit, deep burgundy.',
    description: 'A slip of a dress in a firm stretch crêpe. It is cut close, seamed at the waist and ends below the knee. It goes under a coat in winter and by itself in June.',
    options: sizes(W, 890), finishes: only('Burgundy', 'Burgundy', 'margaux-1|worn, in a dining room'),
    fit: 'Close. Take your usual size for a firm fit, one up for a looser one.', details: [['Fabric', 'Stretch crêpe, lined at the front'], ['Straps', 'Adjustable'], ['Length', 'Below the knee']], care: DRY, goesWith: ['camel-overcoat', 'ivoire-pump', 'fil-hoops'],
  }),

  // ---------------------------------------------------------------- women, ready-to-wear
  make('women', 'ready-to-wear', 'Knit', 'colonne-dress', 'Colonne knit dress', '2026-12', {
    line: 'One long ribbed line from a high neck to the calf.',
    description: 'A fine rib in burgundy, high at the neck and narrow to the calf, with sleeves long enough to push up. It takes boots, heels or a coat thrown over it without being asked twice.',
    options: sizes(KNIT, 690), finishes: only('Burgundy', 'Burgundy', 'colonne-1|worn, with a small bag', 'colonne-2|seated, with ankle boots', 'colonne-3|from the back'),
    fit: 'Close, with plenty of stretch. Take your usual size.', details: [['Fabric', 'Ribbed fine wool knit'], ['Neck', 'High roll'], ['Length', 'Mid-calf']], care: KNIT_CARE, goesWith: ['stiletto-boot', 'sac-aiguille', 'camel-overcoat'],
  }),
  make('women', 'ready-to-wear', 'Velvet', 'velours-dress', 'Velours shirt dress', '2026-10', {
    line: 'Cotton velvet with a buttoned front and a full skirt.',
    description: 'The top half is a shirt, down to the small collar and the four buttons. The bottom half is gathered at the waist and swings. The velvet is soft and dull, not shiny.',
    options: sizes(W, 720), finishes: only('Burgundy', 'Plum', 'velours-1|worn, from the front', 'velours-2|the collar and buttons'),
    fit: FIT_W, details: [['Fabric', 'Cotton velvet'], ['Sleeves', 'Three-quarter'], ['Pockets', 'In the side seams']], care: 'Wash inside out at 30 °C and hang to dry. Steam from the wrong side. Never press the pile.', goesWith: ['slouch-boot', 'pearl-strand'],
  }),
  make('women', 'ready-to-wear', 'Satin', 'torsade-dress', 'Torsade dress', '2026-11', {
    line: 'Chocolate satin, twisted once at the waist.',
    description: 'Long sleeves, an open neck, and a single twist at the waist that pulls the whole dress into folds. The brown is nearly black in the evening and warm in daylight.',
    options: sizes(W, 860), finishes: only('Brown', 'Chocolate', 'torsade-1|worn, full length', 'torsade-2|the twist'),
    fit: FIT_W, details: [['Fabric', 'Fluid satin'], ['Sleeves', 'Long, with buttoned cuffs'], ['Length', 'Above the knee']], care: DRY, goesWith: ['ivoire-pump', 'fil-cuff'],
  }),
  make('women', 'ready-to-wear', 'Wool', 'sous-bois-set', 'Sous-bois waistcoat and skirt', '2026-11', {
    line: 'A boxy waistcoat over a long panelled skirt.',
    description: 'Two pieces in the same dark brown wool. The waistcoat is square and a little short, and the skirt is cut in panels so that it falls straight and turns wide. Sold together, worn apart as often as not.',
    options: sizes(W, 1280), finishes: only('Brown', 'Undergrowth', 'sousbois-1|worn, from the front', 'sousbois-2|from the side', 'sousbois-3|walking'),
    fit: 'The waistcoat is boxy. The skirt sits at the natural waist.', details: [['Fabric', 'Matte wool cloth'], ['Waistcoat', 'Tie at the waist, open sides'], ['Skirt', 'Panelled, mid-calf']], care: DRY, goesWith: ['stiletto-boot', 'ivoire-rollneck'],
  }),
  make('women', 'ready-to-wear', 'Knit', 'mohair-knit', 'Mohair short-sleeved knit', '2026-10', {
    line: 'Burgundy mohair with a soft halo.',
    description: 'A loose, light knit that is mostly air. The sleeves stop at the elbow, the neck is round, and the hem sits just at the waistband.',
    options: sizes(KNIT, 490), finishes: only('Burgundy', 'Garnet', 'mohair-1|worn, seated', 'mohair-2|the knit up close'),
    fit: 'Easy. Take your usual size.', details: [['Fabric', 'Brushed mohair blend'], ['Sleeves', 'To the elbow'], ['Weight', 'Light, and warm']], care: KNIT_CARE, goesWith: ['smoking-suit', 'pearl-strand'],
  }),
  make('women', 'ready-to-wear', 'Knit', 'ivoire-rollneck', 'Ivory funnel-neck knit', '2026-10', {
    line: 'Thick ivory wool that stands up at the neck.',
    description: 'A heavy knit with a neck that holds its shape instead of folding. Wide in the body, close at the cuff.',
    options: sizes(KNIT, 520), finishes: only('Ivory', 'Ivory', 'rollneck-1|worn, by a window'),
    fit: 'Generous. Go down a size for a neater line.', details: [['Fabric', 'Chunky wool knit'], ['Neck', 'Funnel'], ['Cuffs', 'Deep rib']], care: KNIT_CARE, goesWith: ['terre-suit', 'ceinture-coat'],
  }),
  make('women', 'ready-to-wear', 'Leather', 'perfecto-jacket', 'Leather blazer', '2026-11', {
    line: 'A plain blazer that happens to be leather.',
    description: 'Black lambskin cut like a tailored jacket, with a narrow lapel and no hardware on show. It softens at the elbow first.',
    options: sizes(W, 1980), finishes: only('Black', 'Black', 'cuir-1|worn over the shoulders', 'cuir-2|the lapel and sleeve'),
    fit: 'Straight, with room for a knit beneath.', details: [['Leather', 'Lambskin'], ['Lining', 'Full'], ['Fastening', 'Single button']], care: HIDE, goesWith: ['popeline-shirt', 'slouch-boot'],
  }),
  make('women', 'ready-to-wear', 'Cotton', 'popeline-shirt', 'Poplin shirt', '2026-10', {
    line: 'White cotton, cut wide, with a proper collar.',
    description: 'A big white shirt with dropped shoulders and a full sleeve gathered into the cuff. Crisp the first hour, better by the end of the day.',
    options: sizes(KNIT, 340), finishes: only('Ivory', 'White', 'popeline-1|worn, seated', 'popeline-2|the sleeve'),
    fit: 'Wide. Take your usual size.', details: [['Fabric', 'Cotton poplin'], ['Collar', 'Pointed, stands open'], ['Sleeves', 'Full, gathered at the cuff']], care: 'Machine wash at 40 °C. Iron while it’s damp.', goesWith: ['smoking-suit', 'pearl-pendant'],
  }),

  // ---------------------------------------------------------------- women, tailoring
  make('women', 'tailoring', 'Wool', 'smoking-suit', 'Le smoking trouser suit', '2026-12', {
    line: 'A black dinner suit with a sharp shoulder.',
    description: 'A single-breasted jacket with satin on the lapel and a straight, narrow trouser that stops at the ankle. Put a rollneck under it for dinner, and nothing at all for later.',
    options: sizes(W, 1890), finishes: only('Black', 'Black', 'smoking-1|worn with a rollneck', 'smoking-2|the jacket, buttoned'),
    fit: FIT_W, details: [['Fabric', 'Wool barathea'], ['Lapel', 'Satin-faced peak'], ['Trouser', 'Straight, ankle length']], care: DRY, goesWith: ['ivoire-pump', 'fil-hoops', 'eau-nuit'],
  }),
  make('women', 'tailoring', 'Wool', 'terre-suit', 'Terre trouser suit', '2026-11', {
    line: 'Warm camel, soft shoulder, very wide leg.',
    description: 'The jacket is short and close, and the trousers are high and wide, so all the movement happens below the waist. The colour sits between camel and clay.',
    options: sizes(W, 1750), finishes: only('Camel', 'Camel', 'terre-1|worn, in a doorway', 'terre-2|walking'),
    fit: 'The trouser is long. It is meant for a heel, or for hemming.', details: [['Fabric', 'Wool twill'], ['Jacket', 'Two buttons, patch pockets'], ['Trouser', 'High waist, wide leg']], care: DRY, goesWith: ['rouge-pump', 'ivoire-rollneck'],
  }),
  make('women', 'tailoring', 'Wool', 'carreaux-blazer', 'Carreaux blazer', '2026-10', {
    line: 'A long double-breasted jacket in grey check.',
    description: 'Prince of Wales check in black and white that reads as grey from across the street. Long enough to wear over a short skirt, and loose enough for a shirt and a tie.',
    options: sizes(W, 1180), finishes: only('Grey', 'Grey check', 'carreaux-1|worn with a white shirt', 'carreaux-2|the lapel and check'),
    fit: 'Loose by design. Go down a size for a neater shoulder.', details: [['Fabric', 'Checked wool'], ['Front', 'Double-breasted'], ['Length', 'Below the hip']], care: DRY, goesWith: ['popeline-shirt', 'stiletto-boot'],
  }),
  make('women', 'tailoring', 'Wool', 'aube-suit', 'Aube trouser suit', '2026-12', {
    line: 'A long ivory jacket over matching trousers.',
    description: 'The jacket reaches the thigh and closes with a tie, close to a dressing gown and better cut. The trousers are straight and pressed with a crease.',
    options: sizes(W, 1790), finishes: only('Ivory', 'Ivory', 'aube-1|worn, full length', 'aube-2|the tie'),
    fit: FIT_W, details: [['Fabric', 'Matte wool crêpe'], ['Jacket', 'Long, tied at the waist'], ['Trouser', 'Straight, with a crease']], care: DRY, goesWith: ['ivoire-pump', 'eau-ivoire', 'pearl-drop'],
  }),
  make('women', 'tailoring', 'Wool', 'craie-blazer', 'Craie blazer', '2026-11', {
    line: 'Ivory, single-breasted, squared at the shoulder.',
    description: 'A firm ivory jacket with a peaked lapel and a strong shoulder. It looks best with something the same colour under it.',
    options: sizes(W, 1290), finishes: only('Ivory', 'Chalk', 'craie-1|worn, seated', 'craie-2|the lapel and cuff'),
    fit: FIT_W, details: [['Fabric', 'Wool with a dry hand'], ['Lapel', 'Peak'], ['Lining', 'Full']], care: DRY, goesWith: ['fil-cuff', 'sac-aiguille'],
  }),
  make('women', 'tailoring', 'Wool', 'veste-dress', 'Veste dress', '2026-10', {
    line: 'A dinner jacket cut long enough to be a dress.',
    description: 'Black, single-breasted and flared slightly from the waist. It has everything a jacket has, including the inside pocket, and it ends mid-thigh.',
    options: sizes(W, 1340), finishes: only('Black', 'Black', 'veste-1|worn, against a wall', 'veste-2|the waist'),
    fit: 'Close at the waist. Take your usual size.', details: [['Fabric', 'Wool crêpe'], ['Front', 'Single-breasted, hidden snap at the hem'], ['Pockets', 'Two flap, one inside']], care: DRY, goesWith: ['noir-pump', 'fil-ring'],
  }),

  // ---------------------------------------------------------------- women, coats
  make('women', 'outerwear', 'Wool', 'camel-overcoat', 'Camel overcoat', '2026-10', {
    line: 'Single-breasted, straight and easy to throw on.',
    description: 'The coat you don’t think about. It has three buttons, a clean lapel and a length that covers a skirt and shows a boot. Worn open more often than closed.',
    options: sizes(W, 1780), finishes: only('Camel', 'Camel', 'camel-1|worn over a knit dress', 'camel-2|leaning, hands in pockets', 'camel-3|draped at the shoulder', 'camel-4|walking'),
    fit: FIT_COAT, details: [['Fabric', 'Double-faced wool'], ['Front', 'Single-breasted, three buttons'], ['Length', 'To the knee']], care: DRY, goesWith: ['colonne-dress', 'beret', 'tan-gloves'],
  }),
  make('women', 'outerwear', 'Wool', 'ceinture-coat', 'Ceinture wrap coat', '2026-11', {
    line: 'A wide lapel and a belt that ties, with no buttons.',
    description: 'Dense camel cloth wrapped over and knotted. The lapel folds back wide, and the belt runs through deep loops so it stays where you put it.',
    options: sizes(W, 1690), finishes: only('Camel', 'Camel', 'ceinture-1|worn, belted', 'ceinture-2|the knot'),
    fit: FIT_COAT, details: [['Fabric', 'Brushed wool coating'], ['Closure', 'Self belt'], ['Pockets', 'Two, slanted']], care: DRY, goesWith: ['slouch-boot', 'tan-gloves', 'beret'],
  }),
  make('women', 'outerwear', 'Cotton', 'pluie-trench', 'Pluie trench', '2026-10', {
    line: 'Sand cotton with the flap, the belt and the straps.',
    description: 'A trench with all of its parts: storm flap, buckled cuffs, a long belt to tie in a bow. The cotton is tightly woven and shrugs off light rain.',
    options: sizes(W, 1290), finishes: only('Camel', 'Sand', 'pluie-1|worn, belted', 'pluie-2|the belt'),
    fit: FIT_COAT, details: [['Fabric', 'Cotton gabardine'], ['Closure', 'Double-breasted, belted'], ['Cuffs', 'Buckled straps']], care: DRY, goesWith: ['noir-pump', 'cabas'],
  }),
  make('women', 'outerwear', 'Cotton', 'dune-coat', 'Dune coat', '2026-11', {
    line: 'A long pale coat with a high collar.',
    description: 'Loose, long and the colour of dry sand. Wide straps at the cuff keep the wind out, and the collar turns all the way up.',
    options: sizes(W, 1490), finishes: only('Camel', 'Dune', 'dune-1|worn, with a felt hat'),
    fit: 'Loose. Go down a size to wear it over a thin layer.', details: [['Fabric', 'Heavy cotton'], ['Length', 'Below the knee'], ['Cuffs', 'Buttoned straps']], care: DRY, goesWith: ['slouch-boot', 'ivoire-rollneck'],
  }),

  // ---------------------------------------------------------------- men
  make('men', 'tailoring', 'Wool', 'aubergine-blazer', 'Aubergine blazer', '2026-12', {
    line: 'Dark enough for work, red enough to notice.',
    description: 'A two-button jacket in a wine-brown wool that looks black until the light reaches it. Lightly built, with a natural shoulder. A black rollneck is all it needs.',
    options: sizes(M, 1250), finishes: only('Burgundy', 'Aubergine', 'aubergine-1|worn with a rollneck', 'aubergine-2|the lapel'),
    fit: FIT_M, details: [['Fabric', 'Wool with a fine weave'], ['Build', 'Half lined, soft shoulder'], ['Front', 'Two buttons']], care: DRY, goesWith: ['cote-rollneck', 'penny-loafer'],
  }),
  make('men', 'tailoring', 'Wool', 'trois-pieces', 'Three-piece suit', '2026-11', {
    line: 'Jacket, waistcoat and trousers in dark flannel.',
    description: 'A full suit in a brown so dark it needs a window to show. The waistcoat is cut high, so it still looks finished with the jacket off.',
    options: sizes(M, 2150), finishes: only('Brown', 'Dark flannel', 'troispieces-1|worn, by a stained-glass window', 'troispieces-2|the waistcoat'),
    fit: FIT_M, details: [['Fabric', 'Wool flannel'], ['Waistcoat', 'Five buttons'], ['Trouser', 'Flat front']], care: DRY, goesWith: ['brogue', 'eau-nuit'],
  }),
  make('men', 'tailoring', 'Wool', 'diner-jacket', 'Dinner jacket', '2026-12', {
    line: 'Black on black, with a satin lapel.',
    description: 'A slim dinner jacket to wear with an open black shirt instead of a bow tie. The only colour is one red stitch in the buttonhole.',
    options: sizes(M, 1590), finishes: only('Black', 'Black', 'diner-1|worn, unbuttoned', 'diner-2|fastening the cuff'),
    fit: 'Slim. Between two sizes, take the larger.', details: [['Fabric', 'Wool barathea'], ['Lapel', 'Satin-faced'], ['Detail', 'Red buttonhole stitch']], care: DRY, goesWith: ['black-loafer', 'eau-nuit'],
  }),
  make('men', 'tailoring', 'Wool', 'ville-suit', 'Ville suit', '2026-10', {
    line: 'Navy with a wine cast, two buttons, no tricks.',
    description: 'A straightforward suit for the days that need one. Notched lapel, two buttons, a trouser with a clean break.',
    options: sizes(M, 1690), finishes: only('Navy', 'Navy', 'ville-1|worn with a tie', 'ville-2|the front'),
    fit: FIT_M, details: [['Fabric', 'Worsted wool'], ['Front', 'Two buttons, notched lapel'], ['Trouser', 'Flat front']], care: DRY, goesWith: ['brogue', 'cartable'],
  }),
  make('men', 'tailoring', 'Wool', 'promenade-suit', 'Promenade suit', '2026-11', {
    line: 'Bright navy, worn with a knit instead of a shirt.',
    description: 'Cut a little shorter and closer than the Ville suit, in a livelier blue. It was made for a rollneck and a long walk.',
    options: sizes(M, 1590), finishes: only('Navy', 'Ink blue', 'promenade-1|worn, walking', 'promenade-2|the jacket'),
    fit: 'Slim. Take your usual size.', details: [['Fabric', 'Wool with a little stretch'], ['Front', 'One button'], ['Trouser', 'Narrow, short break']], care: DRY, goesWith: ['black-loafer', 'cote-rollneck'],
  }),
  make('men', 'tailoring', 'Wool', 'taupe-suit', 'Taupe pleated suit', '2026-12', {
    line: 'Full trousers, a wide lapel and an easy jacket.',
    description: 'A loose suit in a dry brown-grey. The trousers have two pleats and a turn-up, and the jacket is long enough to balance them.',
    options: sizes(M, 1750), finishes: only('Brown', 'Taupe', 'taupe-1|worn with an ivory rollneck', 'taupe-2|the jacket'),
    fit: 'Relaxed. Take your usual size.', details: [['Fabric', 'High-twist wool'], ['Trouser', 'Double pleat, turn-up'], ['Lapel', 'Wide notch']], care: DRY, goesWith: ['brogue', 'ivoire-overcoat'],
  }),
  make('men', 'ready-to-wear', 'Knit', 'cote-rollneck', 'Côte rollneck', '2026-10', {
    line: 'Ribbed burgundy wool, close to the body.',
    description: 'A fitted rollneck in a deep vertical rib. It is thin enough to go under a jacket and strong enough in colour to go without one.',
    options: sizes(KNIT_M, 390), finishes: only('Burgundy', 'Burgundy', 'cote-1|worn, against marble', 'cote-2|the rib'),
    fit: 'Close. Go up a size for an easier fit.', details: [['Fabric', 'Ribbed merino'], ['Neck', 'Double roll'], ['Weight', 'Medium']], care: KNIT_CARE, goesWith: ['aubergine-blazer', 'chelsea-boot'],
  }),
  make('men', 'outerwear', 'Wool', 'brique-overcoat', 'Brique overcoat', '2026-12', {
    line: 'Long, soft and the colour of old brick.',
    description: 'A three-button overcoat in a pink-brown wool that nobody else on the platform will be wearing. Dropped slightly at the shoulder, with a long clean front.',
    options: sizes(M, 1690), finishes: only('Camel', 'Brick', 'brique-1|worn, hand at the lapel', 'brique-2|worn, from the front'),
    fit: FIT_COAT, details: [['Fabric', 'Brushed wool coating'], ['Front', 'Single-breasted, three buttons'], ['Length', 'To the knee']], care: DRY, goesWith: ['cote-rollneck', 'chelsea-boot'],
  }),
  make('men', 'outerwear', 'Wool', 'ivoire-overcoat', 'Ivory overcoat', '2026-11', {
    line: 'A pale coat for dark clothes.',
    description: 'Thick ivory wool with a notched lapel and two buttons. It does the most over black.',
    options: sizes(M, 1790), finishes: only('Ivory', 'Ivory', 'ivoirecoat-1|worn, from the front', 'ivoirecoat-2|from the side'),
    fit: FIT_COAT, details: [['Fabric', 'Heavy wool coating'], ['Front', 'Single-breasted, two buttons'], ['Pockets', 'Flap']], care: DRY, goesWith: ['taupe-suit', 'black-loafer'],
  }),
  make('men', 'outerwear', 'Wool', 'grand-ulster', 'Belted ulster', '2026-12', {
    line: 'Double-breasted, belted, in oatmeal wool.',
    description: 'A proper winter coat, with six buttons, a belt with a leather buckle and a collar that fastens at the throat. The cloth is thick and flecked.',
    options: sizes(M, 1950), finishes: only('Ivory', 'Oatmeal', 'ulster-1|worn, half turned', 'ulster-2|crossing the street'),
    fit: FIT_COAT, details: [['Fabric', 'Flecked wool'], ['Front', 'Double-breasted, six buttons'], ['Belt', 'Wool, leather buckle']], care: DRY, goesWith: ['officer-boot', 'driving-gloves'],
  }),
  make('men', 'outerwear', 'Wool', 'chevron-overcoat', 'Chevron overcoat', '2026-10', {
    line: 'Brown herringbone that looks inherited.',
    description: 'A straight overcoat in an open herringbone, long in the skirt and plain at the front. Good over a suit and better over a jumper.',
    options: sizes(M, 1850), finishes: only('Brown', 'Tobacco', 'chevron-1|worn, by a doorway', 'chevron-2|the herringbone'),
    fit: FIT_COAT, details: [['Fabric', 'Herringbone wool'], ['Front', 'Single-breasted, two buttons'], ['Length', 'Below the knee']], care: DRY, goesWith: ['trois-pieces', 'officer-boot'],
  }),
  make('men', 'outerwear', 'Wool', 'anthracite-coat', 'Anthracite car coat', '2026-11', {
    line: 'Charcoal tweed that stops above the knee.',
    description: 'Shorter than an overcoat and heavier than a jacket. The grey has black and white in it when you look closely.',
    options: sizes(M, 1590), finishes: only('Grey', 'Charcoal', 'anthracite-1|worn with a scarf', 'anthracite-2|from the front'),
    fit: FIT_COAT, details: [['Fabric', 'Wool tweed'], ['Front', 'Single-breasted, two buttons'], ['Length', 'Mid-thigh']], care: DRY, goesWith: ['driving-gloves', 'black-loafer'],
  }),

  // ---------------------------------------------------------------- shoes
  make('women', 'shoes', 'Leather', 'rouge-pump', 'Rouge pump', '2026-12', {
    line: 'True red suede on a needle-thin heel.',
    description: 'A pointed pump, cut low, with a slim ten-centimetre heel. It asks for black trousers or bare legs and very little else.',
    options: sizes(WS, 690), finishes: only('Red', 'Rouge', 'rougepump-1|worn with black trousers', 'rougepump-2|the heel'),
    fit: FIT_SHOE, details: [['Upper', 'Suede'], ['Heel', '10 cm'], ['Sole', 'Leather']], care: 'Brush the suede dry, in one direction. Protect it before the first wearing.', goesWith: ['smoking-suit', 'minuit-dress'],
  }),
  make('women', 'shoes', 'Leather', 'noir-pump', 'Noir pump', '2026-10', {
    line: 'Black calf, a pointed toe and a straight heel.',
    description: 'The plain one. Smooth black leather, cut low at the side so the foot looks longer.',
    options: sizes(WS, 650), finishes: only('Black', 'Black', 'noirpump-1|the pair', 'noirpump-2|held by the heel'),
    fit: FIT_SHOE, details: [['Upper', 'Calf leather'], ['Heel', '9 cm'], ['Sole', 'Leather']], care: HIDE, goesWith: ['nuit-gown', 'veste-dress'],
  }),
  make('women', 'shoes', 'Leather', 'ivoire-pump', 'Ivoire pump', '2026-11', {
    line: 'Pale grained leather on a stacked heel.',
    description: 'An off-white pump in lightly textured leather, lined in tan. Softer than black, and it goes with everything camel.',
    options: sizes(WS, 650), finishes: only('Ivory', 'Ivory', 'ivoirepump-1|the pair'),
    fit: FIT_SHOE, details: [['Upper', 'Textured leather'], ['Heel', '9 cm'], ['Lining', 'Tan leather']], care: HIDE, goesWith: ['aube-suit', 'margaux-dress'],
  }),
  make('women', 'shoes', 'Leather', 'stiletto-boot', 'Stiletto ankle boot', '2026-11', {
    line: 'Black leather to the ankle on a needle heel.',
    description: 'A close boot with a zip on the inside and a heel as thin as we could make sense of. It goes under trousers and beside a hem.',
    options: sizes(WS, 890), finishes: only('Black', 'Black', 'stiletto-1|from the side'),
    fit: FIT_SHOE, details: [['Upper', 'Smooth leather'], ['Heel', '10 cm'], ['Fastening', 'Inside zip']], care: HIDE, goesWith: ['colonne-dress', 'volant-gown'],
  }),
  make('women', 'shoes', 'Leather', 'vernis-boot', 'Vernis ankle boot', '2026-12', {
    line: 'Blush patent with a pointed toe.',
    description: 'Glossy, pale and slightly pink. The zip runs up the back of the ankle.',
    options: sizes(WS, 850), finishes: only('Camel', 'Blush', 'vernis-1|from above'),
    fit: FIT_SHOE, details: [['Upper', 'Patent leather'], ['Heel', '8 cm'], ['Fastening', 'Zip']], care: 'Wipe with a barely damp cloth. Keep patent apart from dark leather, which can stain it.', goesWith: ['aube-suit', 'dune-coat'],
  }),
  make('women', 'shoes', 'Leather', 'slouch-boot', 'Fold-over boot', '2026-10', {
    line: 'Tall black leather that folds down over itself.',
    description: 'A soft shaft turned over at the top, so it falls in one heavy fold to the ankle. Pointed, with a small slanted heel you can walk in.',
    options: sizes(WS, 1190), finishes: only('Black', 'Black', 'slouch-1|the pair', 'slouch-2|the fold'),
    fit: FIT_SHOE, details: [['Upper', 'Smooth leather'], ['Heel', '6 cm'], ['Height', 'Below the knee, folded']], care: HIDE, goesWith: ['velours-dress', 'ceinture-coat'],
  }),
  make('men', 'shoes', 'Leather', 'brogue', 'Punched brogue', '2026-10', {
    line: 'Chestnut calf with a wingtip, burnished at the toe.',
    description: 'A slim lace-up with punched seams. The leather is darker at the toe and the heel, and gets more so with polish.',
    options: sizes(MS, 690), finishes: only('Brown', 'Chestnut', 'brogue-1|the pair'),
    fit: FIT_SHOE, details: [['Upper', 'Calf leather'], ['Construction', 'Stitched sole'], ['Lacing', 'Closed']], care: HIDE, goesWith: ['ville-suit', 'taupe-suit'],
  }),
  make('men', 'shoes', 'Leather', 'penny-loafer', 'Penny loafer', '2026-11', {
    line: 'Tan leather with a saddle strap.',
    description: 'A classic loafer in polished cognac leather, with a neat apron seam and a low heel.',
    options: sizes(MS, 620), finishes: only('Brown', 'Cognac', 'penny-1|the pair', 'penny-2|the strap'),
    fit: 'Snug at first. It gives after a week.', details: [['Upper', 'Polished leather'], ['Sole', 'Leather with a rubber heel'], ['Strap', 'Penny saddle']], care: HIDE, goesWith: ['aubergine-blazer', 'taupe-suit'],
  }),
  make('men', 'shoes', 'Leather', 'black-loafer', 'Lug-sole loafer', '2026-12', {
    line: 'High-shine black on a heavy sole.',
    description: 'The same loafer with more weight to it: glossy leather and a thick ridged sole that puts a full stop under a narrow trouser.',
    options: sizes(MS, 640), finishes: only('Black', 'Black', 'lug-1|worn with black trousers'),
    fit: FIT_SHOE, details: [['Upper', 'High-shine leather'], ['Sole', 'Ridged rubber'], ['Strap', 'Penny saddle']], care: HIDE, goesWith: ['diner-jacket', 'promenade-suit'],
  }),
  make('men', 'shoes', 'Leather', 'chelsea-boot', 'Chelsea boot', '2026-11', {
    line: 'Dark brown calf with elastic sides.',
    description: 'A trim ankle boot, darker at the toe. It pulls on and stays on.',
    options: sizes(MS, 750), finishes: only('Brown', 'Dark brown', 'chelsea-1|the pair'),
    fit: FIT_SHOE, details: [['Upper', 'Calf leather'], ['Sides', 'Black elastic'], ['Sole', 'Leather']], care: HIDE, goesWith: ['brique-overcoat', 'cote-rollneck'],
  }),
  make('men', 'shoes', 'Leather', 'officer-boot', 'Lace-up boot', '2026-10', {
    line: 'Brown grained leather and seven eyelets.',
    description: 'A sturdy boot with a plain toe and a stitched welt. It suits bad pavements and long coats.',
    options: sizes(MS, 820), finishes: only('Brown', 'Bark', 'officer-1|the pair', 'officer-2|the laces'),
    fit: 'True to size with a thick sock.', details: [['Upper', 'Grained leather'], ['Construction', 'Stitched welt'], ['Lacing', 'Seven eyelets']], care: HIDE, goesWith: ['grand-ulster', 'chevron-overcoat'],
  }),

  // ---------------------------------------------------------------- bags
  make('women', 'bags', 'Leather', 'sac-aiguille', 'Sac Aiguille', '2026-12', {
    line: 'It closes with a needle, and the needle is threaded in red.', exclusive: true, has3d: true,
    description: 'A structured bag in pebbled calf with a single rolled handle. The clasp is a brass needle that slides through two staples, with a length of red thread left hanging from its eye. Somewhere in the stitching of the flap there is one more red stitch.',
    options: one(2450),
    finishes: [['grenat', 'Garnet', '#5e1224', 'Burgundy', '#7d1a2c'], ['espresso', 'Espresso', '#3a2016', 'Brown', '#5a3a28'], ['ivoire', 'Ivory', '#d8c9ae', 'Ivory', '#e9dfcb'], ['noir', 'Black', '#161313', 'Black', '#2c2826']].map(([id, name, swatch, tone, thread]) => ({
      id: id!, name: name!, swatch: swatch!, tone: tone as Tone, model: { Leather: swatch!, Gusset: swatch!, Thread: thread! },
      shots: [`aiguille-${id}-angle|at an angle`, `aiguille-${id}-front|from the front`, `aiguille-${id}-detail|the needle clasp`, `aiguille-${id}-side|from the side`].map(shot),
    })),
    fit: '28 × 23 × 11.5 cm, with a 10 cm handle. It holds a tablet up to 11 inches.', details: [['Leather', 'Pebbled calf'], ['Clasp', 'Brass needle and staples'], ['Inside', 'Suede lining, one pocket'], ['Base', 'Four brass feet']], care: HIDE, goesWith: ['tan-gloves', 'camel-overcoat', 'fil-cuff'],
  }),
  make('all', 'bags', 'Leather', 'cabas', 'Cabas tote', '2026-10', {
    line: 'One tall rectangle of oiled leather.',
    description: 'An open bag with two riveted handles. The leather is thick and waxed, so it marks easily and looks better for it.',
    options: one(890), finishes: only('Brown', 'Cognac', 'cabas-1|hung on a cupboard door', 'cabas-2|the leather up close'),
    fit: '36 × 40 × 12 cm. It takes a laptop up to 15 inches.', details: [['Leather', 'Waxed cowhide'], ['Handles', 'Riveted'], ['Inside', 'Unlined']], care: HIDE, goesWith: ['pluie-trench', 'penny-loafer'],
  }),
  make('men', 'bags', 'Leather', 'cartable', 'Cartable satchel', '2026-11', {
    line: 'Two buckles, a top handle and a front pocket.',
    description: 'A school satchel for someone who has left school. The edges are raw, the stitching is pale and the buckles hide quick-release studs.',
    options: one(1150), finishes: only('Brown', 'Dark brown', 'cartable-1|on a wooden stool', 'cartable-2|the buckles'),
    fit: '38 × 28 × 10 cm. It takes a laptop up to 14 inches.', details: [['Leather', 'Waxed cowhide'], ['Straps', 'Buckles over hidden studs'], ['Carry', 'By hand or on the shoulder']], care: HIDE, goesWith: ['ville-suit', 'brogue'],
  }),

  // ---------------------------------------------------------------- accessories
  make('men', 'accessories', 'Leather', 'driving-gloves', 'Driving gloves', '2026-12', {
    line: 'Black leather, thin enough to feel the wheel.',
    description: 'Unlined gloves with raised seams on the back and a snap at the wrist. They fit tightly on the first day and exactly on the tenth.',
    options: sizes(['S', 'M', 'L'], 290), finishes: only('Black', 'Black', 'driving-1|worn, at the wheel'),
    fit: 'Measure around the knuckles: S 20 cm, M 22 cm, L 24 cm.', details: [['Leather', 'Lambskin, unlined'], ['Back', 'Three raised seams'], ['Wrist', 'Snap']], care: HIDE, goesWith: ['anthracite-coat', 'grand-ulster'],
  }),
  make('all', 'accessories', 'Leather', 'tan-gloves', 'Buttoned gloves', '2026-10', {
    line: 'Tan leather with a strap across the wrist.',
    description: 'A short glove with a buttoned strap and a slit at the wrist, so that a watch still shows.',
    options: sizes(['S', 'M', 'L'], 260), finishes: only('Camel', 'Tan', 'tangloves-1|worn with a blue jacket'),
    fit: 'Measure around the knuckles: S 18 cm, M 20 cm, L 22 cm.', details: [['Leather', 'Nappa'], ['Lining', 'Silk'], ['Wrist', 'Strap and button']], care: HIDE, goesWith: ['camel-overcoat', 'ceinture-coat'],
  }),
  make('women', 'accessories', 'Wool', 'beret', 'Red beret', '2026-11', {
    line: 'Felted wool, in the only colour we considered.',
    description: 'A soft wide beret with no seam and no trim. Pull it to one side and leave it there.',
    options: one(160), finishes: only('Red', 'Rouge', 'beret-1|worn'),
    fit: 'One size. It stretches to 60 cm.', details: [['Fabric', 'Felted wool'], ['Edge', 'Self band'], ['Shape', 'Wide']], care: 'Brush it when dry. Shape it by hand if it gets wet, and dry it flat.', goesWith: ['camel-overcoat', 'carreaux-blazer'],
  }),

  // ---------------------------------------------------------------- jewellery
  ...([['fil-hoops', 'Fil hoops', 480, 'Three strands of thread, twisted and closed into a hoop.', 'Three round wires wound around each other the way a thread is spun. They thin toward the ear and close with a plain post, so all the weight sits low.', '35 mm across. About the weight of a coin each.', ['pair|the pair', 'detail|on burgundy satin'], [['Shape', 'Twisted hoop, 35 mm'], ['Fastening', 'Hinged post']], ['fil-ring', 'fil-cuff']],
    ['fil-ring', 'Fil ring', 390, 'Two cords, side by side, joined by a hidden band.', 'Two twisted cords set next to each other with a smooth band inside, so what touches your finger is flat and what shows isn’t.', 'French ring sizes. Between two, take the larger.', ['angle|standing on stone', 'detail|on ivory satin'], [['Width', '8 mm'], ['Inside', 'Smooth band']], ['fil-hoops', 'fil-cuff']],
    ['fil-cuff', 'Fil cuff', 740, 'An open bracelet. One end is a needle’s eye, the other its point.', 'A thick twisted cord bent around the wrist and left open. It finishes in the two ends of a needle. Slide it on from the side.', 'Fits wrists from 15 to 18 cm and gives slightly.', ['angle|standing on stone', 'detail|on burgundy satin'], [['Shape', 'Open cuff, 66 mm'], ['Ends', 'Needle point and eye']], ['fil-hoops', 'fil-ring']]] as const).map(([id, name, price, line, description, fit, views, details, goesWith]) =>
    make('women', 'jewelry', 'Metal', id, name, '2026-12', {
      line, description, ...(id === 'fil-cuff' ? { has3d: true } : {}), options: id === 'fil-ring' ? sizes([50, 52, 54, 56, 58], price) : one(price),
      finishes: ([['gold', 'Gold vermeil', TONE.Gold, 'Gold', '#d9a75c'], ['silver', 'Silver', TONE.Silver, 'Silver', '#cfcfcd']] as const).map(([f, n, swatch, tone, metal]) => ({ id: f, name: n, swatch, tone, model: { Metal: metal }, shots: views.map((v) => shot(`${id}-${f}-${v}`)) })),
      fit, details: [['Metal', 'Sterling silver, plain or gold plated'], ...details.map(([a, b]): [string, string] => [a, b])], care: METAL, goesWith: [...goesWith, 'portefeuille-dress'],
    })),
  make('women', 'jewelry', 'Pearl', 'pearl-strand', 'Pearl strand', '2026-10', {
    line: 'Two rows of white pearls that sit at the collarbone.',
    description: 'Round pearls, close in size, knotted between each one so that they hang without gaps.',
    options: one(980), finishes: only('Ivory', 'White', 'strand-1|laid on linen'),
    fit: '42 cm, with an extension of 4 cm.', details: [['Pearls', 'Freshwater, 7 to 8 mm'], ['Knots', 'Silk, between every pearl'], ['Clasp', 'Silver']], care: 'Wipe with a soft cloth after wearing. Perfume first, pearls after.', goesWith: ['velours-dress', 'mohair-knit'],
  }),
  make('women', 'jewelry', 'Pearl', 'pearl-drop', 'Branch and pearl necklace', '2026-11', {
    line: 'A pearl strand that breaks into a gold twig.',
    description: 'Small pearls run down to a bent gold branch with a single drop hanging from it.',
    options: one(1240), finishes: only('Ivory', 'White and gold', 'drop-1|worn'),
    fit: '40 cm. It sits at the base of the neck.', details: [['Pearls', 'Freshwater, 5 to 6 mm'], ['Metal', 'Gold plated silver'], ['Clasp', 'Lobster']], care: 'Wipe with a soft cloth after wearing. Perfume first, pearls after.', goesWith: ['nuit-gown', 'corolle-gown'],
  }),
  make('women', 'jewelry', 'Pearl', 'pearl-pendant', 'Loop pendant', '2026-12', {
    line: 'A gold loop with a pearl caught inside.',
    description: 'A fluid ring of gold on a fine chain. The pearl is held on one side only, so it moves.',
    options: one(560), finishes: only('Gold', 'Gold', 'loop-1|hanging in daylight', 'loop-2|the loop and pearl'),
    fit: '45 cm chain, with a second ring at 40 cm.', details: [['Metal', 'Gold plated silver'], ['Pearl', 'Freshwater'], ['Pendant', '22 mm']], care: METAL, goesWith: ['popeline-shirt', 'ivoire-rollneck'],
  }),
  make('women', 'jewelry', 'Metal', 'rosace-pendant', 'Rosace pendant', '2026-11', {
    line: 'A small gold flower around a clear stone.',
    description: 'A round stone held by a ring of petals, on a chain you can hardly see.',
    options: one(620), finishes: only('Gold', 'Rose gold', 'rosace-1|against red cloth', 'rosace-2|the setting'),
    fit: '42 cm chain.', details: [['Metal', 'Rose gold plated silver'], ['Stone', 'Clear crystal'], ['Pendant', '12 mm']], care: METAL, goesWith: ['margaux-dress', 'mohair-knit'],
  }),

  // ---------------------------------------------------------------- fragrance
  ...([['eau-rouge', 'Eau Rouge', 'rouge', 'Red', '#7a1526', 'Rose, black pepper and warm leather.', 'It starts with pepper and ends on the inside of a leather glove. The rose is there throughout, dark and a little jammy.', [['Opens with', 'Black pepper, saffron'], ['Heart', 'Rose, geranium'], ['Stays as', 'Leather, patchouli']], ['rouge-pump', 'portefeuille-dress'], true],
    ['eau-ivoire', 'Eau Ivoire', 'ivoire', 'Ivory', '#e2d8c5', 'Iris, clean cotton and milk.', 'The smell of a good shirt taken off a warm line. It stays close to the skin and is mostly noticed by people you like.', [['Opens with', 'Bergamot, pear'], ['Heart', 'Iris, orange blossom'], ['Stays as', 'White musk, sandalwood']], ['popeline-shirt', 'aube-suit'], false],
    ['eau-nuit', 'Eau de Nuit', 'nuit', 'Black', '#1a1210', 'Smoke, amber and dried orange peel.', 'A winter scent, for wool collars. The orange goes within the hour and leaves the smoke and amber behind.', [['Opens with', 'Bitter orange, clove'], ['Heart', 'Incense, tobacco leaf'], ['Stays as', 'Amber, vetiver']], ['diner-jacket', 'smoking-suit'], false]] as const).map(([id, name, f, tone, swatch, line, description, notes, goesWith, has3d]) =>
    make('all', 'fragrance', 'Scent', id, name, '2026-12', {
      line, description, ...(has3d ? { has3d: true } : {}), options: one(195, '100 ml'), finishes: [{ id: f, name: 'Eau de parfum', swatch, tone, shots: [shot(`${id}-front|from the front`), shot(`${id}-angle|at an angle`)] }],
      fit: 'Two sprays, on the collar or the wrist.', details: [['Strength', 'Eau de parfum, 100 ml'], ...notes.map(([a, b]): [string, string] => [a, b])], care: 'Keep it upright, away from heat and light. Flammable.', goesWith: [...goesWith],
    })),
];

export const products = PRODUCTS;
const index = new Map(products.map((p) => [p.id, p]));
export const productById = (id: string) => index.get(id);

// --- ways in ---------------------------------------------------------------------------
export const CATEGORIES: { id: Category; name: string; blurb: string }[] = [
  { id: 'ready-to-wear', name: 'Ready-to-wear', blurb: 'Knits, dresses and shirts for most of the week.' },
  { id: 'eveningwear', name: 'Eveningwear', blurb: 'Satin, tulle and a reason to stay out.' },
  { id: 'tailoring', name: 'Tailoring', blurb: 'Suits and jackets for women and men.' },
  { id: 'outerwear', name: 'Coats', blurb: 'Wool and gabardine, cut to go over everything else.' },
  { id: 'shoes', name: 'Shoes', blurb: 'Heels, boots and loafers.' },
  { id: 'bags', name: 'Bags', blurb: 'Three bags in good leather.' },
  { id: 'accessories', name: 'Accessories', blurb: 'Gloves, and one hat.' },
  { id: 'jewelry', name: 'Jewellery', blurb: 'Twisted metal and pearls.' },
  { id: 'fragrance', name: 'Fragrance', blurb: 'Three scents, one bottle.' },
];
export const isNew = (p: Product) => p.released >= '2026-12';
/** Pages that show a cut of the catalogue: departments, categories, new arrivals and exclusive editions. */
export const EDITS: { id: string; name: string; blurb: string; has: (p: Product) => boolean; category?: Category }[] = [
  { id: 'women', name: 'Women', blurb: 'Dresses, tailoring, coats and everything worn with them.', has: (p) => p.dept !== 'men' },
  { id: 'men', name: 'Men', blurb: 'Suits, overcoats, knitwear and shoes.', has: (p) => p.dept !== 'women' },
  { id: 'new', name: 'New arrivals', blurb: 'What joined the shop this month.', has: isNew },
  ...CATEGORIES.map((c) => ({ ...c, category: c.id, has: (p: Product) => p.category === c.id })),
  { id: 'exclusives', name: 'Exclusive editions', blurb: 'Made in small numbers and not repeated.', has: (p) => !!p.exclusive },
];
export const editById = (id: string) => EDITS.find((e) => e.id === id);

export const COLLECTIONS: Collection[] = [
  { id: 'long-evening', name: 'The Long Evening', season: 'Winter 2026', line: 'Clothes for arriving late and leaving later.', text: 'Seven dresses and one black suit. Most are burgundy, because the rooms we had in mind were lit by candles, and burgundy is what candlelight does to red.',
    pictures: [{ key: 'evening-candles', alt: 'A strapless burgundy gown among burgundy drapes and lit candelabras' }, { key: 'evening-steps', alt: 'A long burgundy satin gown with its train spread over dark stone steps' }, { key: 'evening-tulle', alt: 'A burgundy tulle gown with cloth roses, its train lifted in the air' }],
    products: ['corolle-gown', 'sirene-gown', 'roseraie-gown', 'minuit-dress', 'portefeuille-dress', 'volant-gown', 'nuit-gown', 'smoking-suit'] },
  { id: 'oxblood', name: 'Oxblood', season: 'Winter 2026', line: 'One colour, head to foot.', text: 'Knit, velvet, satin and leather in the same red-brown, side by side. They read as four different colours, which is the point.',
    pictures: [{ key: 'oxblood-thread', alt: 'A red pleated skirt hanging in front of shelves of coloured thread' }, { key: 'oxblood-knit', alt: 'A burgundy knit dress seen from behind, with a small black bag' }, { key: 'oxblood-man', alt: 'A burgundy ribbed rollneck worn against a pale marble wall' }],
    products: ['colonne-dress', 'velours-dress', 'margaux-dress', 'mohair-knit', 'cote-rollneck', 'aubergine-blazer', 'sac-aiguille', 'rouge-pump'] },
  { id: 'grand-air', name: 'Grand Air', season: 'Winter 2026', line: 'Nine coats and somewhere to walk.', text: 'Camel, oatmeal, brick and charcoal. Each coat is cut to go over a jacket, with a collar that turns up when the street gets windy.',
    pictures: [{ key: 'air-door', alt: 'A camel overcoat worn over a green knit dress in front of a black door' }, { key: 'air-brick', alt: 'A long brick-coloured overcoat over a matching rollneck' }, { key: 'air-street', alt: 'A belted oatmeal wool coat worn on a city street' }],
    products: ['camel-overcoat', 'ceinture-coat', 'pluie-trench', 'dune-coat', 'brique-overcoat', 'grand-ulster', 'chevron-overcoat', 'ivoire-overcoat', 'anthracite-coat'] },
  { id: 'fil', name: 'Fil', season: 'All year', line: 'Thread, in metal.', text: 'Fil is French for thread. These pieces are what happens when you twist wire the way a thread is spun and then refuse to stop.',
    pictures: [{ key: 'fil-hoops-gold-detail', alt: 'Two twisted gold hoops lying on burgundy satin' }, { key: 'fil-cuff-gold-angle', alt: 'A twisted gold cuff standing on a block of stone' }, { key: 'aiguille-grenat-detail', alt: 'The brass needle clasp of a garnet leather bag, threaded in red' }],
    products: ['fil-hoops', 'fil-ring', 'fil-cuff', 'sac-aiguille'] },
];
export const collectionById = (id: string) => COLLECTIONS.find((c) => c.id === id);

// --- variants --------------------------------------------------------------------------
export const skuOf = (productId: string, finishId: string, optionId: string) => `${productId}.${finishId}.${optionId}`;
export function parseSku(sku: string) {
  const [pid = '', fid = '', oid = ''] = sku.split('.');
  const product = productById(pid);
  const finish = product?.finishes.find((f) => f.id === fid);
  const option = product?.options.find((o) => o.id === oid);
  return product && finish && option ? { sku, product, finish, option } : null;
}
export type Variant = NonNullable<ReturnType<typeof parseSku>>;
export const allSkus = () => products.flatMap((p) => p.finishes.flatMap((f) => p.options.map((o) => skuOf(p.id, f.id, o.id))));
