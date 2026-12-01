// Structured data for search engines (schema.org JSON-LD).
import type { Settings } from './data';

const CTX = 'https://schema.org';

export function businessId(siteUrl: string): string {
  return new URL('/#business', siteUrl).href;
}

export function localBusinessLd(settings: Settings, siteUrl: string) {
  const sameAs = [settings.instagram, settings.facebook, settings.youtube, settings.googleProfileUrl].filter(Boolean);
  return {
    '@context': CTX,
    '@type': 'LocalBusiness',
    '@id': businessId(siteUrl),
    name: settings.businessName,
    url: siteUrl,
    telephone: settings.phone,
    ...(settings.email ? { email: settings.email } : {}),
    image: new URL('/og.png', siteUrl).href,
    logo: new URL('/favicon.svg', siteUrl).href,
    address: {
      '@type': 'PostalAddress',
      ...(settings.address ? { streetAddress: settings.address } : {}),
      addressLocality: 'Pune',
      addressRegion: 'Maharashtra',
      addressCountry: 'IN',
    },
    areaServed: [
      { '@type': 'City', name: 'Pune' },
      { '@type': 'City', name: 'Pimpri-Chinchwad' },
      { '@type': 'State', name: 'Maharashtra' },
    ],
    ...(settings.hours ? { openingHours: settings.hours } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  };
}

export function serviceLd(opts: { siteUrl: string; pageUrl: string; name: string; description: string; offers: { name: string; price: number }[] }) {
  return {
    '@context': CTX,
    '@type': 'Service',
    serviceType: 'Taxi service',
    name: opts.name,
    description: opts.description,
    url: opts.pageUrl,
    provider: { '@id': businessId(opts.siteUrl) },
    areaServed: { '@type': 'State', name: 'Maharashtra' },
    ...(opts.offers.length
      ? { offers: opts.offers.map((o) => ({ '@type': 'Offer', name: o.name, price: o.price, priceCurrency: 'INR', url: opts.pageUrl })) }
      : {}),
  };
}

export function faqLd(faqs: { q: string; a: string }[]) {
  return {
    '@context': CTX,
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
}

export function breadcrumbLd(items: { name: string; url: string }[]) {
  return {
    '@context': CTX,
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: item.url })),
  };
}

export function articleLd(opts: { siteUrl: string; pageUrl: string; title: string; description: string; date: string; lang: string }) {
  return {
    '@context': CTX,
    '@type': 'Article',
    headline: opts.title,
    description: opts.description,
    inLanguage: opts.lang,
    ...(opts.date ? { datePublished: opts.date, dateModified: opts.date } : {}),
    mainEntityOfPage: opts.pageUrl,
    author: { '@id': businessId(opts.siteUrl) },
    publisher: { '@id': businessId(opts.siteUrl) },
  };
}
