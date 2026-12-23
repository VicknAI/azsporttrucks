import type { StudioPack, WheelPhotoMount } from './studio';
import { normalizeParts, partDetails, type PartsSelection } from './parts';
export const views = [
  'side',
  'front-quarter',
  'rear-quarter',
  'front',
] as const;
export type View = (typeof views)[number];
export const viewLabels: Record<View, string> = {
  side: 'Side profile',
  'front-quarter': 'Front three-quarter',
  'rear-quarter': 'Rear three-quarter',
  front: 'Straight front',
};
export type Direction = 'Lowered' | 'Lifted';
export const manufacturers = ['Chevrolet', 'Ford'] as const;
export const fordModels = ['F-100', 'F-150'] as const;
export const stances = [
  { id: 'stock', label: 'Stock', direction: 'Both', offset: 0 },
  { id: 'drop2', label: '2-inch drop', direction: 'Lowered', offset: 8 },
  { id: 'drop4', label: '4-inch drop', direction: 'Lowered', offset: 16 },
  { id: 'drop6', label: '6-inch drop', direction: 'Lowered', offset: 24 },
  { id: 'frame', label: 'Lay frame', direction: 'Lowered', offset: 40 },
  { id: 'lift3', label: '3-inch lift', direction: 'Lifted', offset: -20 },
  { id: 'lift6', label: '6-inch lift', direction: 'Lifted', offset: -38 },
];
export const pickupStanceOptions = [
  { id: 'stock', label: 'Stock' },
  { id: 'drop2', label: '2″ lower' },
  { id: 'drop4', label: '4″ lower' },
  { id: 'frame', label: 'Laying frame' },
] as const;
export const kmcWheelOptions = [
  { id: 'kmc-impact-monoblock-machined', label: 'KMC Impact Forged Monoblock - Raw Machined', pack: 'kmc-impact-monoblock-v1' },
  { id: 'kmc-impact-beadlock-machined', label: 'KMC Impact Forged Beadlock - Raw Machined', pack: 'kmc-impact-beadlock-v1' },
];
export const sizedWheelOptions = [
  { id: 'torq-thrust', label: 'Torq Thrust II', summary: 'American Racing Torq Thrust II' },
  { id: 'rocket-attack', label: 'Rocket Racing Attack — Titanium/Machined', summary: 'Rocket Racing Attack · Titanium/Machined' },
];
export const coysC70 = {
  id: 'coys-c70-xl-20',
  label: 'COYS C-70 XL Forged · 20″ Chrome',
  url: 'https://www.coyswheel.com/c-70-forged',
};
// Staggered sets for OBS and square-body C10 pickups. Each tuple is the common
// diameter, front width and rear width in inches, as listed by the vendor.
export const staggeredWheelStyles = [
  {
    photoPack: 'vn215-torq-thrust-v1',
    id: 'vn215', label: 'VN215 Torq Thrust II', brand: 'American Racing',
    url: 'https://azproperformance.com/collections/1-piece-wheels-obs/products/american-racing-vn215-torq-thrust-set-88-98-obs-staggered-18-22',
    sizes: [[20, 8, 10], [22, 9, 11]],
  },
  {
    photoPack: 'u111-rambler-v1',
    id: 'u111', label: 'U111 Rambler Gunmetal', brand: 'US Mag',
    url: 'https://azproperformance.com/collections/1-piece-wheels-obs/products/us-mag-u111-rambler-gunmetal-set-88-98-obs-staggered-18-22',
    sizes: [[18, 8, 9.5], [20, 8, 9.5], [22, 9, 11]],
  },
  {
    photoPack: 'u121-rambler-v1',
    id: 'u121', label: 'U121 Rambler Black', brand: 'US Mag',
    url: 'https://azproperformance.com/collections/1-piece-wheels-obs/products/us-mag-u121-rambler-black-set-88-98-obs-staggered-18-22',
    sizes: [[20, 8, 9.5], [22, 9, 11]],
  },
  {
    photoPack: 'uc144-obs-v1',
    id: 'uc144', label: 'UC144 OBS Polished', brand: 'US Mag',
    url: 'https://azproperformance.com/collections/1-piece-wheels-obs/products/us-mag-uc144-obs-polished-set-88-98-obs-staggered-20-22',
    sizes: [[20, 8, 10], [22, 9, 10.5]],
  },
  {
    photoPack: 'uc143-scottsdale-v1',
    id: 'uc143', label: 'UC143 Scottsdale Silver', brand: 'US Mag',
    url: 'https://azproperformance.com/collections/1-piece-wheels-obs/products/us-mag-uc143-scottsdale-silver-set-88-98-obs-staggered-20-22',
    c10Url: 'https://azproperformance.com/products/us-mag-uc143-scottsdale-silver-set-63-87-c10-staggered-20-22',
    sizes: [[20, 8.5, 10], [22, 9, 10.5]],
  },
] as const;

export const staggeredWheelSets = staggeredWheelStyles.flatMap((style) =>
  style.sizes.map(([diameter, front, rear]) => ({
    id: `${style.id}-${diameter}`, style, diameter, front, rear,
    label: `${diameter}×${front} front / ${diameter}×${rear} rear`,
  })),
);
export const titan7ProjectPackage = {
  id: 'titan7-tak1-satin-titanium-bfg-project-37',
  label: 'Titan7 T-AK1 — Satin Titanium / 37″ BFG Project',
  wheel: 'Titan7 T-AK1 — Satin Titanium · 17″',
  tire: 'BFGoodrich Baja T/A KR Project · 37×12.50R17',
  artwork: 'ford-f150-1979-titan7-project-v1',
};
export const titan7EvoPackage = {
  id: 'titan7-tak1-satin-titanium-bfg-kr-evo2-37',
  label: 'Titan7 T-AK1 — Satin Titanium / 37″ BFG KR EVO 2.0',
  wheel: titan7ProjectPackage.wheel,
  tire: 'BFGoodrich Desert Racing Baja T/A KR EVO 2.0 · 37×12.50R17',
  artwork: 'ford-f150-1979-titan7-kr-evo2-v2',
};
export const titan7Packages = [titan7ProjectPackage, titan7EvoPackage];
export const trimFields = [
  'grille',
  'headlights',
  'sideMolding',
  'badges',
  'tailgate',
  'bumper',
] as const;
export type TrimField = (typeof trimFields)[number];
export const trimLabels: Record<TrimField, string> = {
  grille: 'Grille treatment',
  headlights: 'Headlights',
  sideMolding: 'Side molding',
  badges: 'Badges',
  tailgate: 'Tailgate trim',
  bumper: 'Bumper finish',
};
export const trimOptions = {
  grille: ['Chrome', 'Black', 'Body color', 'Removed'],
  headlights: ['Model-year placeholder'],
  sideMolding: ['Chrome', 'Black', 'Removed'],
  badges: ['Placeholder badge', 'Removed'],
  tailgate: ['Chrome', 'Body color', 'Removed'],
  bumper: ['Chrome', 'Black', 'Body color', 'Removed'],
};
export const baseTrim: Record<TrimField, string> = {
  grille: 'Chrome',
  headlights: 'Model-year placeholder',
  sideMolding: 'Chrome',
  badges: 'Removed',
  tailgate: 'Chrome',
  bumper: 'Chrome',
};
export const colors = [
  { name: 'Torch red', hex: '#bc252c' },
  { name: 'Graphite', hex: '#424b55' },
  { name: 'Glacier white', hex: '#e5e7e7' },
  { name: 'Deep blue', hex: '#205381' },
  { name: 'Copper', hex: '#aa6538' },
  { name: 'Forest', hex: '#3c6254' },
];
// Screen approximations of the requested period Chevrolet paint shades.
const classicChevroletColors = [
  { name: 'Medium Blue', hex: '#1882af' },
  { name: 'Hugger Orange', hex: '#e45125' },
  { name: 'Dark Green', hex: '#254b3c' },
  { name: 'Red', hex: '#c42b27' },
  { name: 'Ochre', hex: '#a37d26' },
  { name: 'White', hex: '#f2eee3' },
];
export function paintPresetsFor(vehicle: Pick<Vehicle, 'manufacturer' | 'model' | 'year'>) {
  return vehicle.manufacturer === 'Chevrolet' &&
    ['C10', 'K10', 'K5'].includes(vehicle.model) &&
    vehicle.year >= 1967 && vehicle.year <= 1972
    ? classicChevroletColors
    : colors;
}
export const roofs = ['White top', 'Black top', 'Body-color top', 'Top off'];
export const tires = [
  'Street performance',
  'Drag radial/pro-touring',
  'All-terrain',
  'Mud-terrain',
];
export type TireProduct = {
  id: string;
  brand: string;
  model: string;
  sku: string;
  productUrl: string;
  size: string;
  imageAssets: Partial<Record<View, string>>;
  fitmentNotes: string;
};
export const tireCatalog = tires.map((category) => ({
  category,
  products: [] as TireProduct[],
}));
export type Anchor = {
  x: number;
  y: number;
  scale: number;
  rotation: number;
  mask: string | null;
};
export type ViewManifest = {
  studio?: StudioPack;
  assetRoot: string;
  background: string | null;
  body: string | null;
  paintMask: string | null;
  frontEnd: string | null;
  trim: string | null;
  roof: string | null;
  topOffInterior: string | null;
  foregroundMask: string | null;
  anchors: Anchor[];
};
export const geometry: Record<
  View,
  {
    body: string;
    cab: string;
    glass: string;
    front: string;
    bed: string;
    anchors: Anchor[];
  }
> = {
  side: {
    body: 'M100 275 L130 223 L290 223 L300 210 L463 210 L483 238 L680 245 L708 275 L708 321 L100 321 Z',
    cab: 'M285 226 L312 138 L441 138 L487 240 Z',
    glass: 'M305 214 L326 152 L430 152 L460 218 Z',
    front: 'M680 252 L708 271 L708 303 L681 303 Z',
    bed: 'M109 224 L284 224 L284 276 L109 276 Z',
    anchors: [
      { x: 205, y: 325, scale: 1, rotation: 0, mask: null },
      { x: 584, y: 325, scale: 1, rotation: 0, mask: null },
    ],
  },
  'front-quarter': {
    body: 'M85 276 L135 226 L281 216 L452 212 L483 226 L614 222 L737 266 L736 333 L574 350 L85 320 Z',
    cab: 'M267 223 L310 137 L414 125 L475 205 L493 240 Z',
    glass: 'M291 213 L321 151 L403 140 L445 207 Z',
    front: 'M596 252 L727 271 L726 319 L596 330 Z',
    bed: 'M103 229 L267 218 L266 273 L96 281 Z',
    anchors: [
      { x: 181, y: 320, scale: 0.82, rotation: -5, mask: null },
      { x: 505, y: 340, scale: 1, rotation: -5, mask: null },
      { x: 700, y: 324, scale: 0.62, rotation: 0, mask: null },
    ],
  },
  'rear-quarter': {
    body: 'M78 264 L194 224 L418 218 L458 232 L670 243 L725 281 L724 326 L219 350 L78 324 Z',
    cab: 'M414 230 L451 139 L557 151 L619 247 Z',
    glass: 'M440 221 L460 153 L547 165 L580 229 Z',
    front: 'M79 267 L213 248 L213 326 L79 310 Z',
    bed: 'M99 251 L406 224 L406 272 L216 303 L100 285 Z',
    anchors: [
      { x: 153, y: 322, scale: 0.63, rotation: 0, mask: null },
      { x: 280, y: 338, scale: 1, rotation: 5, mask: null },
      { x: 630, y: 325, scale: 0.82, rotation: 5, mask: null },
    ],
  },
  front: {
    body: 'M203 252 L236 218 L565 218 L595 252 L595 335 L203 335 Z',
    cab: 'M235 225 L260 137 L535 137 L564 225 Z',
    glass: 'M257 209 L275 153 L520 153 L541 209 Z',
    front: 'M221 262 L578 262 L578 307 L221 307 Z',
    bed: 'M245 223 L554 223 L554 248 L245 248 Z',
    anchors: [
      { x: 240, y: 325, scale: 0.8, rotation: 0, mask: null },
      { x: 558, y: 325, scale: 0.8, rotation: 0, mask: null },
    ],
  },
};
export type Vehicle = {
  id: string;
  manufacturer: string;
  model: string;
  year: number;
  yearEnd?: number;
  label: string;
  referencePaint?: {
    label: string;
    color: string;
    secondaryColor: string;
    contrastRoof: boolean;
    paintMode?: 'Solid' | 'Two-tone';
  };
  directions: Direction[];
  contrastingRoof: boolean;
  roofOptions: string[];
  roofDescription?: string;
  interiorDescription?: string;
  picturedStanceDescription?: string;
  trim: typeof trimOptions;
  packages: {
    id: string;
    label: string;
    verified: boolean;
    selections: Record<TrimField, string>;
  }[];
  views: Record<View, ViewManifest>;
};
export const vehicles: Vehicle[] = [
  ...['C10', 'K10', 'K5'].flatMap((model) =>
    (model === 'K5'
      ? [1969, 1970, 1971, 1972]
      : [1967, 1968, 1969, 1970, 1971, 1972]
    ).map((year) => ({ manufacturer: 'Chevrolet', model, year })),
  ),
  ...fordModels.flatMap((model) =>
    [1978, 1979].map((year) => ({ manufacturer: 'Ford', model, year })),
  ),
].map((v) => ({
  ...v,
  id: `${v.manufacturer}-${v.model}-${v.year}`,
  label: `${v.year} ${v.manufacturer === 'Ford' ? `Ford ${v.model}` : v.model}`,
  directions:
    v.model === 'C10'
      ? ['Lowered']
      : v.model === 'K10'
        ? ['Lifted']
        : ['Lowered', 'Lifted'],
  contrastingRoof: true,
  roofOptions: v.model === 'K5' ? roofs : [],
  trim: trimOptions,
  packages: [
    {
      id: 'unverified',
      label: 'Factory-style placeholder — unverified',
      verified: false,
      selections: baseTrim,
    },
  ],
  views: Object.fromEntries(
    views.map((view) => [
      view,
      {
        assetRoot: `/designer/final/${v.manufacturer}/${v.model}/${v.year}/${view}`,
        background: null,
        body: null,
        paintMask: null,
        frontEnd: null,
        trim: null,
        roof: null,
        topOffInterior: null,
        foregroundMask: null,
        anchors: geometry[view].anchors,
      },
    ]),
  ) as Record<View, ViewManifest>,
}));
// Only reviewed raster packs are registered here. Keep every other model/year
// on its explicitly labelled schematic until its own artwork is available.
const c10Studio = vehicles.find((v) => v.id === 'Chevrolet-C10-1967')!;
for (const view of views)
  c10Studio.views[view].studio = {
    root: `/designer/studio/chevrolet-c10-1967-color-v4/${view}`,
    paintScene: true,
    width: 768,
    height: 512,
    viewport: [0, 0, 768, 512],
    shadow: { cx: 0, cy: 0, rx: 0, ry: 0 },
    wheels: [],
  };
