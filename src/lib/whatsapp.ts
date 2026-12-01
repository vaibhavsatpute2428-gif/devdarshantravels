// WhatsApp links and the pre-filled booking message. No imports: this file
// also runs in the visitor's browser.

export function buildWhatsAppUrl(phone: string, lines: string[]): string {
  const digits = phone.replace(/\D/g, '');
  const text = lines.map((l) => l.trim()).filter(Boolean).join('\n');
  return 'https://wa.me/' + digits + (text ? '?text=' + encodeURIComponent(text) : '');
}

export interface MessageStrings {
  hello: string;
  trip: string; // "Trip: Pune to {name} and back"
  yatra: string; // "Yatra: {name}"
  car: string;
  days: string;
  date: string;
  dateOpen: string;
  estimate: string;
  askFare: string;
}

export interface MessageInput {
  name: string;
  isYatra?: boolean;
  km?: number | null;
  car?: string;
  days?: number | null;
  date?: string;
  total?: string | null;
}

const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key) => (key in vars ? String(vars[key]) : whole));

/** The lines of the message a visitor sends when they tap "Book on WhatsApp". */
export function bookingLines(s: MessageStrings, m: MessageInput): string[] {
  const trip = fill(m.isYatra ? s.yatra : s.trip, { name: m.name }) + (m.km ? ` (${m.km} km)` : '');
  return [
    s.hello,
    m.name ? trip : '',
    m.car ? fill(s.car, { car: m.car }) : '',
    m.days ? fill(s.days, { n: m.days }) : '',
    fill(s.date, { date: m.date || s.dateOpen }),
    m.total ? fill(s.estimate, { amount: m.total }) : s.askFare,
  ];
}
