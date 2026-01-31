import { useTranslation } from "react-i18next";

/**
 * Custom hook for superadmin translations.
 * The superadmin.json files have a flat structure (keys like "home.title", "pricingPlans.subtitle"),
 * so we use the default namespace 'translation' and access keys directly.
 * 
 * Usage: const { t, i18n } = useSuperadminT();
 *        t("home.title") -> looks up "home.title" in the merged translations
 */
export const useSuperadminT = () => {
  const { t, i18n } = useTranslation();
  return { t, i18n };
};
