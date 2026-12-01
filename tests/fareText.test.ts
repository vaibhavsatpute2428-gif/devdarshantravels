import { describe, it, expect } from 'vitest';
import { computeFare, type Charge } from '../src/lib/fare';
import { describeFare } from '../src/lib/fareText';

const strings = { kmLine: '{km} km × {rate} = {amount}', actuals: 'Paid at actuals: {list}', minKm: 'A minimum of {km} km is billed per day.', fixed: 'Fixed price for this route' };
const sedan = { id: 'sedan', ratePerKm: 13, active: true };
const charges: Charge[] = [
  { id: 'driver', amount: 1000, basis: 'per_trip', appliesTo: 'all', show: 'included', active: true },
  { id: 'tolls', amount: 0, basis: 'per_trip', appliesTo: 'all', show: 'actuals', active: true },
];
const names = { driver: 'Driver allowance', tolls: 'Tolls and parking' };

describe('describeFare', () => {
  it('shows the sum the way the site prints it', () => {
    const r = computeFare({ km: 361, days: 1, vehicle: sedan, charges, minKmPerDay: 0 })!;
    expect(describeFare(r, { km: 361, ratePerKm: 13, minKmPerDay: 0, chargeNames: names, isFixed: false, strings })).toEqual({
      total: '₹5,693', kmLine: '361 km × ₹13 = ₹4,693', chargeLines: ['+ ₹1,000 Driver allowance'],
      actualsLine: 'Paid at actuals: Tolls and parking', note: '',
    });
  });
  it('explains the minimum when it raised the distance', () => {
    const r = computeFare({ km: 100, days: 1, vehicle: sedan, charges: [], minKmPerDay: 300 })!;
    const d = describeFare(r, { km: 100, ratePerKm: 13, minKmPerDay: 300, chargeNames: names, isFixed: false, strings });
    expect(d.kmLine).toBe('300 km × ₹13 = ₹3,900');
    expect(d.note).toBe('A minimum of 300 km is billed per day.');
    expect(d.actualsLine).toBe('');
  });
  it('says fixed price instead of a sum that would not add up', () => {
    const r = computeFare({ km: 361, days: 1, vehicle: sedan, charges, minKmPerDay: 0, fixedPrice: 5499 })!;
    const d = describeFare(r, { km: 361, ratePerKm: 13, minKmPerDay: 0, chargeNames: names, isFixed: true, strings });
    expect(d.total).toBe('₹5,499');
    expect(d.kmLine).toBe('Fixed price for this route');
    expect(d.chargeLines).toEqual([]);
  });
});

describe('a charge set to zero', () => {
  it('is left out of the breakdown instead of printing ₹0', () => {
    const zero: Charge[] = [{ id: 'driver', amount: 0, basis: 'per_trip', appliesTo: 'all', show: 'included', active: true }];
    const r = computeFare({ km: 361, days: 1, vehicle: sedan, charges: zero, minKmPerDay: 0 })!;
    const d = describeFare(r, { km: 361, ratePerKm: 13, minKmPerDay: 0, chargeNames: names, isFixed: false, strings });
    expect(r.total).toBe(4693);
    expect(d.chargeLines).toEqual([]);
  });
});
