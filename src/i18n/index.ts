import type { Locale } from './locales';
import type { SiteTranslations } from './types';
import { en } from './translations/en';
import { id } from './translations/id';
import { es } from './translations/es';
import { de } from './translations/de';

const DICTIONARIES: Record<Locale, SiteTranslations> = {
  en,
  id,
  es,
  de,
};

export function getTranslations(locale: Locale): SiteTranslations {
  return DICTIONARIES[locale] ?? DICTIONARIES.en;
}
