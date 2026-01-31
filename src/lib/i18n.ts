import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Norwegian namespace imports
// Norwegian common split files
import noCommonCore from '@/locales/no/common-core.json';
import noCommonUi from '@/locales/no/common-ui.json';
import noCommonPricing from '@/locales/no/common-pricing.json';
import noCommonProfile from '@/locales/no/common-profile.json';
import noCommonRecording from '@/locales/no/common-recording.json';
import noCommonFaq from '@/locales/no/common-faq.json';
// Norwegian admin split files
import noAdminOrgadmin from '@/locales/no/admin-orgadmin.json';
import noAdminOrgdetail from '@/locales/no/admin-orgdetail.json';
import noAdminShared from '@/locales/no/admin-shared.json';
// Norwegian namespace imports
import noAuth from '@/locales/no/auth.json';
import noOnboarding from '@/locales/no/onboarding.json';
import noDashboard from '@/locales/no/dashboard.json';
import noSettings from '@/locales/no/settings.json';
import noLanding from '@/locales/no/landing.json';
import noSupport from '@/locales/no/support.json';
import noTutorial from '@/locales/no/tutorial.json';
import noSecurity from '@/locales/no/security.json';
import noAbout from '@/locales/no/about.json';
import noDemoStudent from '@/locales/no/demo-student.json';
import noSuperadminCore from '@/locales/no/superadmin-core.json';
import noSuperadminHome from '@/locales/no/superadmin-home.json';
import noSuperadminReports from '@/locales/no/superadmin-reports.json';
import noSuperadminInvoices from '@/locales/no/superadmin-invoices.json';
import noSuperadminSupport from '@/locales/no/superadmin-support.json';
import noSuperadminOrganizations from '@/locales/no/superadmin-organizations.json';
import noSuperadminPricing from '@/locales/no/superadmin-pricing.json';
import noSuperadminStaff from '@/locales/no/superadmin-staff.json';
import noEmails from '@/locales/no/emails.json';
import noStudent from '@/locales/no/student.json';
import noStudentCalendar from '@/locales/no/student-calendar.json';
import noPrivacy from '@/locales/no/privacy.json';
import noTerms from '@/locales/no/terms.json';

// Swedish namespace imports
// Swedish common split files
import svCommonCore from '@/locales/sv/common-core.json';
import svCommonUi from '@/locales/sv/common-ui.json';
import svCommonPricing from '@/locales/sv/common-pricing.json';
import svCommonProfile from '@/locales/sv/common-profile.json';
import svCommonRecording from '@/locales/sv/common-recording.json';
import svCommonFaq from '@/locales/sv/common-faq.json';
// Swedish admin split files
import svAdminOrgadmin from '@/locales/sv/admin-orgadmin.json';
import svAdminOrgdetail from '@/locales/sv/admin-orgdetail.json';
import svAdminShared from '@/locales/sv/admin-shared.json';
// Swedish namespace imports
import svLanding from '@/locales/sv/landing.json';
import svAuth from '@/locales/sv/auth.json';
import svDashboard from '@/locales/sv/dashboard.json';
import svSettings from '@/locales/sv/settings.json';
import svSupport from '@/locales/sv/support.json';
import svOnboarding from '@/locales/sv/onboarding.json';
import svTutorial from '@/locales/sv/tutorial.json';
import svSecurity from '@/locales/sv/security.json';
import svAbout from '@/locales/sv/about.json';
import svDemoStudent from '@/locales/sv/demo-student.json';
import svSuperadminCore from '@/locales/sv/superadmin-core.json';
import svSuperadminHome from '@/locales/sv/superadmin-home.json';
import svSuperadminReports from '@/locales/sv/superadmin-reports.json';
import svSuperadminInvoices from '@/locales/sv/superadmin-invoices.json';
import svSuperadminSupport from '@/locales/sv/superadmin-support.json';
import svSuperadminOrganizations from '@/locales/sv/superadmin-organizations.json';
import svSuperadminPricing from '@/locales/sv/superadmin-pricing.json';
import svSuperadminStaff from '@/locales/sv/superadmin-staff.json';
import svEmails from '@/locales/sv/emails.json';
import svStudent from '@/locales/sv/student.json';
import svStudentCalendar from '@/locales/sv/student-calendar.json';
import svPrivacy from '@/locales/sv/privacy.json';
import svTerms from '@/locales/sv/terms.json';

