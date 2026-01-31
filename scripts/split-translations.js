#!/usr/bin/env node

/**
 * Translation Splitter Script
 * 
 * Splits a large translation JSON file into smaller namespace-based files.
 * 
 * Usage: node scripts/split-translations.js <language-code>
 * Example: node scripts/split-translations.js no
 * 
 * Prerequisites:
 * 1. Place your master translation file in: src/locales/master/<lang>.json
 *    Example: src/locales/master/no.json
 * 
 * 2. The script will create namespace files in: src/locales/<lang>/
 *    Example: src/locales/no/common.json, src/locales/no/auth.json, etc.
 */

const fs = require('fs');
const path = require('path');

// Configuration
const LOCALES_DIR = path.join(__dirname, '..', 'src', 'locales');
const MASTER_DIR = path.join(LOCALES_DIR, 'master');

// Define the 11 namespaces and their key mappings
const NAMESPACE_MAPPINGS = {
  // Authentication related
  auth: [
    'auth',
    'resetPassword',
    'adminLogin',
    'languageSplash',
  ],
  
  // Onboarding flow
  onboarding: [
    'onboarding',
    'microphone',
    'welcomeDialog',
  ],
  
  // Dashboard and main app
  dashboard: [
    'dashboard',
    'sidebar',
    'header',
    'profile',
    'archive',
    'recording',
    'duration',
    'pagination',
    'clipboard',
  ],
  
  // Consultation (healthcare specific)
  consultation: [
    'consultation',
    'newConsultation',
    'summaryPanel',
    'finalSummary',
    'transcriptionDemo',
  ],
  
  // Meeting notes
  meeting: [
    'meeting',
    'meetingNote',
    'meetingNotes',
    'newMeeting',
    'shareDialog',
  ],
  
  // Settings pages
  settings: [
    'settings',
    'subscriptionSettings',
    'languagePage',
    'languagePackage',
    'languagePackageConfirmation',
  ],
  
  // Landing pages (all personas)
  landing: [
    'hero',
    'howItWorks',
    'useCases',
    'useCasesPage',
    'about',
    'security',
    'securitySection',
    'securityPage',
    'pricing',
    'contact',
    'navbar',
    'footer',
    'notFound',
    'getStarted',
    'bruksomraader',
    'personaSelector',
    'persona',
    'personaSummaries',
    'personaOccupations',
    'personas',
    // Persona-specific landing pages
    'studentLanding',
    'healthcareLanding',
    'fieldLanding',
    'businessLanding',
    // Demo pages
    'healthcareDemoPage',
    'studentDemoPage',
    'fieldDemoPage',
    'businessDemoPage',
  ],
  
  // Admin pages (orgAdmin + superAdmin)
  admin: [
    'orgAdmin',
    'orgDetail',
    'superAdmin',
    'organization',
    'memberCard',
    'emailLogs',
    'enterprisePricing',
    'pricing', // Note: Also used in landing, will be duplicated
    'customerSubscriptions',
    'documents',
    'invoices',
    'billingQueue',
  ],
  
  // Support system
  support: [
    'support',
    'supportChat',
    'aiDisclaimer',
    'status',
  ],
  
  // Tutorial system
  tutorial: [
    'tutorial',
  ],
  
  // Common/shared - everything else goes here
  common: [
    'common',
    'nav',
    'theme',
    'professions',
    'languages',
    'addon',
    'faq',
    'devToolbar',
  ],
};

// Helper function to load JSON file
function loadJson(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(content);
  } catch (error) {
    console.error(`Error reading ${filePath}:`, error.message);
    return null;
  }
}

// Helper function to save JSON file with pretty formatting
function saveJson(filePath, data) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

// Find which namespace a key belongs to
function findNamespace(key) {
  for (const [namespace, keys] of Object.entries(NAMESPACE_MAPPINGS)) {
    if (keys.includes(key)) {
      return namespace;
    }
  }
  // Default to common for unknown keys
  return 'common';
}

