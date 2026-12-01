// Fare estimator behaviour. The page already shows a correct fare without
// this script; it only makes the choices live.
import { computeFare } from '../lib/fare';
import { describeFare } from '../lib/fareText';
import { bookingLines, buildWhatsAppUrl } from '../lib/whatsapp';
import type { EstimatorConfig } from '../lib/view';

function init(form: HTMLFormElement) {
  const cfg: EstimatorConfig = JSON.parse(form.dataset.config || '{}');
  const fixedSlug = form.dataset.fixedSlug || '';
  const q = <T extends HTMLElement>(sel: string) => form.querySelector<T>(sel);
  const out = {
    name: q('[data-est-name]'), alt: q('[data-est-alt]'), chant: q('[data-est-chant]'),
    label: q('[data-est-label]'), total: q('[data-est-total]'), lines: q('[data-est-lines]'),
    wa: q<HTMLAnchorElement>('[data-est-wa]'), days: q('[data-est-days]'), other: q('[data-est-other]'),
  };
  let days = 0; // 0 = follow the route's usual length

  const checked = (name: string) => form.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`)?.value ?? '';
  const field = (name: string) => form.querySelector<HTMLInputElement>(`input[name="${name}"]`)?.value.trim() ?? '';

  function render() {
    const slug = fixedSlug || checked('dest') || cfg.routes[0]?.slug;
    const isOther = slug === 'other';
    const route = cfg.routes.find((r) => r.slug === slug);
    const vehicle = cfg.vehicles.find((v) => v.id === checked('car')) ?? cfg.vehicles[0];
    if (!vehicle) return;
    if (out.other) out.other.hidden = !isOther;

    const name = isOther ? field('place') : route?.name ?? '';
    const typedKm = Number(field('otherkm'));
    const km = isOther ? (Number.isFinite(typedKm) && typedKm > 0 ? Math.round(typedKm) : null) : route?.km ?? null;
    const tripDays = Math.max(1, days || route?.days || 1);
    const fixedPrice = !isOther && route ? route.fixed[vehicle.id] ?? null : null;

    const result = computeFare({ km, days: tripDays, vehicle, charges: cfg.charges, minKmPerDay: cfg.minKmPerDay, fixedPrice });
    const text = result
      ? describeFare(result, { km, ratePerKm: vehicle.ratePerKm, minKmPerDay: cfg.minKmPerDay, chargeNames: cfg.chargeNames, isFixed: fixedPrice !== null, strings: cfg.strings.fare })
      : null;

    if (out.name) out.name.textContent = name || '…';
    if (out.alt) out.alt.textContent = isOther ? '' : route?.alt ?? '';
    if (out.chant) {
      out.chant.hidden = isOther || !route?.chant;
      out.chant.textContent = route?.chant ? `॥ ${route.chant} ॥` : '';
    }
    if (out.days) out.days.textContent = String(tripDays);
    if (out.label) out.label.textContent = text ? cfg.strings.total : '';
    if (out.total) {
      out.total.textContent = text ? text.total : cfg.strings.askTitle;
      out.total.classList.toggle('est__total--ask', !text);
    }
    if (out.lines) {
      const rows: [string, boolean][] = text
        ? [[text.kmLine, false], ...text.chargeLines.map((l): [string, boolean] => [l, false]), [text.note, true], [text.actualsLine, true]]
        : [[cfg.strings.askNote, false]];
      out.lines.replaceChildren(
        ...rows.filter(([line]) => line).map(([line, soft]) => {
          const div = document.createElement('div');
          div.textContent = line;
          if (soft) div.className = 'on-soft';
          return div;
        }),
      );
    }
    if (out.wa) {
      out.wa.href = buildWhatsAppUrl(
        cfg.phone,
        bookingLines(cfg.strings.message, {
          name, isYatra: route?.isYatra, km, car: vehicle.name,
          days: cfg.showDays ? tripDays : null, date: field('date'), total: text?.total ?? null,
        }),
      );
    }
  }

  form.addEventListener('input', render);
  form.addEventListener('change', (e) => {
    if ((e.target as HTMLInputElement).name === 'dest') days = 0;
    render();
  });
  q('[data-est-minus]')?.addEventListener('click', () => { days = Math.max(1, (days || Number(out.days?.textContent) || 1) - 1); render(); });
  q('[data-est-plus]')?.addEventListener('click', () => { days = Math.min(30, (days || Number(out.days?.textContent) || 1) + 1); render(); });
  form.addEventListener('submit', (e) => e.preventDefault());
  render();
}

document.querySelectorAll<HTMLFormElement>('[data-estimator]').forEach(init);