// English namespace imports
// English common split files
import enCommonCore from '@/locales/en/common-core.json';
import enCommonUi from '@/locales/en/common-ui.json';
import enCommonPricing from '@/locales/en/common-pricing.json';
import enCommonProfile from '@/locales/en/common-profile.json';
import enCommonRecording from '@/locales/en/common-recording.json';
import enCommonFaq from '@/locales/en/common-faq.json';
// English admin split files
import enAdminOrgadmin from '@/locales/en/admin-orgadmin.json';
import enAdminOrgdetail from '@/locales/en/admin-orgdetail.json';
import enAdminShared from '@/locales/en/admin-shared.json';
// English namespace imports
import enLanding from '@/locales/en/landing.json';
import enAuth from '@/locales/en/auth.json';
import enDashboard from '@/locales/en/dashboard.json';
import enSettings from '@/locales/en/settings.json';
import enSupport from '@/locales/en/support.json';
import enOnboarding from '@/locales/en/onboarding.json';
import enTutorial from '@/locales/en/tutorial.json';
import enSecurity from '@/locales/en/security.json';
import enAbout from '@/locales/en/about.json';
import enDemoStudent from '@/locales/en/demo-student.json';
import enSuperadminCore from '@/locales/en/superadmin-core.json';
import enSuperadminHome from '@/locales/en/superadmin-home.json';
import enSuperadminReports from '@/locales/en/superadmin-reports.json';
import enSuperadminInvoices from '@/locales/en/superadmin-invoices.json';
import enSuperadminSupport from '@/locales/en/superadmin-support.json';
import enSuperadminOrganizations from '@/locales/en/superadmin-organizations.json';
import enSuperadminPricing from '@/locales/en/superadmin-pricing.json';
import enSuperadminStaff from '@/locales/en/superadmin-staff.json';
import enEmails from '@/locales/en/emails.json';
import enStudent from '@/locales/en/student.json';
import enStudentCalendar from '@/locales/en/student-calendar.json';
import enPrivacy from '@/locales/en/privacy.json';
import enTerms from '@/locales/en/terms.json';

// Only Norwegian, Swedish and English are supported

// Merge all Norwegian namespaces into a single translation object
const noTranslations: Record<string, any> = {
  ...noAuth,
  ...noOnboarding,
  ...noDashboard,
  ...noSettings,
  ...noLanding,
  ...noAdminOrgadmin,
  ...noAdminOrgdetail,
  ...noAdminShared,
  ...noSupport,
  ...noTutorial,
  ...noSecurity,
  ...noAbout,
  ...noDemoStudent,
  ...noSuperadminCore,
  ...noSuperadminHome,
  ...noSuperadminReports,
  ...noSuperadminInvoices,
  ...noSuperadminSupport,
  ...noSuperadminOrganizations,
  ...noSuperadminPricing,
  ...noSuperadminStaff,
  ...noEmails,
  ...noStudent,
  ...noStudentCalendar,
  ...noPrivacy,
  ...noTerms,
  ...noCommonFaq,
  ...noCommonCore,
  ...noCommonUi,
  ...noCommonPricing,
  ...noCommonProfile,
  ...noCommonRecording,
};

// Fix key-collision: merge `common` from both common-core.json and superadmin-core.json
noTranslations.common = {
  ...(noCommonCore as any)?.common,
  ...(noSuperadminCore as any)?.common,
};

// Fix key-collision: `common-core.json` defines `languages` as a language-name map,
// which would otherwise override the SuperAdmin `languages.*` UI strings.
noTranslations.languages = {
  ...(noCommonCore as any)?.languages,
  ...(noSuperadminCore as any)?.languages,
  ...(noSuperadminStaff as any)?.languages,
};

