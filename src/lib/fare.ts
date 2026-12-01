// Fare maths. This one file is used twice: when the site is built (so prices
// are in the page text) and in the visitor's browser (the fare estimator).
// Keep it free of imports so it runs in both places.

export type Basis = 'per_trip' | 'per_day' | 'per_km' | 'percent';

export interface Vehicle {
  id: string;
  ratePerKm: number;
  active: boolean;
}

export interface Charge {
  id: string;
  amount: number;
  basis: Basis;
  appliesTo: 'all' | string[];
  show: 'included' | 'actuals';
  active: boolean;
}

export interface FareInput {
  km: number | null;
  days: number;
  vehicle: Vehicle;
  charges: Charge[];
  minKmPerDay: number;
  fixedPrice?: number | null;
}

export interface FareLine {
  id: string;
  amount: number;
}

export interface FareResult {
  billableKm: number;
  base: number;
  lines: FareLine[];
  actuals: string[];
  total: number;
}

function applies(charge: Charge, vehicleId: string): boolean {
  return charge.active && (charge.appliesTo === 'all' || charge.appliesTo.includes(vehicleId));
}

export function computeFare(input: FareInput): FareResult | null {
  const { vehicle, charges, minKmPerDay } = input;
  const days = Math.max(1, Math.floor(Number(input.days) || 1));
  const km = typeof input.km === 'number' && Number.isFinite(input.km) && input.km > 0 ? input.km : null;
  const mine = charges.filter((c) => applies(c, vehicle.id));
  const actuals = mine.filter((c) => c.show === 'actuals').map((c) => c.id);

  if (typeof input.fixedPrice === 'number' && input.fixedPrice > 0) {
    return { billableKm: km ?? 0, base: input.fixedPrice, lines: [], actuals, total: input.fixedPrice };
  }
  if (km === null) return null;

  const billableKm = Math.max(km, Math.max(0, minKmPerDay) * days);
  const base = Math.round(billableKm * vehicle.ratePerKm);
  const lines: FareLine[] = mine
    .filter((c) => c.show === 'included')
    .map((c) => {
      let amount = c.amount;
      if (c.basis === 'per_day') amount = c.amount * days;
      else if (c.basis === 'per_km') amount = c.amount * billableKm;
      else if (c.basis === 'percent') amount = (base * c.amount) / 100;
      return { id: c.id, amount: Math.round(amount) };
    });
  const total = base + lines.reduce((sum, l) => sum + l.amount, 0);
  return { billableKm, base, lines, actuals, total };
}

export function formatInr(n: number): string {
  return '₹' + Math.round(n).toLocaleString('en-IN');
}
