// Reads the YAML files the owner edits (directly, or through the admin page)
// and hands clean, typed data to the pages.
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';
import type { Basis, Charge, Vehicle } from './fare';
import { DEFAULT_LOCALE, LOCALES, type Locale } from './i18n';

type L = Partial<Record<Locale, string>>;
const ROOT = process.cwd();
const ROUTES_DIR = path.join(ROOT, 'src/content/routes');

export interface Settings {
  businessName: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  hours: string;
  startYear: string;
  ownerName: string;
  instagram: string;
  facebook: string;
  youtube: string;
  googleProfileUrl: string;
  googleReviewUrl: string;
  serviceArea: L;
  tagline: L;
  announcement: { enabled: boolean; text: L; link: string };
  googleSiteVerification: string;
  cloudflareAnalyticsToken: string;
  googleTagManagerId: string;
  posthogProjectKey: string;
  posthogApiHost: string;
}

export interface VehicleInfo extends Vehicle {
  name: L;
  seats: number;
  note: L;
}

export interface ChargeInfo extends Charge {
  name: L;
}

export interface Fares {
  minKmPerDay: number;
  vehicles: VehicleInfo[];
  charges: ChargeInfo[];
}

export interface RouteView {
  slug: string;
  kind: 'temple' | 'package' | 'intercity';
  order: number;
  km: number | null;
  days: number;
  confirm: boolean;
  fixedPrices: Record<string, number>;
  name: string;
  temple: string;
  chant: string;
  title: string;
  description: string;
  intro: string;
  driveTime: string;
  tripLength: string;
  roads: { name: string; note: string; stops: string[] }[];
  tips: { title: string; text: string }[];
  addons: { name: string; note: string }[];
  faqs: { q: string; a: string }[];
  stops: string[];
}

export interface Review {
  name: string;
  trip: string;
  text: string;
  date: string;
}

function readYaml(file: string): any {
  const full = path.isAbsolute(file) ? file : path.join(ROOT, file);
  return parse(fs.readFileSync(full, 'utf8')) ?? {};
}

function isBlank(value: unknown): boolean {
  if (value === undefined || value === null) return true;
  if (typeof value === 'string') return value.trim() === '';
  if (Array.isArray(value)) return value.length === 0;
  return false;
}

/** "361" becomes 361. Blank is "no value". Anything else stops the build and says where. */
export function toNumber(value: unknown, where: string): number | null {
  if (isBlank(value)) return null;
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const n = Number(value.replace(/[,\s₹]/g, ''));
    if (Number.isFinite(n)) return n;
  }
  throw new Error(`Not a number in ${where}: "${String(value)}". Please correct it in the admin page.`);
}

/** Lays a translation over the English entry. Blank translated fields keep the English text. */
export function mergeLocale<T extends Record<string, any>>(base: T, over: Record<string, any> | undefined): T {
  const out: Record<string, any> = { ...base };
  for (const [key, value] of Object.entries(over ?? {})) {
    if (!isBlank(value)) out[key] = value;
  }
  return out as T;
}

const text = (v: unknown): string => (isBlank(v) ? '' : String(v).trim());
const list = (v: unknown): any[] => (Array.isArray(v) ? v : []);

export function getSettings(): Settings {
  const s = readYaml('src/data/settings.yaml');
  return {
    businessName: text(s.businessName) || 'Dev Darshan Travels',
    phone: text(s.phone),
    whatsapp: text(s.whatsapp).replace(/\D/g, ''),
    email: text(s.email),
    address: text(s.address),
    hours: text(s.hours),
    startYear: text(s.startYear),
    ownerName: text(s.ownerName),
    instagram: text(s.instagram),
    facebook: text(s.facebook),
    youtube: text(s.youtube),
    googleProfileUrl: text(s.googleProfileUrl),
    googleReviewUrl: text(s.googleReviewUrl),
    serviceArea: s.serviceArea ?? {},
    tagline: s.tagline ?? {},
    announcement: {
      enabled: s.announcement?.enabled === true,
      text: s.announcement?.text ?? {},
      link: text(s.announcement?.link),
    },
    googleSiteVerification: text(s.googleSiteVerification),
    cloudflareAnalyticsToken: text(s.cloudflareAnalyticsToken),
    googleTagManagerId: text(s.googleTagManagerId),
    posthogProjectKey: text(s.posthogProjectKey),
    posthogApiHost: text(s.posthogApiHost),
  };
}

const BASES: Basis[] = ['per_trip', 'per_day', 'per_km', 'percent'];

