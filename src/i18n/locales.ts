export const LOCALES = ['en', 'id', 'es', 'de'] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'en';

export const LOCALE_META: Record<
  Locale,
  { name: string; nativeName: string; hreflang: string; flag: string; dir: 'ltr' | 'rtl' }
> = {
  en: { name: 'English', nativeName: 'English (US)', hreflang: 'en', flag: '🇺🇸', dir: 'ltr' },
  id: { name: 'Indonesian', nativeName: 'Bahasa Indonesia', hreflang: 'id', flag: '🇮🇩', dir: 'ltr' },
  es: { name: 'Spanish', nativeName: 'Español', hreflang: 'es', flag: '🇪🇸', dir: 'ltr' },
  de: { name: 'German', nativeName: 'Deutsch', hreflang: 'de', flag: '🇩🇪', dir: 'ltr' },
};

export function getLocalizedPath(locale: Locale, path: string = '/'): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  if (locale === DEFAULT_LOCALE) {
    return clean;
  }
  return clean === '/' ? `/${locale}/` : `/${locale}${clean}`;
}

export function getAlternateLinks(path: string, site: string = 'https://xdownloaderonline.com') {
  const base = site.replace(/\/$/, '');
  const clean = path.startsWith('/') ? path : `/${path}`;
  return LOCALES.map((loc) => ({
    locale: loc,
    hreflang: LOCALE_META[loc].hreflang,
    href: `${base}${getLocalizedPath(loc, clean)}`,
  }));
}
