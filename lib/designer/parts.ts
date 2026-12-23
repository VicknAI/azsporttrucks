import { chassis } from '../chassis-data';
import type { Vehicle } from './manifest';

type Powertrain = {
  engine: string;
  details: string;
  transmission: '6L80-E' | '10L90-E' | 'T56 Super Magnum';
  drive: '2WD' | '4WD';
  sku: string;
};

export const packageGroups = ['All packages', 'LS automatic', 'LT automatic', 'LS manual', 'LT manual'] as const;
export type PackageGroup = typeof packageGroups[number];

// Vendor item codes identify the exact combination, including the two different LS3 kits.
const selections: Powertrain[] = [
  { engine: 'LS3', details: '6.2L V8 · 430 hp', transmission: '6L80-E', drive: '2WD', sku: 'LS362L2WDw6L80-E' },
  { engine: 'LS3', details: '6.2L V8 · 430 hp', transmission: '6L80-E', drive: '4WD', sku: 'LS362L4WDw6L80-E' },
  { engine: 'LS376/480', details: '6.2L V8 · Hot Cam', transmission: '6L80-E', drive: '2WD', sku: 'LS37648062L2WDw6L80-E' },
  { engine: 'LS376/525', details: '6.2L V8 · 525 hp', transmission: '6L80-E', drive: '2WD', sku: 'LS37652562L2WDw6L80-E' },
  { engine: 'L8T', details: '6.6L V8', transmission: '6L80-E', drive: '2WD', sku: 'L8T66L2WDw6L80-E' },
  { engine: 'L8P', details: '6.6L V8', transmission: '6L80-E', drive: '2WD', sku: 'L8P66L2WDw6L80-E' },
  { engine: 'LT1', details: '6.2L V8 · Wet sump', transmission: '6L80-E', drive: '2WD', sku: 'LT162LWetSump2WDw6L80-E' },
  { engine: 'LT1', details: '6.2L V8 · Wet sump', transmission: '10L90-E', drive: '2WD', sku: 'LT162LWetSumpw10L90-E' },
  { engine: 'LT4', details: 'Supercharged 6.2L V8 · Wet sump', transmission: '6L80-E', drive: '2WD', sku: 'LT462LSCWetSump2WDw6L80-E' },
  { engine: 'LT4', details: 'Supercharged 6.2L V8 · Wet sump', transmission: '10L90-E', drive: '2WD', sku: 'LT462LSCWetSumpw10L90-E' },
  { engine: 'LS376/480', details: '6.2L V8 · Hot Cam', transmission: 'T56 Super Magnum', drive: '2WD', sku: 'LS376480w6-Speed' },
  { engine: 'LS376/515', details: '6.2L V8', transmission: 'T56 Super Magnum', drive: '2WD', sku: 'LS376515w6-Speed' },
  { engine: 'LS376/525', details: '6.2L V8 · 525 hp', transmission: 'T56 Super Magnum', drive: '2WD', sku: 'LS376525w6-Speed' },
  { engine: 'LT1', details: '6.2L V8 · Wet sump', transmission: 'T56 Super Magnum', drive: '2WD', sku: 'LT162LWetSumpw6-Speed' },
  { engine: 'LT4', details: 'Supercharged 6.2L V8 · Wet sump', transmission: 'T56 Super Magnum', drive: '2WD', sku: 'LT462LSCWetSumpw6-Speed' },
];

const packages = selections.map((part) => ({
  ...part,
  group: `${part.engine.startsWith('LS') ? 'LS' : 'LT'} ${part.transmission === 'T56 Super Magnum' ? 'manual' : 'automatic'}`,
  gearbox: part.transmission === 'T56 Super Magnum' ? '6-speed manual'
    : part.transmission === '10L90-E' ? '10-speed automatic' : '6-speed automatic',
  url: `https://www.gmperformancemotor.com/parts/${part.sku}.html`,
}));