export function getFares(): Fares {
  const f = readYaml('src/data/fares.yaml');
  const vehicles: VehicleInfo[] = list(f.vehicles).map((v, i) => ({
    id: text(v.id) || `vehicle-${i + 1}`,
    name: v.name ?? {},
    note: v.note ?? {},
    seats: toNumber(v.seats, `fares: vehicle ${i + 1} seats`) ?? 4,
    ratePerKm: toNumber(v.ratePerKm, `fares: vehicle ${i + 1} rate per km`) ?? 0,
    active: v.active !== false,
  }));
  const charges: ChargeInfo[] = list(f.charges).map((c, i) => {
    const applies = list(c.appliesTo).map(String).filter((id) => id && id !== 'all');
    return {
      id: text(c.id) || `charge-${i + 1}`,
      name: c.name ?? {},
      amount: toNumber(c.amount, `fares: charge ${i + 1} amount`) ?? 0,
      basis: BASES.includes(c.basis) ? c.basis : 'per_trip',
      appliesTo: applies.length ? applies : 'all',
      show: c.show === 'actuals' ? 'actuals' : 'included',
      active: c.active !== false,
    };
  });
  return { minKmPerDay: toNumber(f.minKmPerDay, 'fares: minimum km per day') ?? 0, vehicles, charges };
}

function toRoute(slug: string, file: any, locale: Locale): RouteView {
  const where = `routes/${slug}.yaml`;
  const base = file[DEFAULT_LOCALE] ?? {};
  const r = locale === DEFAULT_LOCALE ? base : mergeLocale(base, file[locale]);
  const fixedPrices: Record<string, number> = {};
  for (const fp of list(base.fixedPrices)) {
    const price = toNumber(fp?.price, `${where} fixed price`);
    if (fp?.vehicle && price) fixedPrices[String(fp.vehicle)] = price;
  }
  return {
    slug,
    kind: ['package', 'intercity'].includes(base.kind) ? base.kind : 'temple',
    order: toNumber(base.order, `${where} order`) ?? 999,
    km: toNumber(base.km, `${where} km`),
    days: toNumber(base.days, `${where} days`) ?? 1,
    confirm: base.confirm === true,
    fixedPrices,
    chant: text(base.chant),
    name: text(r.name) || slug,
    temple: text(r.temple),
    title: text(r.title),
    description: text(r.description),
    intro: text(r.intro),
    driveTime: text(r.driveTime),
    tripLength: text(r.tripLength),
    roads: list(r.roads).map((x) => ({ name: text(x?.name), note: text(x?.note), stops: list(x?.stops).map(text).filter(Boolean) })),
    tips: list(r.tips).map((x) => ({ title: text(x?.title), text: text(x?.text) })).filter((x) => x.title || x.text),
    addons: list(r.addons).map((x) => ({ name: text(x?.name), note: text(x?.note) })).filter((x) => x.name),
    faqs: list(r.faqs).map((x) => ({ q: text(x?.q), a: text(x?.a) })).filter((x) => x.q && x.a),
    stops: list(r.stops).map(text).filter(Boolean),
  };
}

export function getRouteSlugs(): string[] {
  return fs.readdirSync(ROUTES_DIR).filter((f) => f.endsWith('.yaml')).map((f) => f.replace(/\.yaml$/, ''));
}

export function getRoutes(locale: Locale): RouteView[] {
  return getRouteSlugs()
    .map((slug) => toRoute(slug, readYaml(path.join(ROUTES_DIR, slug + '.yaml')), locale))
    .sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));
}

export function getRoute(slug: string, locale: Locale): RouteView | undefined {
  if (!getRouteSlugs().includes(slug)) return undefined;
  return toRoute(slug, readYaml(path.join(ROUTES_DIR, slug + '.yaml')), locale);
}

export function getFaqs(locale: Locale): { q: string; a: string }[] {
  return list(readYaml('src/data/faqs.yaml').items)
    .map((item) => {
      const v = mergeLocale(item?.[DEFAULT_LOCALE] ?? {}, locale === DEFAULT_LOCALE ? undefined : item?.[locale]);
      return { q: text(v.q), a: text(v.a) };
    })
    .filter((x) => x.q && x.a);
}

export function getReviews(): Review[] {
  return list(readYaml('src/data/reviews.yaml').items)
    .map((x) => ({ name: text(x?.name), trip: text(x?.trip), text: text(x?.text), date: text(x?.date) }))
    .filter((x) => x.name && x.text);
}

export { LOCALES };