// Main function
function splitTranslations(langCode) {
  console.log(`\n🔄 Splitting translations for language: ${langCode}\n`);
  
  // Check if master file exists
  const masterFile = path.join(MASTER_DIR, `${langCode}.json`);
  if (!fs.existsSync(masterFile)) {
    console.error(`❌ Master file not found: ${masterFile}`);
    console.log(`\n📁 Please place your master translation file at:`);
    console.log(`   ${masterFile}\n`);
    process.exit(1);
  }
  
  // Load master file
  const masterData = loadJson(masterFile);
  if (!masterData) {
    console.error(`❌ Could not parse master file`);
    process.exit(1);
  }
  
  // Create output directory
  const outputDir = path.join(LOCALES_DIR, langCode);
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  
  // Initialize namespace buckets
  const namespaces = {
    common: {},
    auth: {},
    onboarding: {},
    dashboard: {},
    consultation: {},
    meeting: {},
    settings: {},
    landing: {},
    admin: {},
    support: {},
    tutorial: {},
  };
  
  // Track statistics
  const stats = {
    totalKeys: 0,
    perNamespace: {},
    unknownKeys: [],
  };
  
  // Sort keys into namespaces
  for (const [key, value] of Object.entries(masterData)) {
    stats.totalKeys++;
    const namespace = findNamespace(key);
    
    // Special case: some keys might belong to multiple namespaces
    // For now, we put them in the first match (or common if unknown)
    namespaces[namespace][key] = value;
    
    // Track stats
    if (!stats.perNamespace[namespace]) {
      stats.perNamespace[namespace] = 0;
    }
    stats.perNamespace[namespace]++;
    
    // Track if key was unknown (defaulted to common)
    const knownKeys = Object.values(NAMESPACE_MAPPINGS).flat();
    if (!knownKeys.includes(key)) {
      stats.unknownKeys.push(key);
    }
  }
  
  // Write namespace files
  console.log(`📂 Output directory: ${outputDir}\n`);
  console.log(`📊 Key distribution:\n`);
  
  for (const [namespace, data] of Object.entries(namespaces)) {
    const keyCount = Object.keys(data).length;
    if (keyCount > 0) {
      const outputFile = path.join(outputDir, `${namespace}.json`);
      saveJson(outputFile, data);
      const icon = keyCount > 0 ? '✅' : '⚪';
      console.log(`   ${icon} ${namespace}.json: ${keyCount} top-level keys`);
    }
  }
  
  // Summary
  console.log(`\n📈 Summary:`);
  console.log(`   Total top-level keys processed: ${stats.totalKeys}`);
  
  if (stats.unknownKeys.length > 0) {
    console.log(`\n⚠️  Unknown keys (placed in common.json):`);
    stats.unknownKeys.forEach(key => {
      console.log(`      - ${key}`);
    });
  }
  
  console.log(`\n✨ Done! Translation files created in: ${outputDir}\n`);
  
  // Print next steps
  console.log(`📋 Next steps:`);
  console.log(`   1. Review the generated files in ${outputDir}/`);
  console.log(`   2. Run this script for other languages: node scripts/split-translations.js en`);
  console.log(`   3. Update src/lib/i18n.ts to use namespaces\n`);
}

// CLI entry point
const args = process.argv.slice(2);

if (args.length === 0) {
  console.log(`
📖 Translation Splitter Script

Usage: node scripts/split-translations.js <language-code>

Examples:
  node scripts/split-translations.js no    # Split Norwegian translations
  node scripts/split-translations.js en    # Split English translations
  node scripts/split-translations.js sv    # Split Swedish translations

Prerequisites:
  Place your master translation file in:
    src/locales/master/<lang>.json

  For example:
    src/locales/master/no.json
    src/locales/master/en.json
    src/locales/master/sv.json

The script will create 11 namespace files:
  - common.json     (buttons, errors, general UI)
  - auth.json       (login, register, password reset)
  - onboarding.json (user onboarding flow)
  - dashboard.json  (main dashboard UI)
  - consultation.json (healthcare consultations)
  - meeting.json    (meeting notes)
  - settings.json   (user settings)
  - landing.json    (landing pages, personas)
  - admin.json      (admin panels)
  - support.json    (support tickets, chat)
  - tutorial.json   (user tutorials)
  `);
  process.exit(0);
}

const langCode = args[0];
splitTranslations(langCode);