const c10Reference = vehicles.find(
  (vehicle) => vehicle.id === 'Chevrolet-C10-1971',
)!;
c10Reference.views['side'].studio = {
  viewport: [7, 172, 613, 270],
  wheels: [
    { x: 113.5, height: 101, file: 'wheel-front.png', y: 367.5, width: 105 },
    { x: 487, height: 102, file: 'wheel-rear.png', y: 367, width: 106 },
  ],
  shadow: { rx: 287, ry: 12, cx: 316, cy: 416 },
  height: 627,
  root: '/designer/studio/chevrolet-c10-1971/side',
  width: 627,
};
c10Reference.views['front-quarter'].studio = {
  viewport: [-86.5, 124, 800, 381],
  wheels: [
    { x: 246, height: 154, file: 'wheel-front.png', y: 393, width: 114 },
    { x: 63.5, height: 109, file: 'wheel-rear.png', y: 353.5, width: 71 },
    { x: 512, height: 50, file: 'wheel-far-front.png', y: 422, width: 112 },
  ],
  shadow: { rx: 290, ry: 25, cx: 311, cy: 463 },
  height: 627,
  root: '/designer/studio/chevrolet-c10-1971/front-quarter',
  width: 627,
};
c10Reference.views['rear-quarter'].studio = {
  viewport: [-30, 117, 695, 331],
  wheels: [
    { x: 407, height: 149, file: 'wheel-rear.png', y: 366.5, width: 104 },
    { x: 572.5, height: 112, file: 'wheel-front.png', y: 338, width: 67 },
    { x: 154.5, height: 63, file: 'wheel-far-rear.png', y: 393.5, width: 105 },
  ],
  shadow: { rx: 281, ry: 23, cx: 318, cy: 421 },
  height: 627,
  root: '/designer/studio/chevrolet-c10-1971/rear-quarter',
  width: 627,
};
c10Reference.views['front'].studio = {
  viewport: [-181, 55, 983, 468],
  wheels: [
    { x: 89, height: 85, file: 'wheel-left.png', y: 456.5, width: 92 },
    { x: 524, height: 87, file: 'wheel-right.png', y: 455.5, width: 90 },
  ],
  shadow: { rx: 275, ry: 22, cx: 306, cy: 494 },
  height: 627,
  root: '/designer/studio/chevrolet-c10-1971/front',
  width: 627,
};
// Reviewed source geometry uses intact studio scenes with separate paint layers.
for (const model of ['C10', 'K10'])
  for (const year of [1969, 1970, 1971, 1972]) {
    const vehicle = vehicles.find(
      (v) => v.id === `Chevrolet-${model}-${year}`,
    )!;
    const sourceYear = year <= 1970 ? 1970 : model === 'C10' ? 1971 : 1972;
    for (const view of views)
      vehicle.views[view].studio = {
        root: `/designer/studio/chevrolet-${model.toLowerCase()}-${sourceYear}-color-v${model === 'C10' ? sourceYear === 1971 ? 6 : 4 : sourceYear === 1970 ? 5 : 4}/${view}`,
        paintScene: true,
        width: 768,
        height: 512,
        viewport: [0, 0, 768, 512],
        shadow: { cx: 0, cy: 0, rx: 0, ry: 0 },
        wheels: [],
      };
  }
const k10Studio1967 = vehicles.find((v) => v.id === 'Chevrolet-K10-1967')!;
for (const view of views)
  k10Studio1967.views[view].studio = {
    root: `/designer/studio/chevrolet-k10-1967-color-v3/${view}`,
    paintScene: true,
    width: 768,
    height: 512,
    viewport: [0, 0, 768, 512],
    shadow: { cx: 0, cy: 0, rx: 0, ry: 0 },
    wheels: [],
  };
const k10Studio1968 = vehicles.find((v) => v.id === 'Chevrolet-K10-1968')!;
for (const view of views)
  k10Studio1968.views[view].studio = {
    root: `/designer/studio/chevrolet-k10-1968-color-v2/${view}`,
    paintScene: true,
    width: 768,
    height: 512,
    viewport: [0, 0, 768, 512],
    shadow: { cx: 0, cy: 0, rx: 0, ry: 0 },
    wheels: [],
  };
const c10Studio1968 = vehicles.find((v) => v.id === 'Chevrolet-C10-1968')!;
for (const view of views)
  c10Studio1968.views[view].studio = {
    root: `/designer/studio/chevrolet-c10-1968-color-v2/${view}`,
    paintScene: true,
    width: 768,
    height: 512,
    viewport: [0, 0, 768, 512],
    shadow: { cx: 0, cy: 0, rx: 0, ry: 0 },
    wheels: [],
  };
for (const year of [1969, 1970, 1971, 1972]) {
const k5Studio = vehicles.find((v) => v.id === `Chevrolet-K5-${year}`)!;
const sourceYear = year <= 1970 ? 1970 : 1972;
for (const view of views) {
  const cleanedPaint = view === 'side' || view === 'front-quarter';
  k5Studio.views[view].studio = {
    root: `/designer/studio/chevrolet-k5-${sourceYear}-color-v${cleanedPaint ? 7 : 6}/top-on/${view}`,
    openTopRoot: `/designer/studio/chevrolet-k5-${sourceYear}-color-v${cleanedPaint ? 7 : 5}/top-off/${view}`,
    paintScene: true,
    width: 768,
    height: 512,
    viewport: [0, 0, 768, 512],
    shadow: { cx: 0, cy: 0, rx: 0, ry: 0 },
    wheels: [],
  };
}
}
export const wheelCatalog = [
  {
    id: 'street-temp',
    name: 'Street / pro-touring mock wheel',
    brand: null,
    model: null,
    sku: null,
    diameter: null,
    width: null,
    finish: 'Silver placeholder',
    productUrl: null,
    intendedUse: 'Street / pro-touring',
    fitmentNotes: 'Unverified visual placeholder. Not a purchasable product.',
    spokes: 5,
    assetPack: Object.fromEntries(views.map((v) => [v, null])) as Record<
      View,
      string | null
    >,
  },
  {
    id: 'offroad-temp',
    name: 'Off-road mock wheel',
    brand: null,
    model: null,
    sku: null,
    diameter: null,
    width: null,
    finish: 'Dark placeholder',
    productUrl: null,
    intendedUse: 'Off-road',
    fitmentNotes: 'Unverified visual placeholder. Not a purchasable product.',
    spokes: 8,
    assetPack: Object.fromEntries(views.map((v) => [v, null])) as Record<
      View,
      string | null
    >,
  },
];
for (const [model, assetModel] of [['F-100', 'f100'], ['F-150', 'f150']])
  for (const year of [1978, 1979]) {
    const fordStudio = vehicles.find((v) => v.id === `Ford-${model}-${year}`)!;
    for (const view of views) fordStudio.views[view].studio = {
      root: `/designer/studio/ford-${assetModel}-${year}-color-v${model === 'F-100' ? 2 : 1}/${view}`,
      paintScene: true,
      width: 768, height: 512, viewport: [0, 0, 768, 512],
      shadow: { cx: 0, cy: 0, rx: 0, ry: 0 }, wheels: [],
    };
  }

// Square bodies are selected as a year group, with their own body and paint pack.
const squarebodyTemplate = vehicles.find((v) => v.id === 'Chevrolet-K10-1972')!;
const squarebodyK10: Vehicle = {
  ...squarebodyTemplate,
  id: 'Chevrolet-K10-1973-1974',
  year: 1973,
  yearEnd: 1974,
  label: '1973–1974 K10',
  views: Object.fromEntries(views.map((view): [View, ViewManifest] => [view, {
    ...squarebodyTemplate.views[view],
    assetRoot: `/designer/final/Chevrolet/K10/1973-1974/${view}`,
    studio: {
      root: `/designer/studio/chevrolet-k10-1973-1974-color-v4/${view}`,
      paintScene: true,
      width: 768,
      height: 512,
      viewport: [0, 0, 768, 512],
      shadow: { cx: 0, cy: 0, rx: 0, ry: 0 },
      wheels: [],
    },
  }])) as Record<View, ViewManifest>,
};
vehicles.splice(vehicles.indexOf(squarebodyTemplate) + 1, 0, squarebodyK10);
const squarebody1976: Vehicle = {
  ...squarebodyK10,
  id: 'Chevrolet-K10-1975-1976',
  year: 1975,
  yearEnd: 1976,
  label: '1975–1976 K10',
  views: Object.fromEntries(views.map((view) => [view, {
    ...squarebodyK10.views[view],
    assetRoot: `/designer/final/Chevrolet/K10/1975-1976/${view}`,
    studio: {
      ...squarebodyK10.views[view].studio!,
      root: `/designer/studio/chevrolet-k10-1975-1976-color-v2/${view}`,
    },
  }])) as Record<View, ViewManifest>,
};
vehicles.splice(vehicles.indexOf(squarebodyK10) + 1, 0, squarebody1976);
const squarebody1977: Vehicle = {
  ...squarebody1976,
  id: 'Chevrolet-K10-1977-1979',
  year: 1977,
  yearEnd: 1979,
  label: '1977–1979 K10',
  referencePaint: {
    label: 'Tan / white reference look',
    color: '#c4a574',
    secondaryColor: '#f1eee5',
    contrastRoof: true,
  },
  views: Object.fromEntries(views.map((view) => [view, {
    ...squarebody1976.views[view],
    assetRoot: `/designer/final/Chevrolet/K10/1977-1979/${view}`,
    studio: {
      ...squarebody1976.views[view].studio!,
      root: `/designer/studio/chevrolet-k10-1977-1979-color-v2/${view}`,
    },
  }])) as Record<View, ViewManifest>,
};
vehicles.splice(vehicles.indexOf(squarebody1976) + 1, 0, squarebody1977);
const squarebody1980: Vehicle = {
  ...squarebody1977,
  id: 'Chevrolet-K10-1980',
  year: 1980,
  yearEnd: undefined,
  label: '1980 K10',
  referencePaint: {
    label: 'Blue reference look',
    color: '#1678ba',
    secondaryColor: '#f1eee5',
    contrastRoof: false,
    paintMode: 'Solid',
  },
  views: Object.fromEntries(views.map((view) => [view, {
    ...squarebody1977.views[view],
    assetRoot: `/designer/final/Chevrolet/K10/1980/${view}`,
    studio: {
      ...squarebody1977.views[view].studio!,
      root: `/designer/studio/chevrolet-k10-1980-color-v1/${view}`,
    },
  }])) as Record<View, ViewManifest>,
};
vehicles.splice(vehicles.indexOf(squarebody1977) + 1, 0, squarebody1980);
const squarebody1983: Vehicle = {
  ...squarebodyK10,
  id: 'Chevrolet-K10-1983-1984',
  year: 1983,
  yearEnd: 1984,
  label: '1983–1984 K10',
  referencePaint: {
    label: 'Navy / silver reference look',
    color: '#263d58',
    secondaryColor: '#b8bec5',
    contrastRoof: false,
  },
  views: Object.fromEntries(views.map((view) => [view, {
    ...squarebodyK10.views[view],
    assetRoot: `/designer/final/Chevrolet/K10/1983-1984/${view}`,
    studio: {
      ...squarebodyK10.views[view].studio!,
      root: `/designer/studio/chevrolet-k10-1983-1984-color-v1/${view}`,
    },
  }])) as Record<View, ViewManifest>,
};
vehicles.splice(vehicles.indexOf(squarebody1980) + 1, 0, squarebody1983);
const squarebody1981: Vehicle = {
  ...squarebody1983,
  id: 'Chevrolet-K10-1981-1982',
  year: 1981,
  yearEnd: 1982,
  label: '1981–1982 K10',
  referencePaint: {
    label: 'White reference look',
    color: '#e5e7e7',
    secondaryColor: '#b8bec5',
    contrastRoof: false,
    paintMode: 'Solid',
  },
  views: Object.fromEntries(views.map((view) => [view, {
    ...squarebody1983.views[view],
    assetRoot: `/designer/final/Chevrolet/K10/1981-1982/${view}`,
    studio: {
      ...squarebody1983.views[view].studio!,
      root: `/designer/studio/chevrolet-k10-1981-1982-color-v1/${view}`,
    },
  }])) as Record<View, ViewManifest>,
};
vehicles.splice(vehicles.indexOf(squarebody1983), 0, squarebody1981);
const squarebody1986: Vehicle = {
  ...squarebody1983,
  id: 'Chevrolet-K10-1985-1987',
  year: 1985,
  yearEnd: 1987,
  label: '1985–1987 K10',
  referencePaint: {
    label: 'Black reference look',
    color: '#17191c',
    secondaryColor: '#b8bec5',
    contrastRoof: false,
    paintMode: 'Solid',
  },
  views: Object.fromEntries(views.map((view) => [view, {
    ...squarebody1983.views[view],
    assetRoot: `/designer/final/Chevrolet/K10/1985-1987/${view}`,
    studio: {
      ...squarebody1983.views[view].studio!,
      root: `/designer/studio/chevrolet-k10-1985-1987-color-v1/${view}`,
    },
  }])) as Record<View, ViewManifest>,
};
vehicles.splice(vehicles.indexOf(squarebody1983) + 1, 0, squarebody1986);

// Combine K10 years that already share a complete studio pack. Keep the old
// exact-year IDs as input aliases so saved drafts and shared builds still load.
const legacyVehicleGroups = new Map<string, string>();
for (const firstYear of [1969, 1971]) {
  const firstIndex = vehicles.findIndex((v) => v.id === `Chevrolet-K10-${firstYear}`);
  const first = vehicles[firstIndex];
  const lastYear = firstYear + 1;
  const id = `Chevrolet-K10-${firstYear}-${lastYear}`;
  for (const year of [firstYear, lastYear]) {
    legacyVehicleGroups.set(`Chevrolet-K10-${year}`, id);
  }
  vehicles.splice(firstIndex, 2, {
    ...first,
    id,
    yearEnd: lastYear,
    label: `${firstYear}–${lastYear} K10`,
  });
}

// Earlier 2WD bodies have aligned paint layers at all four ride heights.
// Square-body C10 groups use their own complete packs, registered separately below.
for (const vehicle of vehicles.filter((v) => (v.model === 'C10' && v.year <= 1972) || v.model === 'F-100')) {
  const sourceYear = vehicle.model === 'C10'
    ? vehicle.year <= 1968 ? vehicle.year : vehicle.year <= 1970 ? 1970 : 1971
    : vehicle.year;
  const family = vehicle.model === 'C10' ? 'chevrolet-c10' : 'ford-f100';
  const stanceVersion = vehicle.model === 'F-100' || (vehicle.model === 'C10' && sourceYear === 1967) ? 2 : 1;
  const repairedFrame = (stance: string) => vehicle.model === 'F-100' && stance === 'frame';
  for (const view of views) {
    vehicle.views[view].studio!.stanceRoots = Object.fromEntries(
      ['drop2', 'drop4', 'frame'].map((stance) => [stance, `/designer/studio/${family}-${sourceYear}-stance-v${repairedFrame(stance) ? 3 : stanceVersion}/${stance}/${view}`]),
    );
    // Reuse the approved 1971/72 wheel pack; each other body family is aligned
    // to its own tire positions and stance masks.
    const wheelFamily = family === 'chevrolet-c10' && sourceYear === 1971
      ? 'c10-1971' : `${family}-${sourceYear}`;
    vehicle.views[view].studio!.wheelScenes = Object.fromEntries(
      ['18', '20'].map((size) => [`torq-thrust-${size}`, Object.fromEntries(
        ['stock', 'drop2', 'drop4', 'frame'].map((stance) => [stance, `/designer/wheels/${wheelFamily}-torq-v${repairedFrame(stance) ? 2 : 1}/${size}/${stance}/${view}.png`]),
      )]),
    );
    if (vehicle.model === 'C10') {
      for (const size of ['18', '20']) vehicle.views[view].studio!.wheelScenes![`rocket-attack-${size}`] = Object.fromEntries(
        ['stock', 'drop2', 'drop4', 'frame'].map((stance) => [stance, `/designer/wheels/${family}-${sourceYear}-rocket-attack-v1/${size}/${stance}/${view}.png`]),
      );
    }
  }
}

