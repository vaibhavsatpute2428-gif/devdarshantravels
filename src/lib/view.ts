// Build-time helpers that combine routes, rates and language into what a page shows.
import { computeFare, formatInr, type FareResult } from './fare';
import { describeFare, type FareStrings, type FareText } from './fareText';
import { bookingLines, buildWhatsAppUrl, type MessageStrings } from './whatsapp';
import { getRoute, type Fares, type RouteView, type Settings, type VehicleInfo } from './data';
import { pick, t, type Locale } from './i18n';

export function fareStrings(locale: Locale): FareStrings {
  return { kmLine: t(locale, 'fare.kmLine'), actuals: t(locale, 'fare.actuals'), minKm: t(locale, 'fare.minKm'), fixed: t(locale, 'fare.fixed') };
}

export function messageStrings(locale: Locale): MessageStrings {
  return {
    hello: t(locale, 'wa.hello'), trip: t(locale, 'wa.trip'), yatra: t(locale, 'wa.yatra'), car: t(locale, 'wa.car'),
    days: t(locale, 'wa.days'), date: t(locale, 'wa.date'), dateOpen: t(locale, 'wa.dateOpen'),
    estimate: t(locale, 'wa.estimate'), askFare: t(locale, 'wa.askFare'),
  };
}

export const activeVehicles = (fares: Fares): VehicleInfo[] => fares.vehicles.filter((v) => v.active);

export function chargeNames(locale: Locale, fares: Fares): Record<string, string> {
  return Object.fromEntries(fares.charges.map((c) => [c.id, pick(c.name, locale) ?? c.id]));
}

/** Whether the number of days can change a fare with the current rules. */
export function daysMatter(fares: Fares): boolean {
  return fares.minKmPerDay > 0 || fares.charges.some((c) => c.active && c.basis === 'per_day' && c.show === 'included');
}

export interface PricedVehicle {
  vehicle: VehicleInfo;
  name: string;
  result: FareResult | null;
  text: FareText | null;
}

export function priceRoute(locale: Locale, route: RouteView, fares: Fares): PricedVehicle[] {
  const names = chargeNames(locale, fares);
  return activeVehicles(fares).map((vehicle) => {
    const fixedPrice = route.fixedPrices[vehicle.id] ?? null;
    const result = computeFare({ km: route.km, days: route.days, vehicle, charges: fares.charges, minKmPerDay: fares.minKmPerDay, fixedPrice });
    const text = result
      ? describeFare(result, { km: route.km, ratePerKm: vehicle.ratePerKm, minKmPerDay: fares.minKmPerDay, chargeNames: names, isFixed: fixedPrice !== null, strings: fareStrings(locale) })
      : null;
    return { vehicle, name: pick(vehicle.name, locale) ?? vehicle.id, result, text };
  });
}

/** "sedan ₹5,693, 7-seater ₹8,220" for titles and descriptions. Empty when the route has no price. */
export function fareSummary(locale: Locale, route: RouteView, fares: Fares): string {
  return priceRoute(locale, route, fares)
    .filter((p) => p.text)
    .map((p) => `${locale === 'en' ? p.name.toLowerCase() : p.name} ${p.text!.total}`)
    .join(', ');
}

/** The name in the other script, as a highway board would show it. */
export function altName(route: RouteView, locale: Locale): { text: string; lang: Locale } {
  const lang: Locale = locale === 'en' ? 'mr' : 'en';
  return { text: getRoute(route.slug, lang)?.name ?? '', lang };
}

export function whatsappHref(locale: Locale, settings: Settings, input?: Parameters<typeof bookingLines>[1]): string {
  return buildWhatsAppUrl(settings.whatsapp, input ? bookingLines(messageStrings(locale), input) : []);
}

export function telHref(settings: Settings): string {
  return 'tel:+' + (settings.phone.replace(/\D/g, '') || settings.whatsapp);
}

/** "+91 93099 74672" -> "93099 74672" for buttons. */
export function shortPhone(settings: Settings): string {
  return settings.phone.replace(/^\+?91[\s-]*/, '') || settings.phone;
}

/** Everything the browser needs to run the estimator. Embedded once per page as JSON. */
export function estimatorConfig(locale: Locale, routes: RouteView[], fares: Fares, settings: Settings) {
  return {
    phone: settings.whatsapp,
    minKmPerDay: fares.minKmPerDay,
    showDays: daysMatter(fares),
    routes: routes.map((r) => {
      const alt = altName(r, locale);
      return { slug: r.slug, name: r.name, alt: alt.text, chant: r.chant, km: r.km, days: r.days, fixed: r.fixedPrices, isYatra: r.kind === 'package' };
    }),
    vehicles: activeVehicles(fares).map((v) => ({ id: v.id, name: pick(v.name, locale) ?? v.id, ratePerKm: v.ratePerKm, active: true })),
    charges: fares.charges.map((c) => ({ id: c.id, amount: c.amount, basis: c.basis, appliesTo: c.appliesTo, show: c.show, active: c.active })),
    chargeNames: chargeNames(locale, fares),
    strings: {
      fare: fareStrings(locale),
      message: messageStrings(locale),
      total: t(locale, 'est.total'),
      askTitle: t(locale, 'est.askTitle'),
      askNote: t(locale, 'est.askNote'),
      from: t(locale, 'est.from'),
    },
  };
}

/** Adds the business name to a page title when there is room for it in a search result. */
export function brandTitle(locale: Locale, base: string): string {
  const full = `${base} | ${t(locale, 'brand.name')}`;
  if (full.length <= 65) return full;
  const short = `${base} | Dev Darshan`;
  return short.length <= 65 ? short : base;
}

export type EstimatorConfig = ReturnType<typeof estimatorConfig>;
export { formatInr };
