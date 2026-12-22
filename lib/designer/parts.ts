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