// Replacement wheel faces follow each 4WD body's existing tires and ride height.
for (const vehicle of vehicles.filter((v) => ['K10', 'K5', 'F-150'].includes(v.model))) {
  const sourceYear = vehicle.model === 'K10' && vehicle.year >= 1973
    ? vehicle.yearEnd ? `${vehicle.year}-${vehicle.yearEnd}` : vehicle.year
    : vehicle.model === 'K10' && vehicle.year >= 1969
    ? vehicle.year <= 1970 ? 1970 : 1972
    : vehicle.model === 'K5' ? vehicle.year <= 1970 ? 1970 : 1972 : vehicle.year;
  const family = vehicle.model === 'F-150' ? 'ford-f150' : `chevrolet-${vehicle.model.toLowerCase()}`;
  const wheelVersion = vehicle.id === squarebodyK10.id ? 'v4'
    : [squarebody1976.id, squarebody1977.id].includes(vehicle.id) ? 'v2' : 'v1';
  for (const view of views) {
    // K5 side scenes include the same bounded hood cleanup as the base pack.
    const viewWheelVersion = vehicle.model === 'K5' && view === 'side' ? 'v2' : wheelVersion;
    const wheelRoot = `/designer/wheels/${family}-${sourceYear}-baja-${viewWheelVersion}`;
    const blackWheelRoot = `/designer/wheels/${family}-${sourceYear}-baja-black-${viewWheelVersion}`;
    vehicle.views[view].studio!.wheelScenes = {
      'baja-polished': { stock: `${wheelRoot}/${vehicle.model === 'K5' ? 'top-on/' : ''}${view}.png` },
      'baja-black': { stock: `${blackWheelRoot}/${vehicle.model === 'K5' ? 'top-on/' : ''}${view}.png` },
    };
    if (vehicle.model === 'K5') vehicle.views[view].studio!.openTopWheelScenes = {
      'baja-polished': { stock: `${wheelRoot}/top-off/${view}.png` },
      'baja-black': { stock: `${blackWheelRoot}/top-off/${view}.png` },
    };
    for (const wheel of kmcWheelOptions) {
      const root = `/designer/wheels/${family}-${sourceYear}-${wheel.pack.replace(/-v1$/, `-${viewWheelVersion}`)}`;
      vehicle.views[view].studio!.wheelScenes![wheel.id] = {
        stock: `${root}/${vehicle.model === 'K5' ? 'top-on/' : ''}${view}.png`,
      };
      if (vehicle.model === 'K5') vehicle.views[view].studio!.openTopWheelScenes![wheel.id] = {
        stock: `${root}/top-off/${view}.png`,
      };
    }
  }
}

// This wheel-and-tire package belongs only to the 1979 F-150. All four
// scenes retain the existing body and paint masks and replace the tire regions.
const titan7F150 = vehicles.find((vehicle) => vehicle.id === 'Ford-F-150-1979')!;
for (const view of views) for (const wheelPackage of titan7Packages) {
  titan7F150.views[view].studio!.wheelScenes![wheelPackage.id] = {
    stock: `/designer/wheels/${wheelPackage.artwork}/${view}.webp`,
  };
}

// Lowered K5 packs preserve the existing stock/off-road scenes and supply
// separate street-tire paint layers for each hardtop state and ride height.
for (const vehicle of vehicles.filter((v) => v.model === 'K5')) {
  const sourceYear = vehicle.year <= 1970 ? 1970 : 1972;
  const family = `chevrolet-k5-${sourceYear}`;
  for (const view of views) {
    const pack = vehicle.views[view].studio!;
    for (const top of ['top-on', 'top-off'] as const) {
      const repairedRoof = (stance: string) => top === 'top-on' && stance === 'frame' && view === 'rear-quarter';
      const roots = Object.fromEntries(['drop2', 'drop4', 'frame'].map((stance) =>
        [stance, `/designer/studio/${family}-street-stance-v${repairedRoof(stance) ? 4 : 3}/${top}/${stance}/${view}`]));
      if (top === 'top-on') pack.stanceRoots = roots;
      else pack.openTopStanceRoots = roots;
      const wheelScenes = top === 'top-on' ? pack.wheelScenes! : pack.openTopWheelScenes!;
      for (const wheel of sizedWheelOptions)
      for (const size of ['18', '20']) wheelScenes[`${wheel.id}-${size}`] = Object.fromEntries(
        ['drop2', 'drop4', 'frame'].map((stance) => [stance,
          `/designer/wheels/${family}-${wheel.id === 'torq-thrust' ? 'torq' : 'rocket-attack'}-v${repairedRoof(stance) ? 5 : 4}/${top}/${size}/${stance}/${view}.png`]),
      );
    }
  }
}

// Add the later Blazers after early-K5 wheel/stance registration, so none of
// their views can inherit the 1970/1972 body or suspension artwork.
const laterK5Template = vehicles.find((vehicle) => vehicle.id === 'Chevrolet-K5-1972')!;
const laterK5s: Vehicle[] = [1973, 1975].map((year) => {
  const years = year === 1973 ? '1973-1974' : '1975';
  const family = `chevrolet-k5-${years}`;
  const stockWheels = [
    { id: 'baja-polished', pack: 'baja-v1' },
    { id: 'baja-black', pack: 'baja-black-v1' },
    ...kmcWheelOptions,
  ];
  return {
    ...laterK5Template,
    id: `Chevrolet-K5-${years}`,
    year,
    yearEnd: year === 1973 ? 1974 : undefined,
    label: `${years.replace('-', '–')} K5`,
    contrastingRoof: false,
    roofOptions: [...roofs],
    roofDescription: 'Choose a white, black, or body-color full hardtop, or Top off to reveal the blue interior and white roll bar.',
    interiorDescription: 'Blue upholstery and a white roll bar',
    picturedStanceDescription: 'As pictured keeps the reference factory-style height and thin-whitewall street tires. Choose a lower ride height to compare street wheels and tires.',
    referencePaint: {
      label: 'Teal / white reference look', color: '#176572', secondaryColor: '#f1eee5',
      contrastRoof: false, paintMode: 'Two-tone',
    },
    views: Object.fromEntries(views.map((view): [View, ViewManifest] => {
      const stanceRoots = (top: string) => Object.fromEntries(['drop2', 'drop4', 'frame'].map((stance) =>
        [stance, `/designer/studio/${family}-street-stance-v2/${top}/${stance}/${view}`]));
      const wheelScenes = (top: string): NonNullable<StudioPack['wheelScenes']> => ({
        ...Object.fromEntries(stockWheels.map((wheel) => [wheel.id, {
          stock: `/designer/wheels/${family}-${wheel.pack}/${top}/${view}.png`,
        }])),
        ...Object.fromEntries(sizedWheelOptions.flatMap((wheel) => ['18', '20'].map((size) => [
          `${wheel.id}-${size}`,
          Object.fromEntries(['drop2', 'drop4', 'frame'].map((stance) => [stance,
            `/designer/wheels/${family}-${wheel.id === 'torq-thrust' ? 'torq' : 'rocket-attack'}-v1/${top}/${size}/${stance}/${view}.png`,
          ])),
        ]))),
      });
      return [view, {
        ...laterK5Template.views[view],
        assetRoot: `/designer/final/Chevrolet/K5/${years}/${view}`,
        anchors: laterK5Template.views[view].anchors.map((anchor) => ({ ...anchor })),
        studio: {
          root: `/designer/studio/${family}-color-v2/top-on/${view}`,
          openTopRoot: `/designer/studio/${family}-color-v2/top-off/${view}`,
          stanceRoots: stanceRoots('top-on'), openTopStanceRoots: stanceRoots('top-off'),
          wheelScenes: wheelScenes('top-on'), openTopWheelScenes: wheelScenes('top-off'),
          paintScene: true, width: 768, height: 512, viewport: [0, 0, 768, 512],
          shadow: { cx: 0, cy: 0, rx: 0, ry: 0 }, wheels: [],
        },
      }];
    })) as Record<View, ViewManifest>,
  };
});
vehicles.splice(vehicles.indexOf(laterK5Template) + 1, 0, ...laterK5s);

// Register cab corrections after related packs are constructed, keeping each
// contour local to the specific model group and view that it was traced for.
squarebody1976.views['rear-quarter'].studio!.cabMaskExtension =
  'M535 19 C551 19 566 23 575 33 C568 32 561 36 562 46 L574.6 125.96 L550 125.35 L550 113 C558 111 559 106 557 95 L551 50 C549 39 544 37 535 37 Z';

// Close the unpainted strip between the late cab's door seam and rear pillar.
squarebody1986.views.side.studio!.cabMaskExtension =
  'M402 94.8 C407 94.8 410 99 411.2 106 C413.7 121 416 145 418.5 165 L418 177 L437 177 L429 89 L414 87 L402 89 Z';
squarebody1986.views['rear-quarter'].studio!.cabMaskExtension =
  'M535 19 C552 19 567 23 576 31 C570 31 566 33 565 44 L577.73 133.09 L554 131.8 L548 113 C554 111 554 105 553 96 L546 49 C544 41 540 38 535 38 Z';

// C10s use complete photos per stance. Trace each family’s fender openings
// at full drop, then move just the clip up for the other three heights.
// The first hub is the front axle, even in the passenger-side rear view.
const c10Rims = {
  early: {
    side: {
      hubs: [[136, 316.5, 35.6, 37, 0, 0], [591, 317, 35.4, 37, 0, 0]],
      openings: 'M69 335 Q71 293 105 292 Q146 290 170 294 Q197 295 205 338 V460 H69 Z M520 340 Q529 299 551 297 Q593 290 628 296 Q651 297 661 329 V460 H520 Z',
      rise: { stock: 58, drop2: 49, drop4: 40, frame: 0 },
    },
    'front-quarter': {
      hubs: [[422.5, 333.5, 23, 41, 2, -1], [656, 313.5, 15.8, 33, 3, -1]],
      openings: 'M371 391 Q388 387 393 339 C398 306 410 303 438 302 Q471 298 472 322 V470 H371 Z M608 369 Q626 359 635 317 Q640 296 665 296 Q697 290 695 313 V460 H608 Z',
      rise: { stock: 66, drop2: 55, drop4: 44, frame: 0 },
    },
    'rear-quarter': {
      hubs: [[692.5, 287.5, 15.3, 33.5, 4, -1], [479.5, 309.5, 19.3, 41.5, 3, -1]],
      openings: 'M422 361 Q439 353 450 311 C460 277 465 276 493 276 Q534 271 532 301 V470 H422 Z M651 355 Q670 349 681 300 Q686 273 701 275 Q723 273 723 292 V446 H651 Z',
      rise: { stock: 78, drop2: 66, drop4: 54, frame: 0 },
    },
    front: { hubs: [] },
  },
  late: {
    side: {
      hubs: [[130, 315.5, 35.4, 36.9, 0, 0], [592, 316, 35.4, 36.9, 0, 0]],
      openings: 'M64 338 C67 297 80 294 108 293 H163 Q196 292 200 322 V460 H64 Z M520 340 Q526 296 558 298 Q610 295 637 300 Q659 302 663 335 V460 H520 Z',
      rise: { stock: 58, drop2: 49, drop4: 40, frame: 0 },
    },
    'front-quarter': {
      hubs: [[416.5, 343, 22.5, 40, 2, -1], [670.5, 315.5, 15.8, 32.5, 2, -1]],
      openings: 'M360 405 Q373 397 379 355 C386 311 395 306 428 305 Q465 300 464 332 V470 H360 Z M617 366 Q633 363 641 326 Q645 302 668 301 Q708 295 707 315 V460 H617 Z',
      rise: { stock: 66, drop2: 55, drop4: 44, frame: 0 },
    },
    'rear-quarter': {
      hubs: [[704.5, 282, 14.8, 32, 3, -1], [484, 304.5, 19.7, 39.6, 3, -1]],
      openings: 'M426 361 Q439 354 451 315 C459 280 466 278 495 278 Q536 275 536 300 V470 H426 Z M665 350 Q679 341 687 302 Q691 277 710 276 Q735 272 733 290 V446 H665 Z',
      rise: { stock: 78, drop2: 66, drop4: 54, frame: 0 },
    },
    front: { hubs: [] },
  },
} as const;

// Each square-body C10 has its own 2WD street-tire scenes, aligned paint layers,
// and wheel/stance variants. K10 cab corrections are baked into these masks.
const squarebodyC10Groups: Vehicle[] = [
  squarebodyK10, squarebody1976, squarebody1977, squarebody1980,
  squarebody1981, squarebody1983, squarebody1986,
].map((source) => {
  const years = source.yearEnd ? `${source.year}-${source.yearEnd}` : String(source.year);
  const family = `chevrolet-c10-${years}`;
  const rims = c10Rims[source.year < 1981 ? 'early' : 'late'];
  const referencePaint: NonNullable<Vehicle['referencePaint']> = source.referencePaint
    ? { ...source.referencePaint }
    : {
      label: source.year === 1973 ? 'Blue / white reference look' : 'Orange / white reference look',
      color: source.year === 1973 ? '#237cae' : '#d34b20',
      secondaryColor: '#e5e7e7',
      contrastRoof: source.year === 1973,
      paintMode: 'Two-tone',
    };
  return {
    ...source,
    id: `Chevrolet-C10-${years}`,
    model: 'C10',
    label: `${years.replace('-', '–')} C10`,
    directions: ['Lowered'],
    referencePaint,
    views: Object.fromEntries(views.map((view): [View, ViewManifest] => [view, {
      ...source.views[view],
      assetRoot: `/designer/final/Chevrolet/C10/${years}/${view}`,
      anchors: source.views[view].anchors.map((anchor) => ({ ...anchor })),
      studio: {
        root: `/designer/studio/${family}-color-v1/${view}`,
        rimMount: { ...rims[view], profileHubs: rims.side.hubs },
        paintScene: true,
        width: 768,
        height: 512,
        viewport: [0, 0, 768, 512],
        shadow: { cx: 0, cy: 0, rx: 0, ry: 0 },
        wheels: [],
        stanceRoots: Object.fromEntries(['drop2', 'drop4', 'frame'].map((stance) =>
          [stance, `/designer/studio/${family}-stance-v1/${stance}/${view}`])),
        wheelScenes: {
          'street-temp': Object.fromEntries(['stock', 'drop2', 'drop4', 'frame'].map((stance) =>
            [stance, `/designer/wheels/${family}-stock-rally-v1/${stance}/${view}.png`])),
          ...Object.fromEntries(sizedWheelOptions.flatMap((wheel) =>
            ['18', '20'].map((size) => [`${wheel.id}-${size}`, Object.fromEntries(
              ['stock', 'drop2', 'drop4', 'frame'].map((stance) => [stance,
                `/designer/wheels/${family}-${wheel.id === 'torq-thrust' ? 'torq' : 'rocket-attack'}-v1/${size}/${stance}/${view}.png`]),
            )]))),
        },
      },
    }])) as Record<View, ViewManifest>,
  };
});
vehicles.splice(vehicles.findIndex((vehicle) => vehicle.model === 'K10'), 0, ...squarebodyC10Groups);

