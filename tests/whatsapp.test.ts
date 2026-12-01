import { describe, it, expect } from 'vitest';
import { buildWhatsAppUrl } from '../src/lib/whatsapp';

describe('buildWhatsAppUrl', () => {
  it('joins lines and encodes them', () => {
    expect(buildWhatsAppUrl('919309974672', ['Trip: Pune to Shirdi', 'Date: not decided'])).toBe(
      'https://wa.me/919309974672?text=' + encodeURIComponent('Trip: Pune to Shirdi\nDate: not decided'),
    );
  });
  it('drops empty lines', () => {
    const u = buildWhatsAppUrl('919309974672', ['a', '', '   ', 'b']);
    expect(decodeURIComponent(u.split('text=')[1])).toBe('a\nb');
  });
  it('keeps symbols and Devanagari intact', () => {
    const lines = ['Tom & Jerry', 'अंदाज: ₹5,693', 'a=b?c#d'];
    const u = buildWhatsAppUrl('919309974672', lines);
    expect(u.split('text=')[1]).not.toMatch(/[&#\s₹]/);
    expect(decodeURIComponent(u.split('text=')[1])).toBe(lines.join('\n'));
  });
  it('reduces the phone to digits', () => {
    expect(buildWhatsAppUrl('+91 93099 74672', ['hi'])).toBe('https://wa.me/919309974672?text=hi');
  });
  it('gives a plain chat link when there is nothing to say', () => {
    expect(buildWhatsAppUrl('919309974672', [])).toBe('https://wa.me/919309974672');
  });
});

import { bookingLines, type MessageStrings } from '../src/lib/whatsapp';

const S: MessageStrings = {
  hello: 'Hello', trip: 'Trip: Pune to {name} and back', yatra: 'Yatra: {name}', car: 'Car: {car}',
  days: 'Days: {n}', date: 'Date: {date}', dateOpen: 'not decided yet', estimate: 'Estimate: {amount}', askFare: 'Please send me the fare.',
};

describe('bookingLines', () => {
  it('writes a complete message for a priced trip with no date', () => {
    expect(bookingLines(S, { name: 'Shirdi', km: 361, car: 'Sedan', total: '₹5,693' })).toEqual([
      'Hello', 'Trip: Pune to Shirdi and back (361 km)', 'Car: Sedan', '', 'Date: not decided yet', 'Estimate: ₹5,693',
    ]);
  });
  it('asks for the fare when there is no estimate, as for another destination', () => {
    const lines = bookingLines(S, { name: 'Ujjain', car: '7-seater', date: '2027-01-14', total: null });
    expect(lines).toContain('Trip: Pune to Ujjain and back');
    expect(lines).toContain('Date: 2027-01-14');
    expect(lines[lines.length - 1]).toBe('Please send me the fare.');
  });
  it('still makes sense when the place was left empty', () => {
    const lines = bookingLines(S, { name: '', car: 'Sedan', total: null }).filter(Boolean);
    expect(lines).toEqual(['Hello', 'Car: Sedan', 'Date: not decided yet', 'Please send me the fare.']);
  });
  it('names a yatra and includes days when given', () => {
    expect(bookingLines(S, { name: 'Ashtavinayak', isYatra: true, days: 2, total: null })).toContain('Yatra: Ashtavinayak');
    expect(bookingLines(S, { name: 'Ashtavinayak', isYatra: true, days: 2, total: null })).toContain('Days: 2');
  });
});
