import { describe, it, expect } from 'vitest';
import { pick, url, t, LOCALES } from '../src/lib/i18n';

describe('language helpers', () => {
  it('has three locales with English first', () => expect(LOCALES).toEqual(['en', 'hi', 'mr']));
  it('picks the locale value', () => expect(pick({ en: 'a', hi: 'b' }, 'hi')).toBe('b'));
  it('falls back to English when the translation is missing or blank', () => {
    expect(pick({ en: 'a', hi: '' }, 'hi')).toBe('a');
    expect(pick({ en: 'a' }, 'mr')).toBe('a');
    expect(pick({ en: 'a', hi: '   ' }, 'hi')).toBe('a');
    expect(pick(undefined, 'mr')).toBeUndefined();
  });
  it('builds localized addresses', () => {
    expect(url('en', '/fares/')).toBe('/fares/');
    expect(url('hi', '/fares/')).toBe('/hi/fares/');
    expect(url('mr', '/')).toBe('/mr/');
    expect(url('mr', 'pune-to-shirdi-cab')).toBe('/mr/pune-to-shirdi-cab/');
  });
  it('returns interface text, falling back to English, then to the key', () => {
    expect(t('en', 'cta.whatsapp')).toBe('Book on WhatsApp');
    expect(t('mr', 'cta.whatsapp')).not.toBe('Book on WhatsApp');
    expect(t('hi', 'no.such.key')).toBe('no.such.key');
  });
  it('fills in placeholders', () => {
    expect(t('en', 'fare.kmLine', { km: 361, rate: '₹13', amount: '₹4,693' })).toBe('361 km × ₹13 = ₹4,693');
  });
});

import { brandTitle } from '../src/lib/view';
describe('brandTitle', () => {
  it('adds the full name when it fits', () => expect(brandTitle('en', 'Pune to Shirdi Cab')).toBe('Pune to Shirdi Cab | Dev Darshan Travels'));
  it('shortens the name, then drops it, as the title grows', () => {
    const mid = 'Pune to Shirdi Cab: sedan ₹5,693, 7-seater ₹8,220';
    expect(brandTitle('en', mid)).toBe(mid + ' | Dev Darshan');
    const long = 'Pune to Shani Shingnapur Cab: sedan ₹5,316, 7-seater ₹7,640 and more';
    expect(brandTitle('en', long)).toBe(long);
  });
});
