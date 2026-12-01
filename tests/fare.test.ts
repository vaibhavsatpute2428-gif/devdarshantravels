import { describe, it, expect } from 'vitest';
import { computeFare, formatInr, type Charge, type Vehicle } from '../src/lib/fare';

const sedan: Vehicle = { id: 'sedan', ratePerKm: 13, active: true };
const seven: Vehicle = { id: 'seven', ratePerKm: 20, active: true };
const allowance: Charge = { id: 'driver', amount: 1000, basis: 'per_trip', appliesTo: 'all', show: 'included', active: true };
const tolls: Charge = { id: 'tolls', amount: 0, basis: 'per_trip', appliesTo: 'all', show: 'actuals', active: true };
const seed = [allowance, tolls];
const base = { days: 1, charges: seed, minKmPerDay: 0 };

describe('computeFare reproduces the live site', () => {
  const live: [number, number, number][] = [
    [361, 5693, 8220], [332, 5316, 7640], [444, 6772, 9880], [458, 6954, 10160],
    [460, 6980, 10200], [531, 7903, 11620], [727, 10451, 15540],
  ];
  for (const [km, s, v] of live) {
    it(`${km} km`, () => {
      expect(computeFare({ ...base, km, vehicle: sedan })!.total).toBe(s);
      expect(computeFare({ ...base, km, vehicle: seven })!.total).toBe(v);
    });
  }
});

describe('computeFare rules', () => {
  it('bills the minimum km per day when the trip is shorter', () => {
    const r = computeFare({ km: 361, days: 2, vehicle: sedan, charges: [], minKmPerDay: 300 })!;
    expect(r.billableKm).toBe(600);
    expect(r.base).toBe(7800);
  });
  it('bills the real distance when it is longer than the minimum', () => {
    expect(computeFare({ km: 727, days: 2, vehicle: sedan, charges: [], minKmPerDay: 300 })!.billableKm).toBe(727);
  });
  it('multiplies a per-day charge by the days', () => {
    const c: Charge = { ...allowance, basis: 'per_day', amount: 400 };
    expect(computeFare({ ...base, km: 100, days: 3, vehicle: sedan, charges: [c] })!.total).toBe(1300 + 1200);
  });
  it('multiplies a per-km charge by the billable km', () => {
    const c: Charge = { ...allowance, basis: 'per_km', amount: 2 };
    expect(computeFare({ ...base, km: 100, vehicle: sedan, charges: [c] })!.total).toBe(1300 + 200);
  });
  it('takes a percentage of the base and rounds to a rupee', () => {
    const c: Charge = { ...allowance, basis: 'percent', amount: 5 };
    const r = computeFare({ ...base, km: 361, vehicle: sedan, charges: [c] })!;
    expect(r.lines[0].amount).toBe(235); // 5% of 4693 = 234.65
    expect(r.total).toBe(4928);
  });
  it('skips a charge that does not apply to the vehicle', () => {
    const c: Charge = { ...allowance, appliesTo: ['seven'] };
    expect(computeFare({ ...base, km: 100, vehicle: sedan, charges: [c] })!.total).toBe(1300);
    expect(computeFare({ ...base, km: 100, vehicle: seven, charges: [c] })!.total).toBe(3000);
  });
  it('ignores a charge that is switched off', () => {
    expect(computeFare({ ...base, km: 100, vehicle: sedan, charges: [{ ...allowance, active: false }] })!.total).toBe(1300);
  });
  it('lists at-actuals charges by id and keeps them out of the total', () => {
    const r = computeFare({ ...base, km: 361, vehicle: sedan })!;
    expect(r.actuals).toEqual(['tolls']);
    expect(r.lines).toEqual([{ id: 'driver', amount: 1000 }]);
  });
  it('uses a fixed price in place of the calculation', () => {
    const r = computeFare({ ...base, km: 361, vehicle: sedan, fixedPrice: 5499 })!;
    expect(r.total).toBe(5499);
    expect(r.lines).toEqual([]);
  });
  it('returns null when there is no distance and no fixed price', () => {
    expect(computeFare({ ...base, km: null, vehicle: sedan })).toBeNull();
    expect(computeFare({ ...base, km: 0, vehicle: sedan })).toBeNull();
    expect(computeFare({ ...base, km: Number.NaN, vehicle: sedan })).toBeNull();
  });
  it('prices a fixed-price package that has no distance', () => {
    expect(computeFare({ ...base, km: null, vehicle: sedan, fixedPrice: 9000 })!.total).toBe(9000);
  });
  it('treats days below 1 as 1', () => {
    const c: Charge = { ...allowance, basis: 'per_day', amount: 400 };
    expect(computeFare({ km: 100, days: 0, vehicle: sedan, charges: [c], minKmPerDay: 300 })!.total).toBe(3900 + 400);
  });
});

describe('formatInr', () => {
  it('uses Indian digit grouping', () => {
    expect(formatInr(10451)).toBe('₹10,451');
    expect(formatInr(125000)).toBe('₹1,25,000');
    expect(formatInr(950)).toBe('₹950');
  });
});
