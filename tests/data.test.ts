import { describe, it, expect } from 'vitest';
import { toNumber, getFares, getRoute, getRoutes, getSettings, mergeLocale } from '../src/lib/data';

describe('toNumber', () => {
  it('accepts numbers and numeric text', () => {
    expect(toNumber(361, 'x')).toBe(361);
    expect(toNumber('361', 'x')).toBe(361);
    expect(toNumber(' 1,000 ', 'x')).toBe(1000);
  });
  it('treats blank as no value', () => {
    expect(toNumber('', 'x')).toBeNull();
    expect(toNumber(null, 'x')).toBeNull();
    expect(toNumber(undefined, 'x')).toBeNull();
  });
  it('names the place when the value is not a number', () => {
    expect(() => toNumber('abc', 'routes/x.yaml km')).toThrow(/routes\/x\.yaml km/);
  });
});

describe('mergeLocale', () => {
  it('lays the translation over English and ignores blanks', () => {
    const merged = mergeLocale({ km: 361, name: 'Shirdi', intro: 'Hello', tips: [{ title: 'a' }] }, { name: 'शिर्डी', intro: '', tips: [] });
    expect(merged).toEqual({ km: 361, name: 'शिर्डी', intro: 'Hello', tips: [{ title: 'a' }] });
  });
});

describe('seed data', () => {
  it('loads the fares the live site uses', () => {
    const f = getFares();
    expect(f.minKmPerDay).toBe(0);
    expect(f.vehicles.filter((v) => v.active).map((v) => [v.id, v.ratePerKm])).toEqual([['sedan', 13], ['seven', 20]]);
    expect(f.charges.map((c) => [c.id, c.amount, c.show])).toEqual([['driver', 1000, 'included'], ['tolls', 0, 'actuals']]);
    expect(f.charges[0].appliesTo).toBe('all');
  });
  it('loads settings with the booking number', () => {
    expect(getSettings().whatsapp).toBe('919309974672');
  });
  it('gives every locale the shared route facts', () => {
    for (const locale of ['en', 'hi', 'mr'] as const) {
      const r = getRoute('pune-to-shirdi-cab', locale)!;
      expect(r.km).toBe(361);
      expect(r.kind).toBe('temple');
      expect(r.chant).toBe('ॐ साई राम');
      expect(r.roads.length).toBe(2);
    }
    expect(getRoute('pune-to-shirdi-cab', 'mr')!.name).toBe('शिर्डी');
    expect(getRoute('pune-to-shirdi-cab', 'en')!.name).toBe('Shirdi');
  });
  it('returns routes in their set order and nothing for an unknown slug', () => {
    const routes = getRoutes('en');
    expect(routes[0].slug).toBe('pune-to-shirdi-cab');
    expect(getRoute('nope', 'en')).toBeUndefined();
  });
});

import { telHref } from '../src/lib/view';
describe('telHref', () => {
  it('dials the phone number, not the WhatsApp number, when they differ', () => {
    const s = { ...getSettings(), phone: '+91 20 1234 5678', whatsapp: '919309974672' };
    expect(telHref(s)).toBe('tel:+912012345678');
  });
  it('falls back to the WhatsApp number when no phone is set', () => {
    expect(telHref({ ...getSettings(), phone: '' })).toBe('tel:+919309974672');
  });
});
