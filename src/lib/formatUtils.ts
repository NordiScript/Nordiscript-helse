import { nb, enGB, sv, Locale } from "date-fns/locale";

/**
 * Get the Intl locale string for a given language code
 */
export function getIntlLocale(language: string): string {
  const localeMap: Record<string, string> = {
    no: "nb-NO",
    en: "en-GB",
    sv: "sv-SE",
  };
  return localeMap[language] || "nb-NO";
}

/**
 * Get the date-fns locale object for a given language code
 */
export function getDateLocale(language: string): Locale {
  const localeMap: Record<string, Locale> = {
    no: nb,
    en: enGB,
    sv: sv,
  };
  return localeMap[language] || nb;
}

/**
 * Format a currency value with the correct locale
 * Returns formatted number with currency suffix
 */
export function formatCurrency(
  value: number,
  language: string,
  options?: {
    showSuffix?: boolean;
    suffix?: string;
  }
): string {
  const locale = getIntlLocale(language);
  const formattedNumber = value.toLocaleString(locale);

  if (options?.showSuffix === false) {
    return formattedNumber;
  }

  // Get currency suffix based on language
  const suffix = options?.suffix ?? getCurrencySuffix(language);
  return `${formattedNumber} ${suffix}`;
}

/**
 * Get the currency suffix for a given language
 */
export function getCurrencySuffix(language: string): string {
  const suffixMap: Record<string, string> = {
    no: "kr",
    en: "NOK",
    sv: "kr",
  };
  return suffixMap[language] || "kr";
}

/**
 * Format a currency value for charts/tooltips (number with suffix)
 */
export function formatCurrencyForChart(value: number, language: string): string {
  return formatCurrency(value, language);
}

/**
 * Format a date using the correct locale for toLocaleDateString
 */
export function formatDateLocalized(
  date: Date,
  language: string,
  options?: Intl.DateTimeFormatOptions
): string {
  const locale = getIntlLocale(language);
  const defaultOptions: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "long",
    day: "numeric",
  };
  return date.toLocaleDateString(locale, options || defaultOptions);
}

/**
 * Format a date with time using the correct locale
 */
export function formatDateTimeLocalized(
  date: Date,
  language: string
): string {
  const locale = getIntlLocale(language);
  return date.toLocaleDateString(locale, {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
