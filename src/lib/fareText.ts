// Turns a fare result into the lines shown to a visitor. No imports beyond the
// fare maths, so it runs at build time and in the browser alike.
import { formatInr, type FareResult } from './fare';

export interface FareStrings {
  kmLine: string; // "{km} km × {rate} = {amount}"
  actuals: string; // "Paid at actuals: {list}"
  minKm: string; // "A minimum of {km} km is billed per day."
  fixed: string; // "Fixed price for this route"
}

export interface FareText {
  total: string;
  kmLine: string;
  chargeLines: string[];
  actualsLine: string;
  note: string;
}

const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key) => (key in vars ? String(vars[key]) : whole));

export function describeFare(
  result: FareResult,
  opts: { km: number | null; ratePerKm: number; minKmPerDay: number; chargeNames: Record<string, string>; isFixed: boolean; strings: FareStrings },
): FareText {
  const { strings: s, chargeNames } = opts;
  const actualsNames = result.actuals.map((id) => chargeNames[id] ?? id);
  const actualsLine = actualsNames.length ? fill(s.actuals, { list: actualsNames.join(', ') }) : '';
  if (opts.isFixed) {
    return { total: formatInr(result.total), kmLine: s.fixed, chargeLines: [], actualsLine, note: '' };
  }
  return {
    total: formatInr(result.total),
    kmLine: fill(s.kmLine, { km: result.billableKm, rate: formatInr(opts.ratePerKm), amount: formatInr(result.base) }),
    chargeLines: result.lines.filter((l) => l.amount > 0).map((l) => `+ ${formatInr(l.amount)} ${chargeNames[l.id] ?? l.id}`),
    actualsLine,
    note: opts.km !== null && result.billableKm > opts.km ? fill(s.minKm, { km: opts.minKmPerDay }) : '',
  };
}