// The 1979 Bronco has its own lifted body and removable rear cap. Its fixed
// steel front cab stays body color; optional wheels use Bronco-specific scenes.
const bronco1979: Vehicle = {
  id: 'Ford-Bronco-1979',
  manufacturer: 'Ford',
  model: 'Bronco',
  year: 1979,
  label: '1979 Ford Bronco',
  directions: ['Lifted'],
  contrastingRoof: false,
  roofOptions: [...roofs],
  trim: trimOptions,
  packages: [{ id: 'unverified', label: 'Factory-style placeholder — unverified', verified: false, selections: { ...baseTrim } }],
  referencePaint: {
    label: 'Blue / white reference look',
    color: '#1f4e73',
    secondaryColor: '#e5e7e7',
    contrastRoof: false,
    paintMode: 'Two-tone',
  },
  views: Object.fromEntries(views.map((view): [View, ViewManifest] => [view, {
    assetRoot: `/designer/final/Ford/Bronco/1979/${view}`,
    background: null,
    body: null,
    paintMask: null,
    frontEnd: null,
    trim: null,
    roof: null,
    topOffInterior: null,
    foregroundMask: null,
    anchors: geometry[view].anchors.map((anchor) => ({ ...anchor })),
    studio: {
      root: `/designer/studio/ford-bronco-1979-color-v4/top-on/${view}`,
      openTopRoot: `/designer/studio/ford-bronco-1979-color-v${view === 'rear-quarter' ? 5 : 4}/top-off/${view}`,
      paintScene: true,
      width: 768,
      height: 512,
      viewport: [0, 0, 768, 512],
      shadow: { cx: 0, cy: 0, rx: 0, ry: 0 },
      wheels: [],
    },
  }])) as Record<View, ViewManifest>,
};
vehicles.push(bronco1979);