// Merge Swedish namespaces into a single translation object
const svTranslations: Record<string, any> = {
  ...svLanding,
  ...svAuth,
  ...svDashboard,
  ...svSettings,
  ...svAdminOrgadmin,
  ...svAdminOrgdetail,
  ...svAdminShared,
  ...svSupport,
  ...svOnboarding,
  ...svTutorial,
  ...svSecurity,
  ...svAbout,
  ...svDemoStudent,
  ...svSuperadminCore,
  ...svSuperadminHome,
  ...svSuperadminReports,
  ...svSuperadminInvoices,
  ...svSuperadminSupport,
  ...svSuperadminOrganizations,
  ...svSuperadminPricing,
  ...svSuperadminStaff,
  ...svEmails,
  ...svStudent,
  ...svStudentCalendar,
  ...svPrivacy,
  ...svTerms,
  ...svCommonFaq,
  ...svCommonCore,
  ...svCommonUi,
  ...svCommonPricing,
  ...svCommonProfile,
  ...svCommonRecording,
};

// Fix key-collision: merge `common` from both common-core.json and superadmin-core.json
svTranslations.common = {
  ...(svCommonCore as any)?.common,
  ...(svSuperadminCore as any)?.common,
};

// Fix key-collision: merge `languages` map (common-core) with SuperAdmin `languages.*` UI strings.
svTranslations.languages = {
  ...(svCommonCore as any)?.languages,
  ...(svSuperadminCore as any)?.languages,
  ...(svSuperadminStaff as any)?.languages,
};

// Merge English namespaces into a single translation object
const enTranslations: Record<string, any> = {
  ...enLanding,
  ...enAuth,
  ...enDashboard,
  ...enSettings,
  ...enAdminOrgadmin,
  ...enAdminOrgdetail,
  ...enAdminShared,
  ...enSupport,
  ...enOnboarding,
  ...enTutorial,
  ...enSecurity,
  ...enAbout,
  ...enDemoStudent,
  ...enSuperadminCore,
  ...enSuperadminHome,
  ...enSuperadminReports,
  ...enSuperadminInvoices,
  ...enSuperadminSupport,
  ...enSuperadminOrganizations,
  ...enSuperadminPricing,
  ...enSuperadminStaff,
  ...enEmails,
  ...enStudent,
  ...enStudentCalendar,
  ...enPrivacy,
  ...enTerms,
  ...enCommonFaq,
  ...enCommonCore,
  ...enCommonUi,
  ...enCommonPricing,
  ...enCommonProfile,
  ...enCommonRecording,
};

// Fix key-collision: merge `common` from both common-core.json and superadmin-core.json
enTranslations.common = {
  ...(enCommonCore as any)?.common,
  ...(enSuperadminCore as any)?.common,
};

// Fix key-collision: merge `languages` map (common-core) with SuperAdmin `languages.*` UI strings.
enTranslations.languages = {
  ...(enCommonCore as any)?.languages,
  ...(enSuperadminCore as any)?.languages,
  ...(enSuperadminStaff as any)?.languages,
};

export const SUPPORTED_LANGUAGES = [
  { code: 'no', name: 'Norsk', flag: '🇳🇴', nativeName: 'Norsk' },
  { code: 'en', name: 'English', flag: '🇬🇧', nativeName: 'English' },
  { code: 'sv', name: 'Swedish', flag: '🇸🇪', nativeName: 'Svenska' },
] as const;

export type LanguageCode = typeof SUPPORTED_LANGUAGES[number]['code'];

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      no: { translation: noTranslations },
      en: { translation: enTranslations },
      sv: { translation: svTranslations },
    },
    fallbackLng: 'en',
    supportedLngs: SUPPORTED_LANGUAGES.map(l => l.code),

    // Ensure we always resolve to our base language codes (no/en/sv)
    // even if the browser reports regional variants like en-GB/en-US.
    load: 'languageOnly',
    nonExplicitSupportedLngs: true,
    cleanCode: true,

    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
      lookupLocalStorage: 'preferred_language',
    },
  });

export default i18n;