export function recommendedParts(vehicle: Pick<Vehicle, 'manufacturer' | 'model'>, group: PackageGroup) {
  if (vehicle.manufacturer !== 'Chevrolet') return [];
  const matches = packages.filter((part) => group === 'All packages' || part.group === group);
  // A model can be converted. Show the relevant drivetrain first without promising fitment.
  const preferred = vehicle.model === 'K10' || vehicle.model === 'K5' ? '4WD' : '2WD';
  return matches.sort((a, b) => Number(b.drive === preferred) - Number(a.drive === preferred));
}

export type PartKind = 'engine' | 'chassis';
export type PartsSelection = Partial<Record<PartKind, string>>;
type Truck = Pick<Vehicle, 'manufacturer' | 'model' | 'year' | 'yearEnd'>;

// Only use a guide entry if it covers the entire year group in the designer.
const applications = [
  ['C10', 1963, 1966, 'c63'],
  ['C10', 1967, 1972, 'c67'],
  ['C10', 1973, 1987, 'c73'],
  ['K10', 1963, 1966, 'k63'],
  ['K10', 1967, 1972, 'k67'],
  ['K10', 1973, 1980, 'k73'],
  ['K10', 1981, 1987, 'k81'],
  ['K5', 1969, 1972, 'b69'],
] as const;

export function recommendedChassis(vehicle: Truck, stance: string) {
  if (vehicle.manufacturer !== 'Chevrolet') return [];
  // The guide only covers 4×4 Blazers. Lowered street builds need a fitment review.
  if (vehicle.model === 'K5' && stance !== 'stock') return [];
  const app = applications.find(([model, start, end]) =>
    vehicle.model === model && vehicle.year >= start && (vehicle.yearEnd ?? vehicle.year) <= end
  )?.[3];
  if (!app) return [];
  const preferred = vehicle.model !== 'C10'
    ? ['rs-legend-blazer', 'rs-legend-pickup', 'tci-pro-blazer', 'tci-pro-pickup', 'scotts-apex']
    : stance === 'frame'
      ? ['tci-grounded', 'revb', 'fatfender', 'gsi-air', 'scotts-air']
      : stance === 'stock'
        ? [`rs-spec-${app}`, 'tci-touring', `rs-fast-${app}`]
        : ['tci-classic', 'fatfender', `rs-spec-${app}`];
  const rank = (id: string) => preferred.includes(id) ? preferred.indexOf(id) : preferred.length;
  return chassis.filter((item) => item.apps.includes(app)).sort((a, b) => rank(a.id) - rank(b.id));
}

// Drafts and share links contain only catalog IDs. Resolve names locally and
// discard choices that no longer apply, including after a change of stance.
export function normalizeParts(vehicle: Truck, stance: string, raw?: PartsSelection) {
  if (!raw) return;
  const engines = recommendedParts(vehicle, 'All packages');
  const frames = recommendedChassis(vehicle, stance);
  const parts: PartsSelection = {};
  if (raw.engine && (engines.length ? engines.some(p => p.sku === raw.engine) : raw.engine === 'ask'))
    parts.engine = raw.engine;
  if (raw.chassis && (frames.length ? frames.some(p => p.id === raw.chassis) : raw.chassis === 'ask'))
    parts.chassis = raw.chassis;
  return parts.engine || parts.chassis ? parts : undefined;
}

export function partDetails(parts?: PartsSelection): Record<string, string> {
  const details: Record<string, string> = {};
  if (!parts) return details;
  const engine = packages.find(p => p.sku === parts.engine);
  const frame = chassis.find(p => p.id === parts.chassis);
  if (engine) details['Engine package'] = `${engine.engine} + ${engine.transmission} · ${engine.drive} · ${engine.sku}`;
  if (parts.engine === 'ask') details['Engine package'] = 'Help me choose an engine and transmission';
  if (frame) details.Chassis = `${frame.brand} ${frame.name}`;
  if (parts.chassis === 'ask') details.Chassis = 'Help me choose a chassis';
  return details;
}