// The aligned source sheet supplies the inner wheel faces, retaining the
// original outer lips. The details stay independent of paint and top state.
const broncoWheelDetails: Partial<Record<View, { offset: [number, number]; faces: [number, number, number, number][] }>> = {
  side: { offset: [0, 0], faces: [[143, 355, 37, 38], [571, 356, 35, 37]] },
  'front-quarter': { offset: [-768, 0], faces: [[385, 390, 25, 43], [652, 369, 18, 36]] },
  'rear-quarter': { offset: [0, -512], faces: [[477, 369, 23, 43], [709, 343, 15, 34], [225, 193, 30, 42]] },
};
const broncoWheelPacks = [
  { id: 'baja-polished', pack: 'baja-v1' },
  { id: 'baja-black', pack: 'baja-black-v1' },
  ...kmcWheelOptions,
];
for (const view of views) {
  const pack = bronco1979.views[view].studio!;
  for (const top of ['top-on', 'top-off'] as const) {
    const scenes = Object.fromEntries(broncoWheelPacks.map((wheel) => [wheel.id, {
      stock: `/designer/wheels/ford-bronco-1979-${wheel.pack.replace(/-v1$/, top === 'top-off' && view === 'rear-quarter' ? '-v3' : view === 'front-quarter' ? '-v2' : '-v1')}/${top}/${view}.png`,
    }]));
    if (top === 'top-on') pack.wheelScenes = scenes;
    else pack.openTopWheelScenes = scenes;
  }
  const detail = broncoWheelDetails[view];
  if (detail) pack.detailOverlay = {
    file: '/designer/studio/ford-bronco-1979-color-v2/wheel-details.png',
    clipPath: detail.faces.map(([cx, cy, rx, ry]) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`).join(''),
    offset: detail.offset,
    size: [1536, 1024],
    baseSceneOnly: true,
  };
}

// Register aligned Rocker masks after copied packs are constructed so other
// vehicle families cannot inherit a paint region traced for a different body.
for (const vehicle of vehicles.filter((vehicle) => ['K10', 'K5'].includes(vehicle.model)))
  for (const view of views) vehicle.views[view].studio!.rockerPaint = true;
// Early K10s use their existing four-wheel-drive Rocker masks exclusively.
for (const vehicle of [k10Studio1967, k10Studio1968])
  for (const view of views) vehicle.views[view].studio!.rockerOnly = 'mask';

// Both early C10s share the same lower crease. Follow the vertical shift
// of each view's body mask, keeping the secondary paint below the tailgate.
const earlyC10Rocker = {
  side: { path: 'M0 292 L74 289 L214 283 L435 279 L530 276 L656 272 L768 269 V512 H0Z', offsets: { drop2: 8, drop4: 16, frame: 36 } },
  'front-quarter': { path: 'M322 313 L347 310 L453 293 L581 278 L634 272 L700 261 L745 256 V512 H322Z', offsets: { drop2: 10, drop4: 20, frame: 41 } },
  'rear-quarter': { path: 'M55 272 L428 281 L453 277 L501 270 L564 265 L665 250 L715 246 V512 H55Z', offsets: { drop2: 10, drop4: 20, frame: 41 } },
  // The front bumper hides the rockers head-on.
  front: { path: 'M0 0Z', offsets: { drop2: 9, drop4: 18, frame: 30 } },
};
// Stop the contrasting paint at the window sills and A-pillars. Keep
// the 1967 small back window and the 1968 panoramic glass independent.
const earlyCabEdges = {
  side: 'M246 186 L300 99 H438 V190 L401 190 Q407 186 406 177 L403 141 Q402 125 392 125 H326 L275 190 H265Z',
  'front-quarter': 'M232 174 L281 80 H555 L568 181 L549 181 L538 120 Q535 108 530 108 H489 L470 182 L450 178 Q456 174 459 164 L476 104 L284 105 L240 174Z',
  'rear-quarter': 'M270 146 L292 38 H610 L635 150 L627 150 L598 71 L574 69 L587 149.5 L557 149Z',
  front: 'M193 146.5 L220 25 H545 L572 146.5 H552 Q560 142 555 126 L535 55 Q382 49 230 55 L209 132 Q206 142 214 146.5Z',
};
const earlyCabGlass = {
  side: 'M278 187 L324 128 L318 183Z',
  'front-quarter': 'M243 171 L286 106 H476 L459 164 Q456 175 450 176Z M472 179 L485 130 L486 177Z',
  'rear-quarter': 'M576 71 L597 74 L625 148 L587 148Z',
  front: 'M230 57 Q385 50 536 57 L557 137 Q558 142 551 143 H214 Q208 141 210 134Z',
};

// Follow the lower sill, bumper and tire contact points in the fully dropped
// scenes. The shadow recedes under the bumpers and meets the floor at the tires.
const earlyC10Floor = {
  side: {
    edge: 'M8 336 Q29 334 32 351 Q35 357 41 357 L58 356 Q105 358 130 364 L159 364 Q180 362 217 361 L231 361 L412 358 L435 356 L522 353 Q554 355 572 363 L603 363 Q620 360 634 355 L658 346 L727 336 L738 335 L752 307',
    shadow: 'M45 347 Q82 357 134 363 H159 L234 362 L428 358 L522 354 L570 362 H605 Q655 350 731 328',
  },
  'front-quarter': {
    edge: 'M8 334 Q31 340 31 363 Q36 373 43 373 Q136 384 192 386 Q298 393 323 392 L358 394 Q371 396 389 394 L452 385 L475 380 L562 366 L584 362 L616 355 Q644 360 662 357 Q676 352 694 337 L729 329 L736 318 L757 288',
    shadow: 'M48 365 Q195 387 320 392 L385 394 L458 384 L585 362 L626 355 L660 357 Q696 343 726 318',
  },
  'rear-quarter': {
    edge: 'M30 311 Q55 313 56 342 Q61 353 70 353 L130 357 Q143 363 163 365 L210 367 Q311 367 376 374 L406 376 Q423 380 453 376 Q496 382 522 375 Q531 372 540 364 L555 358 L579 350 L640 334 L665 330 Q685 327 704 315 L716 298 L745 263',
    shadow: 'M71 344 L151 363 L217 365 Q302 365 412 376 L508 378 Q533 374 562 356 L648 333 L676 329 L708 303',
  },
  front: {
    edge: 'M97 356 Q116 354 119 378 L128 387 L138 389 Q142 397 150 397 H189 Q386 393 554 397 H612 Q618 396 621 389 L631 388 L639 375 Q645 348 668 348',
    shadow: 'M130 382 L151 396 H210 Q384 393 552 396 H605 L629 385',
  },
};
// Only the 1967 and 1968 C10s share these tire positions and fender contours.
// The rear wheel has a deeper lip. In the rear view it is on the left.
const c70Root = '/designer/wheels/coys-c70-xl-v1';
const earlyC10Wheels = {
  side: {
    openings: 'M80 302 C100 230 188 235 212 299 V392 H80Z M525 307 C544 227 627 230 652 300 V392 H525Z',
    faces: [
      [`${c70Root}/side.webp`, 145.5, 309, 51, 51, 0],
      [`${c70Root}/side.webp`, 589, 308.5, 51, 51, 0],
    ],
  },
  'front-quarter': {
    openings: 'M345 337 C361 287 383 255 405 255 C430 255 446 303 450 330 V412 H345Z M624 312 C640 260 653 241 667 241 C687 241 696 274 698 308 V380 H624Z',
    faces: [
      [`${c70Root}/front.webp`, 396, 327, 38.5, 61, 3],
      [`${c70Root}/rear.webp`, 663, 302, 25, 49, 3.5],
    ],
  },
  'rear-quarter': {
    openings: 'M485 312 C500 290 518 232 535 231 C557 233 559 296 559 326 V401 H485Z M654 310 C661 268 674 223 684 223 C703 223 702 265 702 285 V352 H654Z',
    faces: [
      [`${c70Root}/rear.webp`, 525.5, 307, 24.5, 60, 3.5],
      [`${c70Root}/front.webp`, 680.5, 274, 18, 49, 3],
    ],
  },
  front: { openings: '', faces: [] },
} as const;
for (const vehicle of [c10Studio, c10Studio1968]) {
  for (const view of views) {
    const pack = vehicle.views[view].studio!;
    pack.rockerOnly = earlyC10Rocker[view];
    const wideGlass = view === 'rear-quarter' && vehicle.year === 1968
      ? ' M290 134 Q294 95 307 76 Q310 70 321 70 L534 68 Q546 68 547 80 L553 137Z' : '';
    pack.cabBoundary = {
      path: earlyCabEdges[view], glass: earlyCabGlass[view] + wideGlass,
      offsets: earlyC10Rocker[view].offsets,
    };
  }
}

// These contours are in the final 768 x 512 frame. The tire positions,
// bumper guards and tailpipe differ between the C10 photo sets.
const c10Floor1969 = {
  side: {
    edge: 'M10 328 L34 343 Q36 351 44 351 L77 353 L109 357 Q118 365 136 365 H160 L218 362 L409 358 L429 357 L517 357 Q558 365 573 365 H592 L615 358 L650 349 L701 343 L724 347 Q737 343 738 324 L760 319',
    shadow: 'M51 343 Q91 354 123 364 H166 L232 361 L423 355 L520 356 Q569 367 599 364 L651 350 L726 334',
  },
  'front-quarter': {
    edge: 'M14 344 L44 361 Q47 369 57 369 L128 378 Q250 386 326 388 L350 389 Q365 392 391 390 L449 384 L481 376 L558 365 L619 355 Q654 357 676 349 L707 336 L724 329 Q734 321 735 308 H757',
    shadow: 'M65 361 Q183 383 328 388 Q375 393 447 384 L618 354 L666 354 L718 326',
  },
  'rear-quarter': {
    edge: 'M24 309 L55 330 Q61 344 72 345 L111 350 Q138 358 175 358 L358 365 L413 367 L450 368 Q465 378 499 377 Q520 377 536 364 L555 353 L622 349 L679 335 L700 329 Q708 321 708 301 H731',
    shadow: 'M80 333 L155 359 L213 359 L406 365 Q453 365 468 376 Q507 381 537 362 L564 353 L631 347 L682 330 L697 312',
  },
  front: {
    edge: 'M120 347 Q143 347 150 367 Q155 383 166 389 H201 Q381 382 553 389 H594 Q607 389 612 368 Q618 346 643 346',
    shadow: 'M163 384 L173 389 H210 Q385 384 555 389 H590 L599 383',
  },
};
const squareBodySideShadow = 'M43 349 L90 356 Q111 381 131 380 H154 Q177 375 189 361 L220 361 L434 364 L515 361 L543 361 Q560 380 578 380 H604 Q625 375 643 351 L722 346';
const c10Floor1973 = (guards: boolean) => ({
  side: {
    edge: 'M0 348 L22 361 L30 361 L87 362 Q105 383 131 381 H151 Q169 380 183 366 L216 366 L438 369 L516 367 L545 366 Q558 381 573 381 H604 Q619 380 640 358 L668 356 L709 371 Q716 372 714 360 L736 355 L746 361 H762 L768 344',
    shadow: squareBodySideShadow,
  },
  'front-quarter': {
    edge: `M0 367 Q19 363 29 360 Q31 379 42 382 L102 388 ${guards ? 'L107 393 L122 394 L122 390' : ''} L150 391 L212 395 ${guards ? 'L216 399 L239 400 L239 397' : ''} L246 397 L353 399 L366 398 Q380 412 395 411 L421 409 Q441 406 454 385 L472 384 L566 374 L613 364 Q626 382 647 379 Q668 381 678 354 L725 347 Q735 342 735 320 H760`,
    shadow: 'M47 370 L130 390 L240 395 L347 397 Q366 397 386 410 L415 410 Q438 403 451 383 L569 369 L609 358 Q629 384 661 376 L688 346 L725 338',
  },
  'rear-quarter': {
    edge: 'M0 335 L30 353 Q32 362 42 363 L119 366 Q138 377 160 373 L189 369 Q264 376 348 373 L406 361 Q418 389 439 391 L453 391 Q481 391 505 361 L590 359 L653 353 Q694 360 712 339 H734 L762 320',
    shadow: 'M48 353 L121 362 Q149 378 191 365 L344 369 L406 356 Q422 394 446 391 Q487 391 506 355 L632 351 L685 354 L733 324',
  },
  front: {
    edge: `M109 363 L137 393 Q138 414 150 414 H191 Q201 413 208 396 H276 ${guards ? 'V404 H300 V396' : ''} L335 398 H435 L459 396 ${guards ? 'V404 H482 V396' : ''} H555 Q562 415 575 415 H614 Q626 410 628 386 L650 357`,
    shadow: 'M153 413 H192 Q205 412 226 391 H536 Q561 412 574 414 H610',
  },
});
const c10Floor1981 = (guards: boolean) => ({
  side: {
    shadow: squareBodySideShadow,
    edge: 'M0 342 L15 358 L42 361 L84 363 Q100 380 121 380 H153 Q170 377 184 366 L215 368 L427 370 L518 367 L546 365 Q563 381 581 380 H603 Q621 377 640 357 L669 355 L708 371 Q716 372 714 360 L735 354 L746 361 H763 L768 343',
  },
  'front-quarter': {
    edge: `M-12 364 H19 Q23 384 36 387 L88 391 ${guards ? 'V399 H111 V394' : ''} L136 396 L204 402 ${guards ? 'V406 H229' : ''} L233 403 L352 404 Q364 419 387 420 L416 418 Q434 417 451 393 L463 392 L561 378 L620 366 Q630 381 653 379 Q678 378 691 351 L743 350 Q753 342 753 321 H768`,
    shadow: 'M39 375 L120 395 L216 400 L352 403 Q369 421 389 419 H409 Q427 417 451 388 L560 374 L619 361 Q642 386 671 374 L695 344 L734 337',
  },
  'rear-quarter': {
    edge: 'M0 347 L30 355 Q32 365 46 365 L190 370 L351 372 L416 361 Q432 386 452 385 L463 384 Q489 382 511 360 L533 363 L640 354 L670 346 Q700 347 738 337 Q751 332 751 309 H768',
    shadow: 'M44 356 Q233 376 349 367 L416 356 Q433 387 453 385 L465 383 Q489 382 511 355 L532 357 L641 349 L693 342 L720 326',
  },
  front: {
    edge: `M106 363 L137 394 Q143 417 156 418 H192 Q203 417 211 403 L276 406 ${guards ? 'V413 H299 V406' : ''} H462 ${guards ? 'V413 H484 V406' : ''} L554 403 Q559 419 569 419 H607 Q619 419 627 397 L654 361`,
    shadow: 'M154 415 H192 Q208 416 225 398 L525 399 Q550 399 563 415 H610',
  },
});
for (const truck of vehicles.filter((v) => v.model === 'C10')) {
  const floor = truck.year <= 1968 ? earlyC10Floor : truck.year <= 1972 ? c10Floor1969
    : truck.year <= 1980 ? c10Floor1973(truck.year === 1973) : c10Floor1981(truck.year === 1983);
  for (const view of views) {
    const pack = truck.views[view].studio!;
    // Square-body trucks sit higher above the floor between the wheels.
    pack.frameFloor = { ...floor[view], strength: truck.year >= 1973 ? .72 : 1 };
  }
}

const rockerK10 = vehicles.find((vehicle) => vehicle.id === 'Chevrolet-K10-1971-1972')!;
// Refined rear cab and Rocker edges use a separate pack; other views and
// alternative wheel scenes retain their approved sources.
rockerK10.views['rear-quarter'].studio!.root =
  '/designer/studio/chevrolet-k10-1972-color-v5/rear-quarter';
// Neutralize the source-blue reflection on the chrome bumper lip; it is
// outside the painted tailgate and must not inherit either paint color.
rockerK10.views['rear-quarter'].studio!.detailOverlay = {
  file: '/designer/studio/chevrolet-k10-1972-color-v5/rear-quarter/studio.png',
  clipPath: '<path d="M77.5 250L291 250.5L431.5 251V260H77.5Z"/>',
  offset: [0, 0],
  size: [768, 512],
  saturation: 0,
};

// Full lower-panel coverage follows the square-body molding through corners
// and below the tailgate. Apply after C10 copies to keep the 2WD packs separate.
for (const vehicle of vehicles.filter((vehicle) => vehicle.model === 'K10' && vehicle.year >= 1973)) {
  const version = vehicle.year === 1973 ? 'v5' : [1975, 1977].includes(vehicle.year) ? 'v3' : 'v2';
  for (const view of views) {
    const pack = vehicle.views[view].studio!;
    pack.root = pack.root.replace(/-color-v\d+\//, `-color-${version}/`);
    // Later square bodies use their own stock rims and same-angle replacement
    // faces. Rear views must never reuse a mirrored front-view wheel.
    if (vehicle.year <= 1980 && (view === 'front-quarter' || view === 'rear-quarter'))
      for (const scene of Object.values(pack.wheelScenes!))
        scene.stock = scene.stock.replace(/-v\d+\//, '-v5/').replace(/\.png$/, '.webp');
    if (vehicle.year >= 1981)
      for (const scene of Object.values(pack.wheelScenes!))
        scene.stock = scene.stock.replace(/-v1\//, '-v2/');
    // Each Baja quarter view has its own rim perspective and axle hardware.
    // Keep the original body and tire geometry around the rebuilt wheel faces.
    if (vehicle.year >= 1981 && (view === 'front-quarter' || view === 'rear-quarter')) {
      const polished = pack.wheelScenes!['baja-polished'];
      polished.stock = polished.stock.replace('-baja-v2/', '-baja-v4/').replace(/\.png$/, '.webp');
      const black = pack.wheelScenes!['baja-black'];
      black.stock = black.stock.replace('-baja-black-v2/', '-baja-black-v3/').replace(/\.png$/, '.webp');
    }
    // Retouched same-angle KMC artwork preserves the original body and tires.
    // Separate quarter-view assets keep rim depth and lighting in perspective.
    if (vehicle.year >= 1981 && (view === 'front-quarter' || view === 'rear-quarter'))
      for (const wheel of kmcWheelOptions) {
        const scene = pack.wheelScenes![wheel.id];
        scene.stock = scene.stock.replace('-v2/', '-v3/').replace(/\.png$/, '.webp');
      }
  }
}

// Group matching years after the individual paint, stance and wheel packs
// are wired and the later K5s have inherited the 1972 template.
for (const [model, firstYear] of [['C10', 1969], ['C10', 1971], ['K5', 1969], ['K5', 1971]] as const) {
  const prefix = `Chevrolet-${model}`;
  const firstIndex = vehicles.findIndex((vehicle) => vehicle.id === `${prefix}-${firstYear}`);
  const first = vehicles[firstIndex];
  const lastYear = firstYear + 1;
  const id = `${prefix}-${firstYear}-${lastYear}`;
  for (const year of [firstYear, lastYear]) legacyVehicleGroups.set(`${prefix}-${year}`, id);
  vehicles.splice(firstIndex, 2, {
    ...first,
    id,
    yearEnd: lastYear,
    label: `${firstYear}–${lastYear} ${model}`,
  });
}

// Fill the exposed source paint above the 1969–1970 K10 side molding.
// The three contours follow the fender, door and bed separately, preserving
// their seams and the chrome strip below; other views retain their own masks.
const k10Pair = vehicles.find((vehicle) => vehicle.id === 'Chevrolet-K10-1969-1970')!;
const k10Side = k10Pair.views.side.studio!;
k10Side.paintMaskExtension = [
    'M59 216H263V221.5C204 221.2 127 222.2 70 225.4Q64 225.7 59.5 227.8Z',
    'M264 216H425V221.2L410 221H264Z',
    'M430 215H731L733.5 220.7L729 220H565L480 220.2H430Z',
  ].join(' ');

// Carry the color around the headlight bezel and up to the underside of
// the brightwork. Both the primary paint and Center band use this edge.
const k10Front = k10Pair.views['front-quarter'].studio!;
const k10Molding = [
  'M327.9 206.1 Q331.5 208.6 339 208.8 L405 208.9 L488 210.3 L583 212.9 L583 219 H331.5 Z',
  'M585.5 212.7 L622 212.9 L730 214.8 V220 H585.5 Z',
  'M327.9 206.1 L337 208.8 V276 L335 276 Q330.5 241 327.9 206.1 Z',
  'M334 274 H360 L363 278.6 L335.5 278.6 Z',
  'M361 277 L366 263 Q391 215 420 218 Q445 219 458 268 L452 270 Q439 234 417 232 Q391 235 366 278 Z',
  'M640 266 Q653 228 669 229 Q687 229 694 261 L687 262 Q681 239 669 239 Q658 239 642 267 Z',
].join(' ');
k10Front.paintMaskExtension = [
  k10Molding,
  'M310 194 H329 V205 Q326 197.5 310 196.3 Z',
  'M326 199 H360 V202.4 Q334 201 328 206 Z',
  'M468 164 H478 V171 H468 Z',
].join(' ');
k10Front.centerBandMaskExtension = {
  path: k10Molding,
  stanceOffsets: { stock: 0 },
};
k10Front.cabMaskExtension =
  'M462 159 L479 158 V167.7 L471 167 Q467 165 459 164.2 L454 164 Q459 162.5 462 159 Z';
// Keep the chrome mirror and inner wheel wells neutral. The stock rim
// has a stray patch of paint above the rear hub in two views.
k10Front.detailOverlay = {
  file: `${k10Front.root}/studio.png`,
  clipPath: [
    '<path d="M508.5 151.5 H532.6 V172.4 L517 167.4 L512 171.2 L505 185.3 L494 183.5 L492.6 180.3 L508.5 169 Z"/>',
    '<path d="M435 157 H456 V160 H435 Z M653 297 H681 V321 H653 Z"/>',
    '<path d="M365.3 278 C378 250 395 227.5 416 227.5 C436 227.5 454 258 457.5 302 L451 302 Q427 267 365.3 282 Z"/>',
    '<path d="M640 267 Q654 234.1 669 234.1 Q686 234.1 691.2 266 L691.2 289 H685 Q680 269 640 273 Z"/>',
  ].join(''),
  offset: [0, 0],
  size: [768, 512],
  saturation: 0,
};
k10Side.detailOverlay = {
  file: `${k10Side.root}/studio.png`,
  clipPath: '<path d="M562 305 H603 V322 H562 Z"/>',
  offset: [0, 0],
  size: [768, 512],
};

// The original replacement scenes include offset hubs. Use registered
// wheel faces from the same camera angle and axle, retaining the 1969–70
// truck, tires and sidewall lettering. Coordinates are in a 768 × 512 view.
const k10WheelFaces = {
  side: [
    { source: [133, 332, 36.3, 36.3], target: [160.6, 339.6, 33.6, 33.6] },
    { source: [594, 330.6, 35.6, 35.6], target: [588, 341.4, 32.8, 32.8] },
  ],
  'front-quarter': [
    { source: [420, 359.5, 31.9, 50.4], target: [416.4, 352.8, 26.1, 42.2] },
    { source: [673.8, 328, 22.3, 42], target: [665, 333.7, 16.7, 33.1] },
  ],
  'rear-quarter': [
    { source: [487, 324, 28.5, 49.5], target: [523.6, 348.6, 14.8, 44.4] },
    { source: [704, 292, 22.4, 41.3], target: [671, 334, 10.4, 36.8] },
  ],
} satisfies Partial<Record<View, StudioPack['wheelFaces']>>;
for (const view of ['side', 'front-quarter', 'rear-quarter'] as const) {
  const pack = k10Pair.views[view].studio!;
  const source = view === 'side' ? squarebodyK10 : squarebody1986;
  pack.wheelScenes = source.views[view].studio!.wheelScenes;
  pack.wheelFaces = k10WheelFaces[view];
}

// Both square-body Blazers have the same wheel openings. Preserve the
// stock tire contact patches and let the fenders cover the rims at each drop.
// Face coordinates refer to the original 768 × 512 camera views.
const blazerWheels = {
  side: {
    openings: [
      'M0 316 H63.5 L64 307 C65 249 69 241 127 241 C199 241 201 241 212 309 L221 324 L494 323',
      'C503 245 502 245 551 245 H606 C647 245 647 248 657 313 L680 316 H768 V512 H0 Z',
    ].join(' '),
    liner: 'M52 231 H220 V306 L52 314 Z M480 235 H665 V311 L480 302 Z',
    gaps: 'M48 243 H101 C65 284 56 348 90 397 H48 Z M608 240 H675 V394 H618 C653 365 650 294 608 240 Z',
    offsets: { drop2: 10, drop4: 20, frame: 77 },
    faces: [
      { source: [135.5, 316, 51, 52], target: [133.6, 339.6, 53, 55], tilt: 0 },
      { source: [593.5, 316, 51, 52], target: [576.7, 339.6, 53, 55], tilt: 0 },
    ],
    stock: [[133.6, 339.6, 40, 41], [576.7, 339.6, 40, 41]],
  },
  'front-quarter': {
    openings: [
      'M0 318 L69 335 L111 343 L114 349 L162 353 L163 348 Q294 368 306 355 L312 351 Q335 351 339 335 C347 303 342 265 366 259 C386 254 416 251 429 252 C448 252 449 273 449 295 Q451 330 438 339 L438 345 L566 320',
      'L596 313 Q614 309 618 295 C628 266 621 239 644 236 Q669 232 685 232 C700 232 700 244 700 260 Q700 286 694 291 L728 288 L768 268 V512 H0 Z',
    ].join(' '),
    liner: 'M390 239 H453 V337 L390 345 Z M636 220 H704 V288 L636 294 Z',
    gaps: 'M420 227 H457 V439 H402 C443 405 451 323 414 297 Z M666 210 H713 V385 H654 C691 360 698 292 666 255 Z',
    offsets: { drop2: 12, drop4: 24, frame: 88 },
    faces: [
      { source: [420, 333.5, 38.2, 59.5], target: [389.3, 368.8, 43.2, 63.7], tilt: 5 },
      { source: [420, 333.5, 38.2, 59.5], target: [657.3, 321.4, 27.2, 51.6], tilt: 4 },
    ],
    stock: [[389.3, 368.8, 33, 48.5], [657.3, 321.4, 20.5, 39]],
  },
  'rear-quarter': {
    openings: [
      'M0 303 L129 314 L133 328 L177 330 L178 321 Q297 331 310 318 H350 C380 315 368 250 396 242 Q410 236 459 236 C480 236 481 246 481 275 Q481 308 467 315 V319 L515 315',
      'L632 301 Q650 296 655 271 C664 246 660 218 678 215 Q691 212 711 213 Q732 212 727 257 L724 277 L740 277 L768 265 V512 H0 Z',
    ].join(' '),
    liner: 'M420 220 H490 V309 L420 316 Z M670 195 H738 V273 L670 278 Z',
    gaps: 'M438 220 H498 V409 H438 C470 378 476 303 438 262 Z M702 192 H742 V365 H694 C727 337 728 275 702 239 Z',
    offsets: { drop2: 11, drop4: 22, frame: 80 },
    faces: [
      { source: [420, 333.5, 38.2, 59.5], target: [421.2, 343.4, 38.7, 62], tilt: 4 },
      { source: [420, 333.5, 38.2, 59.5], target: [690.2, 306.2, 27.4, 51], tilt: 5 },
    ],
    stock: [[421.2, 343.4, 30.3, 47.5], [690.2, 306.2, 21, 39.5]],
  },
} satisfies Partial<Record<View, NonNullable<StudioPack['loweredWheels']> & {
  stock: [number, number, number, number][];
}>>;

for (const vehicle of laterK5s) for (const view of ['side', 'front-quarter', 'rear-quarter'] as const) {
  const pack = vehicle.views[view].studio!;
  const { stock, ...lowered } = blazerWheels[view];
  pack.loweredWheels = lowered;
  pack.wheelFaces = k10WheelFaces[view].map(({ source }, i) => ({ source, target: stock[i], tilt: lowered.faces[i].tilt }));
  // Both three-quarter shots show the same side of the wheel. Use the
  // larger unobstructed street rim for both axles and set perspective above.
  const street = squarebodyC10Groups[0].views[view === 'side' ? 'side' : 'front-quarter'].studio!.wheelScenes!;
  for (const scenes of [pack.wheelScenes!, pack.openTopWheelScenes!]) {
    for (const [id, choices] of Object.entries(scenes)) {
      const donor = choices.stock ? k10Pair.views[view].studio!.wheelScenes! : street;
      for (const stance of Object.keys(choices)) choices[stance] = donor[id].stock;
    }
  }
}

// These quarter views have an extra piece of the original rim baked into the
// aftermarket scenes. Keep the stance-specific rally tires and project a clean
// wheel from the 1971 C10 onto each bead. Both cameras see the lip on the right.
// The Blazers above still reference their original unmodified donor locations.
const c10QuarterTargets = {
  early: {
    'front-quarter': [[423.7, 333.5, 33.6, 59.3, 1], [657, 313.5, 22.5, 47.8, 1.5]],
    'rear-quarter': [[692.8, 288, 21, 48, 1.5], [480, 309.8, 28.2, 60.3, 1.5]],
  },
  late: {
    'front-quarter': [[416.5, 343, 32.4, 58.3, 1], [670.5, 315.5, 22, 47, 1.5]],
    'rear-quarter': [[704, 282.5, 20.2, 46.6, 1.5], [484, 304, 28.2, 57.8, 1.5]],
  },
} as const;
const c10RimDonor = vehicles.find((v) => v.id === 'Chevrolet-C10-1971-1972')!;
const cleanC10Wheels = c10RimDonor.views['front-quarter'].studio!.wheelScenes!;
for (const truck of squarebodyC10Groups) {
  for (const view of ['front-quarter', 'rear-quarter'] as const) {
    const pack = truck.views[view].studio!;
    const positions = c10QuarterTargets[truck.year < 1981 ? 'early' : 'late'][view];
    pack.wheelFaces = positions.map(([x, y, rx, ry, tilt]) => ({
      source: [405.3, 323.5, 32.7, 58.8], target: [x, y, rx, ry], tilt,
    }));
    for (const [id, stances] of Object.entries(pack.wheelScenes!)) {
      if (!cleanC10Wheels[id]) continue;
      for (const stance of Object.keys(stances)) stances[stance] = cleanC10Wheels[id].stock;
    }
  }
}

// The 1969–72 C10s share the same cab. The door skin starts immediately
// below the window seal, above the mirror mount. Keep the two pillars
// separate at the sill and follow the top of the bed in the rear view.
const c10Cab1969 = {
  side: {
    path: 'M241 187 L295 103 H434 V189.5 H403 L401 137 Q400 128 391 128 H324 L273 189.5 H262Z',
    glass: 'M281 184 L317 138 L308 187Z',
    offsets: { drop2: 8, drop4: 16, frame: 38 },
  },
  'front-quarter': {
    path: 'M239 174 L282 86 H551 L572 182 H554 L539 121 Q537 115 531 115 H496 L478 180.5 L453 176 Q462 173 465 159 L479 112 H286 L251 174Z',
    glass: 'M253 171 L291 114 H477 L464 161 Q461 171 453 173Z M480 178 L493 131 L493 178Z',
    offsets: { drop2: 9, drop4: 18, frame: 46 },
  },
  'rear-quarter': {
    path: 'M278 129 L296 42 H589 L626 153 L615 151 L585 78 L564 75 L574 146 L545 145 L435 128Z',
    glass: 'M301 128 L313 82 Q315 75 325 75 L521 71 Q530 71 532 81 L539 136 L483 135 L435 127Z M563 75 L584 78 L612 150 L575 144Z',
    offsets: { drop2: 10, drop4: 20, frame: 48 },
  },
  front: {
    path: 'M205 144 L229 33 H532 L558 144 H539 Q546 141 542 126 L522 62 Q382 58 243 62 L220 130 Q217 141 225 144Z',
    glass: 'M245 64 Q381 60 520 64 L541 134 Q542 141 534 141 H226 Q220 141 222 133Z',
    offsets: { drop2: 9, drop4: 18, frame: 48 },
  },
};
for (const truck of vehicles.filter((v) => v.model === 'C10' && (v.year === 1969 || v.year === 1971)))
  for (const view of views) truck.views[view].studio!.cabBoundary = c10Cab1969[view];

// Close the front fender return and door seams independently of the cab.
vehicles.find((vehicle) => vehicle.id === 'Chevrolet-C10-1971-1972')!
  .views['front-quarter'].studio!.centerBandRepair = {
    offsets: c10Cab1969['front-quarter'].offsets,
    path: [
      'M315 228 Q322 229 329 227 L354 226 V239 H333 V297.8 L312 298 Z',
      'M328 296 L363 295 V300 L328 301.5 Z',
      'M329 227 L357 225 L456 222 L490 221 H735 V229 H329 Z',
    ].join(' '),
  };

// The early C10 scenes share the same slivers of studio floor inside the
// wheel wells across wheel choices. Each body family has different
// tire edges. Stop the shadow at the bottom of each lowered fender.
for (const truck of vehicles.filter((v) => v.model === 'C10' && v.year <= 1972)) {
  const early = truck.year <= 1968;
  truck.views.side.studio!.wheelWellShadows = early ? {
    drop2: 'M83 309 H89 Q88 321 92 329 H85 Z M645 310 H651 L648 326 H642 Z M220 325 H226 V330 H220 Z',
    drop4: 'M83 309 H89 Q88 324 96 338 H89 Z M645 310 H651 L645.5 334 H639 Z M220 333 H226 V338 H220 Z M204 336 H208 L201 344 H198 Z',
    frame: [
      'M85 320 L89 318 Q93 338 108 353 Q89 344 85 320 Z',
      'M200 336 H207 L201 345 H196 Z M220 354 H227 V359 H220 Z',
      'M644 317 L649 322 Q643 344 624 355 H620 Q639 341 644 317 Z',
    ].join(' '),
  } : {
    drop2: 'M83 311 H88 L90 326 H84 Z M634 315 H639 L637 328 H631 Z M217 323 H224 V328 H217 Z',
    drop4: 'M82 311 H88 Q88 322 93 334 H87 Z M634 315 H640 L634.5 336 H628 Z M217 331 H224 V336 H217 Z',
    frame: [
      'M83.5 319 L88 315 Q91 334 104 351 Q88 342 83.5 319 Z',
      'M190 342 H194 L191 346 H188 Z M217 353 H224 V358 H217 Z',
      'M633 314 L638 319 Q634 346 608 359 H605 Q629 344 633 314 Z',
    ].join(' '),
  };
  truck.views['front-quarter'].studio!.wheelWellShadows = {
    frame: early
      ? 'M686 297 Q697 300 694 323 Q690 342 666 354 Q686 333 686 297 Z'
      : 'M680 301 Q693 313 683 334 Q677 347 662 353 Q680 332 680 301 Z',
  };
  truck.views['rear-quarter'].studio!.wheelWellShadows = {
    frame: early
      ? 'M549 317 H559 Q556 344 542 358 Q549 342 549 317 Z M696 278 C705 286 706 310 685 322 Q696 301 696 278 Z'
      : 'M543 307 H550.5 Q551 334 538 348 Q543 330 543 307 Z M687 280 C697 286 696 316 676 328 Q687 307 687 280 Z',
  };
}

// The lower molding rises toward the tail. Extend the band up to the
// chrome on each painted panel, using the side view's own ride-height offsets.
vehicles.find((vehicle) => vehicle.id === 'Chevrolet-C10-1971-1972')!
  .views.side.studio!.centerBandMaskExtension = {
    path: [
      'M44 272 H92 V285.2 H56 V283 H44 Z',
      'M196 270 H429 V279.3 H332 L306 280.2 H202 Z',
      'M433 269 H535 V277.6 H496 L481 278.2 H433 Z',
      'M634 268 H734 V274.5 H685 L674 275.6 H634 Z',
    ].join(' '),
    stanceOffsets: { stock: 0, drop2: 8, drop4: 16, frame: 38 },
  };

// Carry the 1971–1972 rear center band to the lower side molding and bottom
// of the tailgate. The paint mask protects chrome, lights, tires and insert;
// offsets match the existing lowered-body packs, leaving wheel scenes intact.
vehicles.find((vehicle) => vehicle.id === 'Chevrolet-C10-1971-1972')!
  .views['rear-quarter'].studio!.centerBandMaskExtension = {
    path: 'M80 240H424V260H80Z M450 240H706V254L660 255.5L582 257.5L552 256.5L500 254.5L450 254.5Z',
    stanceOffsets: { stock: 0, drop2: 10, drop4: 20, frame: 48 },
  };

// Paths follow the lower body and wheel openings in the 768 × 512 stock
// artwork. Offsets are measured in scene pixels, keeping tire contact fixed.
const advanceDesignDrop = {
  side: {
    edge: 'M0 378 H55 L61 372 C86 371 75 300 142 300 C207 300 198 372 219 387 L260 389 L519 385 L523 380 C550 382 518 298 599 298 C659 298 652 359 672 364 L720 357 L768 358',
    drop2: 8, drop4: 16, frame: 39,
  },
  'front-quarter': {
    edge: 'M0 392 L87 395 Q265 411 338 408 L354 393 C381 382 372 297 418 297 C463 297 461 386 469 394 L486 394 L639 364 C666 361 645 276 679 276 C701 276 701 325 706 333 L768 325',
    drop2: 10, drop4: 20, frame: 44,
  },
  'rear-quarter': {
    edge: 'M0 341 L53 339 C52 301 59 270 77 270 C111 270 110 355 125 363 L146 368 L302 384 L310 378 C316 327 315 288 351 288 C404 288 400 369 423 377 L490 379 Q535 383 741 362 H768',
    drop2: 10, drop4: 20, frame: 44,
  },
  front: {
    edge: 'M0 404 L171 404 Q384 415 593 404 H768',
    drop2: 11, drop4: 22, frame: 42,
  },
};

// Hub centers, radii and angles in the 768 × 512 studio scenes, left to right.
type WheelView = Exclude<View, 'front'>;
type PhotoPosition = readonly [cx: number, cy: number, rx: number, ry: number, tilt: number];
type PhotoPositions = Record<WheelView, readonly [PhotoPosition, PhotoPosition]>;

// The 3100 keeps the same tire footprints at every height. Both cameras
// show the front axle on the left, with the rear camera facing the other way.
const advanceDesignHubs = {
  side: [[142.5, 364.25, 53, 54, 0], [597.5, 364, 53, 54, 0]],
  'front-quarter': [[403.75, 376.5, 37, 63, 2.5], [673, 339, 21.5, 48.5, 2]],
  'rear-quarter': [[90.5, 335, 23.5, 49, -3.5], [365, 365.5, 35, 62, -3]],
} satisfies PhotoPositions;

function advanceDesignWheels(view: View): StudioPack['wheelPhotos'] {
  const wheelIds = ['torq-thrust-18', 'torq-thrust-20', coysC70.id];
  const mount = (id: string, stance: typeof pickupStanceOptions[number]['id']): WheelPhotoMount => {
    if (view === 'front') return { faces: [] };
    const body = advanceDesignDrop[view];
    const side = view === 'side';
    const chrome = id === coysC70.id;
    // The stock front fenders wrap over the left edges of the tires. Trace
    // the visible lips here without changing the original moving body.
    const openings = view === 'front-quarter'
      ? 'M355 394 Q366 389 372.75 370 C379.5 352 384.5 333 393.5 317 Q404 296 419 296 H469 V470 H355 Z M645 360 Q655.5 359 656.25 338 Q656.25 313 664.5 293 Q672 274 683 274 H706 V440 H645 Z'
      : `${body.edge} V512 H0Z`;
    // The two Torq Thrust sizes share a crop so the change in sidewall
    // height comes from the C10 photos without resizing the tire itself.
    const donor = c10RimDonor.views[side ? 'side' : 'front-quarter'].studio!.wheelScenes!;
    return {
      faces: advanceDesignHubs[view].map((hub, i) => {
        const face = side ? 'side' : i === 0 ? 'front' : 'rear';
        const file = chrome ? `${c70Root}/${face}.webp` : donor[id].stock;
        return [file, ...hub] as const;
      }),
      source: chrome ? undefined : side ? [141.25, 310.75, 46.5, 47.75] : [405.3, 323.5, 32.7, 58.8],
      mirror: view === 'rear-quarter',
      // At lower heights the moving body already covers the tops of the tires.
      openings: stance === 'stock' ? openings : undefined,
      drop: stance === 'stock' ? 0 : body[stance],
    };
  };
  return Object.fromEntries(wheelIds.map((id) => [
    id, Object.fromEntries(pickupStanceOptions.map((s) => [s.id, mount(id, s.id)])),
  ]));
}

// One representative Advance Design body, including 1955 First Series.
vehicles.push({
  id: 'Chevrolet-3100-1947-1955',
  manufacturer: 'Chevrolet',
  model: '3100',
  year: 1947,
  yearEnd: 1955,
  label: '1947–1955 Chevrolet 3100',
  directions: ['Lowered'],
  contrastingRoof: false,
  roofOptions: [],
  trim: trimOptions,
  packages: [{ id: 'unverified', label: 'As pictured', verified: false, selections: { ...baseTrim } }],
  referencePaint: {
    label: 'Olive / cream',
    color: '#94966f',
    secondaryColor: '#fff5dc',
    contrastRoof: false,
    paintMode: 'Two-tone',
  },
  views: Object.fromEntries(views.map((view): [View, ViewManifest] => [view, {
    assetRoot: `/designer/final/Chevrolet/3100/1947-1955/${view}`,
    background: null, body: null, paintMask: null, frontEnd: null,
    trim: null, roof: null, topOffInterior: null, foregroundMask: null,
    anchors: geometry[view].anchors.map((anchor) => ({ ...anchor })),
    studio: {
      root: `/designer/studio/chevrolet-3100-v1/${view}`,
      paintScene: true,
      stanceRoots: Object.fromEntries(['drop2', 'drop4', 'frame'].map((stance) => [
        stance, `/designer/studio/chevrolet-3100-v1/${view}`,
      ])),
      bodyDrop: advanceDesignDrop[view],
      wheelPhotos: advanceDesignWheels(view),
      // Follow the cab beltline, keeping the hood in the primary paint.
      upperCab: {
        side: 'M246 193 L259 209 L447 206 V60 H246 Z',
        'front-quarter': 'M260 173 Q350 152 458 186 L580 184 V50 H260 Z',
        'rear-quarter': 'M177 184 Q320 171 492 181 V30 H177 Z',
        front: 'M223 171 C248 140 517 140 545 171 V20 H223 Z',
      }[view],
      width: 768, height: 512, viewport: [0, 0, 768, 512],
      shadow: { cx: 384, cy: 430, rx: 340, ry: 15 },
      wheels: [],
    },
  }])) as Record<View, ViewManifest>,
});

// Center and apparent radii of each original 15-inch wheel including the
// flange, then tilt and the direction of the barrel in camera space.
const obsRims = {
  side: [[150, 329, 33.5, 35, 0, 0], [598.5, 330.5, 31.8, 34, 0, 0]],
  'front-quarter': [[404.5, 354.5, 24.5, 45, 2, -1], [671, 327.5, 16.4, 36.2, 1, -1]],
  'rear-quarter': [[98, 318.5, 18.6, 36.5, -2, 1], [383.8, 341.5, 26.1, 42.4, -3, 1]],
  front: [], // Only the tread is visible head-on.
} as const;

// Follow the OBS fender lips and lower trim in the 768 × 512 stock artwork.
// The tires stay on the studio floor as the body moves over them.
const obsDrop = {
  side: {
    sky: 96,
    airDam: ['M0 344 H77', 'M0 328 H46 L50 330 H78'],
    frameShadow: 'M49 314 H94 Q93 361 121 383 H53 Z M211 314 H541 Q537 363 562 386 H215 L180 383 Q213 362 211 314 Z M651 312 H715 L705 377 L623 382 Q653 362 651 312 Z',
    edge: 'L79 323 L82 286 C86 255 97 250 127 250 H168 C201 250 209 256 216 289 L224 327 L247 330 L504 329 L526 325 L536 285 C543 254 555 251 583 251 H617 C646 251 655 256 661 285 L665 320 L713 315 L747 307 H768',
    drop2: 8, drop4: 16, frame: 57,
  },
  'front-quarter': {
    sky: 66,
    airDam: ['M0 367 H52 Q190 380 342 382', 'M0 319 H29 L34 338 L47 346 Q180 358 344 360'],
    frameShadow: 'M51 386 L330 390 Q337 419 361 431 L340 434 Q160 430 56 421 Z M445 347 L600 365 L640 385 L615 395 L445 424 L415 426 Q448 408 445 347 Z M699 303 H725 L714 378 L677 387 Q702 372 699 303 Z',
    edge: 'L353 299 C359 256 370 251 411 251 C444 250 449 255 455 295 L454 329 L446 347 L549 337 L602 329 L631 319 L644 279 C652 245 656 241 681 241 C700 241 702 244 704 274 L698 308 L740 295 H768',
    drop2: 10, drop4: 20, frame: 74,
  },
  'rear-quarter': {
    sky: 65,
    airDam: ['M0 326 H63', 'M0 305 H63'],
    frameShadow: 'M51 328 H71 L82 377 H54 Z M155 329 H345 Q344 396 370 409 L147 388 L120 377 Q150 371 155 329 Z M449 345 H712 L716 386 L415 407 Q449 389 449 345 Z',
    edge: 'L62 266 C64 237 69 235 92 235 C116 234 120 235 129 272 L140 310 L155 317 L269 327 L340 329 L331 290 C330 249 343 241 371 241 C412 241 415 244 429 286 L442 324 L508 325 L676 321 L744 312 H768',
    drop2: 9, drop4: 18, frame: 71,
  },
  front: {
    sky: 28,
    frameShadow: 'M165 426 H610 V445 Q385 451 165 445 Z',
    edge: 'M0 338 H154 L164 356 L166 382 Q385 390 610 382 L612 355 L618 342 H768',
    drop2: 12, drop4: 24, frame: 60,
  },
} as const;

// One representative body per year group. Only offer options with artwork in all four views.
for (const [model, year, yearEnd, color, secondaryColor, label] of [
  ['K5', 1976, 1980, '#286453', '#f5edda', 'Evergreen / ivory'],
  ['K5', 1981, 1988, '#203f66', '#c4c9cf', 'Navy / silver'],
  ['K5', 1989, 1991, '#9d2331', '#eae5d9', 'Garnet / ivory'],
  ['K5', 1992, 1994, '#146267', '#c6c4bb', 'Teal / pewter'],
  ['OBS', 1988, 2002, '#b71c22', '#cacaca', 'Sport red'],
] as const) {
  const years = `${year}-${yearEnd}`;
  const pickup = model === 'OBS';
  const hardtop = !pickup && year < 1992;
  const root = `/designer/studio/chevrolet-${model.toLowerCase()}-${years}-color-v1`;
  vehicles.push({
    id: `Chevrolet-${model}-${years}`,
    manufacturer: 'Chevrolet', model, year, yearEnd,
    label: `${year}–${yearEnd} ${model}`,
    directions: [pickup ? 'Lowered' : 'Lifted'],
    contrastingRoof: pickup,
    roofOptions: hardtop ? ['White top', 'Black top', 'Body-color top'] : [],
    roofDescription: hardtop ? 'Choose a color for the rear hardtop. The steel cab above the front seats stays body color.' : undefined,
    interiorDescription: pickup ? undefined : 'Gray interior as pictured',
    trim: trimOptions,
    packages: [{ id: 'unverified', label: 'As pictured', verified: false, selections: { ...baseTrim } }],
    referencePaint: { label, color, secondaryColor, contrastRoof: false, paintMode: pickup ? 'Solid' : 'Two-tone' },
    views: Object.fromEntries(views.map((view): [View, ViewManifest] => [view, {
      assetRoot: `/designer/final/Chevrolet/${model}/${years}/${view}`,
      background: null, body: null, paintMask: null, frontEnd: null,
      trim: null, roof: null, topOffInterior: null, foregroundMask: null,
      anchors: geometry[view].anchors.map((anchor) => ({ ...anchor })),
      studio: {
        root: `${root}/${view}`,
        paintScene: true, rockerPaint: true,
        ...(pickup ? {
          rockerOnly: 'mask' as const,
          stanceRoots: Object.fromEntries(pickupStanceOptions
            .filter(({ id }) => id !== 'stock')
            .map(({ id }) => [id, `${root}/${view}`])),
          bodyDrop: obsDrop[view],
          rimMount: { hubs: obsRims[view], profileHubs: obsRims.side, stockPhoto: 'obs-stock-v1' },
        } : {}),
        roofMask: hardtop ? 'rear-hardtop' : pickup ? 'cab-roof' : 'none',
        width: 768, height: 512, viewport: [0, 0, 768, 512],
        shadow: { cx: 384, cy: 430, rx: 340, ry: 15 },
        wheels: [],
      },
    }])) as Record<View, ViewManifest>,
  });
}

// COYS photos sit inside the original tire shoulders and contact patches.
const c70C10 = {
  1969: {
    side: [[142.75, 311, 49.5, 49.5, 0], [581.5, 311, 49, 49.5, 0]],
    'front-quarter': [[402, 322.25, 35, 58.5, 3], [660, 303.5, 22, 46, 2]],
    'rear-quarter': [[520, 305, 22, 61, 2], [670.5, 282.5, 18.5, 47.5, 2]],
  },
  1973: {
    side: [[136, 316, 56, 56.5, 0], [591, 316.5, 55.5, 56.5, 0]],
    'front-quarter': [[424, 333, 36.5, 65, 2], [657, 313.5, 24, 54, 2]],
    'rear-quarter': [[480, 308, 31, 67, 2], [693, 288, 23, 54, 1]],
  },
  1981: {
    side: [[130.5, 315.5, 55.5, 56, 0], [592, 316, 54.5, 56, 0]],
    'front-quarter': [[416.5, 343, 35, 64.5, 2], [670.5, 315, 24, 53, 2]],
    'rear-quarter': [[484, 303.5, 31, 65, 2], [704, 281.5, 22, 53.5, 2]],
  },
} satisfies Record<number, PhotoPositions>;
const c70K5: Record<number | 'street', PhotoPositions> = {
  1969: {
    side: [[142, 333.5, 55.5, 56, 0], [577, 334, 54, 55.5, 0]],
    'front-quarter': [[359, 352.5, 43.5, 61, 6], [642, 325, 31.5, 53.5, 3.5]],
    'rear-quarter': [[411, 327.5, 39, 61, 4.5], [674.5, 301.5, 28.5, 51, 3]],
  },
  street: {
    side: [[141.5, 348, 49, 49.5, 0], [576, 348, 48, 49.5, 0]],
    'front-quarter': [[355.5, 367, 37, 56, 4], [638.25, 338.5, 26, 46.5, 3]],
    'rear-quarter': [[407.25, 342.5, 32.5, 55, 4.5], [670, 314, 24, 46, 3]],
  },
  1973: {
    side: [[133.6, 339.6, 56.5, 57.5, 0], [576.7, 339.6, 56.5, 57.5, 0]],
    'front-quarter': [[389.3, 368.8, 44, 66, 5], [657.3, 321.4, 28, 54, 4]],
    'rear-quarter': [[421.2, 343.4, 40, 64.5, 4], [690.2, 306.2, 28, 53.5, 5]],
  },
  1976: {
    side: [[154, 351.5, 53, 54, 0], [586.5, 351, 52.5, 54, 0]],
    'front-quarter': [[372.5, 359.5, 38, 62.5, 3], [653.5, 334, 28, 53.5, 1]],
    'rear-quarter': [[96, 330.5, 28.5, 54.5, -1], [380.5, 354, 38.5, 63, -1.5]],
  },
  1981: {
    side: [[160, 356.75, 54.5, 55.5, 0], [591, 356.5, 54, 55.5, 0]],
    'front-quarter': [[398.75, 362.5, 36, 63, 1.5], [666.5, 342.5, 27.5, 54.5, 0]],
    'rear-quarter': [[96, 341, 28, 55, 0], [366.25, 361, 37.5, 64, -1]],
  },
  1989: {
    side: [[161.5, 351.5, 52.5, 54, 0], [588, 352, 52, 54, 0]],
    'front-quarter': [[415, 372.5, 32.5, 64, 1], [669.5, 347.5, 25, 55, 1]],
    'rear-quarter': [[97.5, 343, 25.5, 54, -1], [350, 365.5, 33, 62.5, -1]],
  },
  1992: {
    side: [[160.25, 349.5, 50, 52.5, 0], [595, 348.5, 49.5, 52, 0]],
    'front-quarter': [[384.5, 361, 34.5, 62, 2], [652.5, 334, 24.5, 52, 1]],
    'rear-quarter': [[97.5, 351, 30, 53, -1], [392.5, 365.25, 38, 61, -2]],
  },
};

const c70C10Openings = {
  side: 'M77 305 C102 226 179 226 214 301 V390 H77Z M516 307 C538 229 620 232 648 304 V390 H516Z',
  'front-quarter': 'M348 334 C366 287 378 247 410 246 Q439 244 447 303 V407 H348Z M622 313 C639 281 643 244 666 244 Q684 242 686 278 V375 H622Z',
  'rear-quarter': 'M474 302 C495 276 510 215 531 214 Q548 214 546 272 V392 H474Z M635 300 C655 276 658 219 676 219 Q691 219 691 263 V360 H635Z',
};
// At full drop the original tire cutouts leave thin gaps behind the tread.
// These shadows stop at the fender returns and are clipped with the photos.
const c70FrameLiners: Record<'earlyC10' | 'lateC10' | 'earlyK5', Partial<Record<WheelView, string>>> = {
  earlyC10: {
    'front-quarter': 'M463 322 H468 V353 Q467 368 457 384 L452 385 Q464 361 463 322Z',
  },
  lateC10: {
    'front-quarter': 'M456 324 H461 L463 368 Q458 380 450 388 H446 Q459 356 456 324Z',
    'rear-quarter': 'M519 297 H524 L526 333 Q520 349 513 360 H507 Q521 332 519 297Z',
  },
  earlyK5: {
    side: 'M81 340 H86 Q86 369 102 389 H98 Q81 370 81 340Z',
    'front-quarter': 'M395 357 H401 L403 378 Q397 400 388 409 H384 Q397 385 395 357Z',
    'rear-quarter': 'M696 295 H702 V324 L696 325 Q698 310 696 295Z',
  },
};
// Early Blazer street stencils are traced on the 2″ drop. The laying-frame
// rear view tilts the body, so the two arches move by different amounts.
const c70K5Openings = {
  side: {
    openings: 'M74 333 C91 300 110 294 140 294 C183 294 194 305 210 335 V430 H74Z M508 339 C529 294 553 294 577 294 Q622 295 645 338 V430 H508Z',
    offsets: { drop2: 0, drop4: 10, frame: 26 },
  },
  'front-quarter': {
    openings: 'M299 358 C309 316 330 301 359 301 Q398 299 405 353 V449 H299Z M596 339 C612 295 627 290 650 290 Q674 290 681 331 V405 H596Z',
    offsets: { drop2: 0, drop4: 11, frame: 27 },
  },
  'rear-quarter': {
    openings: 'M347 357 C370 312 387 276 417 276 Q452 275 458 321 V426 H347Z M622 342 C634 303 651 267 680 267 Q707 266 712 308 V390 H622Z',
    offsets: { drop2: 0, drop4: 11, frame: 0 },
  },
};
const c70K5RearFrame = 'M347 390 C370 348 392 302 418 302 Q452 302 458 351 V426 H347Z M622 349 C634 308 651 270 680 269 Q707 268 712 308 V390 H622Z';

function c70Mount(vehicle: Vehicle, view: View, stance: typeof pickupStanceOptions[number]['id']): WheelPhotoMount {
  // Only tread is visible head-on, so use the selected body's original front view.
  if (view === 'front') return { faces: [] };
  const { model, year } = vehicle;
  const pack = vehicle.views[view].studio!;
  const photoPair = (positions: PhotoPositions, mirror = false): WheelPhotoMount => {
    // The later Blazers face left in the rear camera. Swap the visible axles
    // and reverse the photos so the deep barrel still belongs to the rear.
    const names = view === 'side' ? ['side', 'side']
      : view === 'rear-quarter' && !mirror ? ['rear', 'front'] : ['front', 'rear'];
    return { mirror, faces: positions[view].map((hub, i) => [`${c70Root}/${names[i]}.webp`, ...hub] as const) };
  };
  if (model === 'C10') {
    if (year <= 1972) {
      const drop = pack.cabBoundary!.offsets[stance] ?? 0;
      const fit = year <= 1968 ? earlyC10Wheels[view] : { ...photoPair(c70C10[1969]), openings: c70C10Openings[view] };
      return { ...fit, offset: drop, drop };
    }
    const { openings, rise } = c10Rims[year < 1981 ? 'early' : 'late'][view];
    const liner = stance === 'frame' ? c70FrameLiners[year < 1981 ? 'earlyC10' : 'lateC10'][view] : undefined;
    return { ...photoPair(c70C10[year < 1981 ? 1973 : 1981]), openings, liner, offset: -rise[stance], drop: rise.stock - rise[stance] };
  }
  if (year <= 1972) {
    if (stance === 'stock') return photoPair(c70K5[1969]);
    const arch = c70K5Openings[view];
    const openings = view === 'rear-quarter' && stance === 'frame' ? c70K5RearFrame : arch.openings;
    const liner = stance === 'frame' ? c70FrameLiners.earlyK5[view] : undefined;
    return { ...photoPair(c70K5.street), openings, liner, offset: arch.offsets[stance], drop: stance === 'frame' ? 38 : stance === 'drop4' ? 20 : 10 };
  }
  if (year <= 1975) return { ...photoPair(c70K5[1973]), drop: pack.loweredWheels?.offsets[stance] };
  return photoPair(c70K5[year], view === 'rear-quarter');
}

for (const vehicle of vehicles.filter((v) => v.model === 'C10' || v.model === 'K5')) {
  for (const view of views) {
    const pack = vehicle.views[view].studio!;
    const heights = pickupStanceOptions.filter(({ id }) => id === 'stock' || pack.stanceRoots?.[id]);
    pack.wheelPhotos = { [coysC70.id]: Object.fromEntries(heights.map(({ id }) => [id, c70Mount(vehicle, view, id)])) };
  }
}

/** Resolve supported current IDs and explicit legacy aliases without a fallback. */
export function resolveVehicleId(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const id = legacyVehicleGroups.get(value) ?? value;
  return vehicles.some((vehicle) => vehicle.id === id) ? id : undefined;
}

export type Configuration = {
  version: 1;
  vehicleId: string;
  parts?: PartsSelection;
  direction: Direction;
  stance: string;
  trimMode: 'Match My Truck' | 'Customize It';
  trimPackage: string;
  trim: Record<TrimField, string>;
  color: string;
  secondaryColor: string;
  roofColor: string;
  finish: 'Gloss' | 'Satin';
  paintMode: 'Solid' | 'Two-tone';
  twoToneStyle: 'Upper cab' | 'Center band' | 'Lower body' | 'Rocker';
  cabPaint: 'Roof only' | 'Roof and pillars';
  contrastRoof: boolean;
  wheelId: string;
  tire: string;
  roof: string;
  view: View;
};
export function defaultConfiguration(vehicle = vehicles[0]): Configuration {
  const squarebody = vehicle.id === 'Chevrolet-K10-1973-1974';
  const blueK10 = vehicle.id === 'Chevrolet-K10-1967';
  const greenK10 = vehicle.id === 'Chevrolet-K10-1968';
  const seafoam1967 = vehicle.id === 'Chevrolet-C10-1967';
  const blue1968 = vehicle.id === 'Chevrolet-C10-1968';
  const fordStudio = vehicle.manufacturer === 'Ford' && !vehicle.roofOptions.length && vehicle.views.side.studio?.paintScene;
  return {
    version: 1,
    vehicleId: vehicle.id,
    direction: vehicle.directions[0],
    stance: 'stock',
    trimMode: 'Match My Truck',
    trimPackage: 'unverified',
    trim: { ...baseTrim },
    color: vehicle.referencePaint?.color ?? (squarebody ? '#237cae' : vehicle.id === squarebody1976.id ? '#d34b20' : fordStudio || vehicle.views.side.studio?.solidOnly ? '#1678ba' : blueK10 ? '#087ca2' : greenK10 ? '#20584b' : seafoam1967 ? '#63aba6' : blue1968 ? '#087fb8' : vehicle.model === 'K5' && vehicle.year <= 1970 ? '#a9adb1' : vehicle.views.side.studio?.openTopRoot ? '#1678ba' : vehicle.views.side.studio?.paintScene ? '#bc252c' : colors[0].hex),
    secondaryColor: vehicle.referencePaint?.secondaryColor ?? '#e5e7e7',
    roofColor: vehicle.referencePaint?.secondaryColor ?? '#e5e7e7',
    finish: 'Gloss',
    paintMode: vehicle.referencePaint?.paintMode ?? (fordStudio || vehicle.views.side.studio?.solidOnly || blueK10 || greenK10 || seafoam1967 || blue1968 || (vehicle.model === 'K5' && vehicle.year <= 1970) ? 'Solid' : vehicle.views.side.studio?.paintScene ? 'Two-tone' : 'Solid'),
    twoToneStyle: vehicle.views.side.studio?.rockerOnly ? 'Rocker' : vehicle.model === '3100' ? 'Upper cab' : fordStudio || vehicle.model === 'Bronco' || (vehicle.model === 'K5' && vehicle.year >= 1973) || ['C10', 'K10'].includes(vehicle.model)
      ? 'Center band'
      : 'Lower body',
    cabPaint: fordStudio || ['C10', 'K10'].includes(vehicle.model)
      ? 'Roof and pillars'
      : 'Roof only',
    contrastRoof: vehicle.referencePaint?.contrastRoof ?? (seafoam1967 || squarebody),
    wheelId: 'street-temp',
    tire: 'Street performance',
    roof: 'White top',
    view: vehicle.views['front-quarter'].studio ? 'front-quarter' : 'side',
  };
}
export function allowedStances(direction: Direction) {
  return stances.filter(
    (s) => s.direction === 'Both' || s.direction === direction,
  );
}

/** Wheel choices must have artwork for the selected roof and height in every view. */
export function availableWheelIds(vehicle: Vehicle, c: Pick<Configuration, 'stance' | 'roof'>): string[] {
  const photos = Object.keys(vehicle.views.side.studio?.wheelPhotos ?? {}).filter((id) =>
    views.every((view) => {
      const pack = vehicle.views[view].studio;
      const mount = pack?.wheelPhotos?.[id]?.[c.stance];
      const roots = c.roof === 'Top off' && pack?.openTopRoot ? pack.openTopStanceRoots : pack?.stanceRoots;
      return mount?.faces.length === (view === 'front' ? 0 : 2) &&
        (c.stance === 'stock' || Boolean(roots?.[c.stance]));
    }));
  const staggered = views.every((view) => {
    const pack = vehicle.views[view].studio;
    return pack?.rimMount?.hubs.length === (view === 'front' ? 0 : 2) &&
      (c.stance === 'stock' || pack.stanceRoots?.[c.stance]);
  }) ? staggeredWheelSets.filter(({ style }) => vehicle.model === 'OBS' ||
    (vehicle.model === 'C10' && 'c10Url' in style)).map(({ id }) => id) : [];
  const scenesFor = (view: View) => {
    const pack = vehicle.views[view].studio;
    return c.roof === 'Top off' && pack?.openTopRoot ? pack.openTopWheelScenes : pack?.wheelScenes;
  };
  return ['street-temp', ...Object.keys(scenesFor('side') ?? {}).filter((id) =>
    id !== 'street-temp' && views.every((view) => Boolean(scenesFor(view)?.[id]?.[c.stance]))), ...photos, ...staggered];
}

export function normalize(input: unknown): Configuration {
  const raw =
    input && typeof input === 'object' ? (input as Partial<Configuration>) : {};
  const vehicleId = resolveVehicleId(raw.vehicleId);
  const v = vehicles.find((v) => v.id === vehicleId) || vehicles[0];
  const c = defaultConfiguration(v);
  const pick = <T extends string>(
    value: unknown,
    options: readonly T[],
    fallback: T,
  ): T => (options.includes(value as T) ? (value as T) : fallback);
  const hex = (value: unknown, fallback: string) =>
    typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)
      ? value
      : fallback;
  c.direction = pick(raw.direction, v.directions, c.direction);
  c.stance = pick(
    raw.stance,
    allowedStances(c.direction).map((s) => s.id),
    'stock',
  );
  c.trimMode = pick(
    raw.trimMode,
    ['Match My Truck', 'Customize It'],
    c.trimMode,
  );
  c.trimPackage = pick(
    raw.trimPackage,
    v.packages.map((p) => p.id),
    c.trimPackage,
  );
  for (const key of trimFields)
    c.trim[key] = pick(raw.trim?.[key], v.trim[key], baseTrim[key]);
  if (c.trimMode === 'Match My Truck')
    c.trim = { ...v.packages.find((p) => p.id === c.trimPackage)!.selections };
  c.color = hex(raw.color, c.color);
  c.secondaryColor = hex(raw.secondaryColor, c.secondaryColor);
  c.roofColor = hex(raw.roofColor, c.roofColor);
  c.finish = pick(raw.finish, ['Gloss', 'Satin'], c.finish);
  c.paintMode = pick(raw.paintMode, ['Solid', 'Two-tone'], c.paintMode);
  const chevyPickup = ['C10', 'K10'].includes(v.model);
  c.twoToneStyle = chevyPickup
    ? pick(
        raw.twoToneStyle,
        ['Center band', 'Lower body'],
        raw.vehicleId ? 'Lower body' : c.twoToneStyle,
      )
    : 'Lower body';
  c.cabPaint = chevyPickup || (v.manufacturer === 'Ford' && !v.roofOptions.length && v.views.side.studio?.paintScene) ? 'Roof and pillars' : 'Roof only';
  c.contrastRoof =
    !v.roofOptions.length && v.contrastingRoof && raw.contrastRoof === true;
  c.wheelId = pick(
    raw.wheelId,
    wheelCatalog.map((w) => w.id),
    c.wheelId,
  );
  c.tire = pick(raw.tire, tires, c.tire);
  c.roof = v.roofOptions.length ? pick(raw.roof, v.roofOptions, c.roof) : 'Not applicable';
  c.view = pick(raw.view, views, c.view);
  // Unsupported customization is paused during the artwork rebuild. Apply this
  // to restored/shared builds too, so hidden legacy options cannot alter a view.
  const pack = v.views.side.studio;
  const stanceRoots = c.roof === 'Top off' && pack?.openTopRoot ? pack.openTopStanceRoots : pack?.stanceRoots;
  c.stance = pick(raw.stance, ['stock', ...Object.keys(stanceRoots ?? {})], 'stock');
  if (v.model === 'K5' && c.stance !== 'stock') c.direction = 'Lowered';
  const parts = normalizeParts(v, c.stance, raw.parts);
  if (parts) c.parts = parts;
  c.trimMode = 'Match My Truck';
  c.trimPackage = 'unverified';
  c.trim = { ...baseTrim };
  c.wheelId = pick(raw.wheelId, availableWheelIds(v, c), 'street-temp');
  c.tire = titan7Packages.find((wheelPackage) => wheelPackage.id === c.wheelId)?.tire ?? 'Street performance';
  if (pack?.rockerOnly) c.twoToneStyle = 'Rocker';
  else if (pack?.paintScene) c.twoToneStyle = pack.rockerPaint
    ? pick(raw.twoToneStyle, ['Center band', 'Rocker'], 'Center band')
    : 'Center band';
  if (pack?.upperCab) c.twoToneStyle = 'Upper cab';
  if (v.views.side.studio?.solidOnly) {
    c.paintMode = 'Solid';
    c.contrastRoof = false;
  }
  return c;
}
export function summary(c: Configuration): Record<string, string> {
  const v = vehicles.find((v) => v.id === c.vehicleId)!;
  const upperCab = v.model === '3100' && c.paintMode === 'Two-tone';
  const sizedWheel = sizedWheelOptions.find((wheel) => c.wheelId.startsWith(`${wheel.id}-`));
  const staggeredSet = staggeredWheelSets.find((set) => set.id === c.wheelId);
  const titan7Package = titan7Packages.find((wheelPackage) => wheelPackage.id === c.wheelId);
  return {
    Vehicle: `${v.year}${v.yearEnd ? `–${v.yearEnd}` : ''} ${v.manufacturer} ${v.model}`,
    ...partDetails(c.parts),
    'Exterior trim': 'As pictured; custom requests to be discussed',
    'Ride height': v.model === 'K5' && c.stance === 'stock' ? 'As pictured' : v.views.side.studio?.stanceRoots
      ? pickupStanceOptions.find((s) => s.id === c.stance)?.label || 'Stock'
      : v.model === 'Bronco' ? 'As pictured (lifted)' : 'As pictured',
    Paint: v.views.side.studio?.fixedAppearance
      ? 'Red / white center band, red cab - as pictured'
      : `${c.color} · ${c.finish} · ${c.paintMode}${c.paintMode === 'Two-tone' ? ` / ${c.secondaryColor}` : ''}`,
    'Two-tone pattern':
      c.paintMode === 'Two-tone' ? c.twoToneStyle : 'Not applicable',
    [v.model === 'Bronco' ? 'Front cab roof' : 'Contrasting roof']: v.model === 'Bronco' ? 'Body color (fixed steel roof)' : upperCab ? c.secondaryColor : c.contrastRoof ? c.roofColor : 'No',
    'Cab paint coverage': upperCab ? 'Roof and pillars' : c.contrastRoof ? ['C10', 'K10'].includes(v.model) && v.year >= 1973 ? 'Roof and cab back; door window frames stay body color' : c.cabPaint : 'Body color',
    Wheels: c.wheelId === coysC70.id ? coysC70.label
      : staggeredSet ? `${staggeredSet.style.brand} ${staggeredSet.style.label} · ${staggeredSet.label}`
      : titan7Package?.wheel ?? kmcWheelOptions.find((wheel) => wheel.id === c.wheelId)?.label ?? (c.wheelId === 'baja-black'
      ? 'American Racing Baja - Black'
      : c.wheelId === 'baja-polished'
      ? 'American Racing Baja · Polished'
      : sizedWheel ? `${sizedWheel.summary} · ${c.wheelId.endsWith('20') ? '20' : '18'}″`
      : v.model === 'K5' && c.stance !== 'stock' ? 'Street wheels'
      : v.model === 'OBS' || v.model === '3100' || v.views.side.studio?.wheelScenes ? 'Stock' : 'As pictured; fitment to be discussed'),
    Tires: c.wheelId === coysC70.id
      ? v.model === 'K5' && c.stance === 'stock' ? 'Pictured tires with a thin white stripe · size to be confirmed'
      : 'Low-profile street tires with a thin white stripe · size to be confirmed'
      : v.model === '3100' && c.wheelId.startsWith('torq-thrust-') ? 'Street tires · size and clearance to be confirmed'
      : staggeredSet ? 'Low-profile street tires · confirm size and clearance' : titan7Package?.tire ?? ((v.model === 'C10' && v.year >= 1973) || (v.model === 'K5' && c.stance !== 'stock') ? 'Street tires; size to be discussed' : 'As pictured; size to be discussed'),
    [v.roofOptions.length && v.model !== 'K5' ? 'Rear hardtop' : 'K5 roof']: v.roofOptions.length ? c.roof : 'Not applicable',
    ...(v.model === 'K5' ? { Interior: v.interiorDescription ?? 'Black dash and roll bar; gray/black patterned seat centers with light outer upholstery' } : {}),
    ...(v.model === 'Bronco' ? { Interior: 'Black vinyl upholstery' } : {}),
  };
}
export const fitmentNotice =
  'Final wheel fitment, backspacing, brake clearance, suspension geometry, and tire sizing must be confirmed by AZ Sport Trucks.';

