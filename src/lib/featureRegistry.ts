/**
 * Feature Registry
 * 
 * Maps addon package names to feature keys that can be checked in the application.
 * This allows UI components to conditionally show/hide features based on active addons.
 * 
 * Usage:
 * - Add new features here as they are created
 * - Use useFeatureAccess() hook to check if user has access
 */

// Feature keys - these are used in the application to check access
export type FeatureKey = 
  | 'language_package'    // Multi-language support for transcription
  | 'advanced_analytics'  // Advanced usage analytics
  | 'priority_support'    // Priority customer support
  | 'team_collaboration'  // Team collaboration features
  | 'api_access'          // API access for integrations
  | 'custom_branding'     // Custom branding options
  | 'bulk_export'         // Bulk export functionality
  | 'extended_storage';   // Extended storage capacity

// Mapping from addon package slugs (in database) to feature keys
// Using slugs for Stripe-ready, stable identifiers
export const ADDON_SLUG_TO_FEATURE_MAP: Record<string, FeatureKey[]> = {
  // Language package addon enables multi-language transcription
  'language_pack': ['language_package'],
  
  // Add more mappings as addons are created
  // 'analytics_pro': ['advanced_analytics'],
};

// Legacy mapping from addon package names (deprecated - use slugs instead)
export const ADDON_TO_FEATURE_MAP: Record<string, FeatureKey[]> = {
  'språkpakke': ['language_package'],
  'language package': ['language_package'],
};

// Reverse mapping - which addon slugs provide a specific feature
export const FEATURE_TO_ADDON_SLUG_MAP: Record<FeatureKey, string[]> = {
  language_package: ['language_pack'],
  advanced_analytics: [],
  priority_support: [],
  team_collaboration: [],
  api_access: [],
  custom_branding: [],
  bulk_export: [],
  extended_storage: [],
};

// Legacy reverse mapping (deprecated - use slugs)
export const FEATURE_TO_ADDON_MAP: Record<FeatureKey, string[]> = {
  language_package: ['språkpakke', 'language package'],
  advanced_analytics: [],
  priority_support: [],
  team_collaboration: [],
  api_access: [],
  custom_branding: [],
  bulk_export: [],
  extended_storage: [],
};

// Features included in base subscription (no addon required)
export const BASE_FEATURES: FeatureKey[] = [];

// Feature metadata for UI display
export const FEATURE_METADATA: Record<FeatureKey, {
  nameNo: string;
  nameEn: string;
  descriptionNo: string;
  descriptionEn: string;
}> = {
  language_package: {
    nameNo: 'Språkpakke',
    nameEn: 'Language Package',
    descriptionNo: 'Transkripsjon på flere språk',
    descriptionEn: 'Transcription in multiple languages',
  },
  advanced_analytics: {
    nameNo: 'Avansert analyse',
    nameEn: 'Advanced Analytics',
    descriptionNo: 'Detaljert bruksstatistikk',
    descriptionEn: 'Detailed usage statistics',
  },
  priority_support: {
    nameNo: 'Prioritert støtte',
    nameEn: 'Priority Support',
    descriptionNo: 'Raskere responstid på henvendelser',
    descriptionEn: 'Faster response time on inquiries',
  },
  team_collaboration: {
    nameNo: 'Team-samarbeid',
    nameEn: 'Team Collaboration',
    descriptionNo: 'Del og samarbeid med teamet ditt',
    descriptionEn: 'Share and collaborate with your team',
  },
  api_access: {
    nameNo: 'API-tilgang',
    nameEn: 'API Access',
    descriptionNo: 'Integrer med andre systemer',
    descriptionEn: 'Integrate with other systems',
  },
  custom_branding: {
    nameNo: 'Egen merkevare',
    nameEn: 'Custom Branding',
    descriptionNo: 'Tilpass utseendet med din logo',
    descriptionEn: 'Customize appearance with your logo',
  },
  bulk_export: {
    nameNo: 'Masseeksport',
    nameEn: 'Bulk Export',
    descriptionNo: 'Eksporter flere dokumenter samtidig',
    descriptionEn: 'Export multiple documents at once',
  },
  extended_storage: {
    nameNo: 'Utvidet lagring',
    nameEn: 'Extended Storage',
    descriptionNo: 'Mer plass til opptak og dokumenter',
    descriptionEn: 'More space for recordings and documents',
  },
};
