// Guide posts are Markdown files in src/content/guides. A post with
// "draft: true" is never built, so unfinished work stays offline.
import { LOCALES, type Locale } from './i18n';

export interface Guide {
  slug: string;
  lang: Locale;
  title: string;
  description: string;
  date: string;
  season: string;
  Content: any;
}

const modules = import.meta.glob('../content/guides/*.md', { eager: true }) as Record<string, any>;

function isoDate(value: unknown): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return typeof value === 'string' ? value.slice(0, 10) : '';
}

export function getGuides(lang?: Locale): Guide[] {
  return Object.entries(modules)
    .map(([file, mod]) => {
      const fm = mod.frontmatter ?? {};
      return {
        slug: file.split('/').pop()!.replace(/\.md$/, ''),
        lang: (LOCALES.includes(fm.lang) ? fm.lang : 'en') as Locale,
        title: String(fm.title ?? '').trim(),
        description: String(fm.description ?? '').trim(),
        date: isoDate(fm.date),
        season: String(fm.season ?? '').trim(),
        draft: fm.draft === true,
        Content: mod.Content,
      };
    })
    .filter((g) => !g.draft && g.title)
    .filter((g) => !lang || g.lang === lang)
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug))
    .map(({ draft: _draft, ...g }) => g);
}
