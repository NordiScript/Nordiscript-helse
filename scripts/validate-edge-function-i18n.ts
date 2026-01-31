/**
 * Edge Function i18n Validation Script
 * 
 * Validates that all edge functions have consistent i18n implementation:
 * - Same supported languages (NO/EN/SV)
 * - SupportedLanguage type definition
 * - Messages interface
 * - getMessages() function
 * - Language detection via Accept-Language header
 */

import * as fs from 'fs';
import * as path from 'path';

const EDGE_FUNCTIONS_DIR = 'supabase/functions';
const REQUIRED_LANGUAGES = ['no', 'en', 'sv'] as const;

interface ValidationResult {
  functionName: string;
  hasI18n: boolean;
  hasSupportedLanguageType: boolean;
  hasMessagesInterface: boolean;
  hasGetMessagesFunction: boolean;
  hasAcceptLanguageHeader: boolean;
  supportedLanguages: string[];
  missingLanguages: string[];
  errors: string[];
  warnings: string[];
}

interface SummaryResult {
  totalFunctions: number;
  functionsWithI18n: number;
  functionsWithoutI18n: number;
  fullyCompliant: number;
  hasIssues: number;
  results: ValidationResult[];
}

// Edge functions that should have i18n (user-facing)
const I18N_REQUIRED_FUNCTIONS = [
  'send-email',
  'send-invitation',
  'send-ticket-reply',
  'send-language-package-confirmation',
  'contact-form',
  'support-chat',
  'receive-email',
];

// Edge functions that don't need i18n (internal/scheduled)
const I18N_OPTIONAL_FUNCTIONS = [
  'process-audio',
  'scheduled-cleanup',
  'cleanup-email-logs',
  'check-failed-emails',
];

function getEdgeFunctions(): string[] {
  const functionsPath = path.join(process.cwd(), EDGE_FUNCTIONS_DIR);
  
  if (!fs.existsSync(functionsPath)) {
    console.error(`❌ Edge functions directory not found: ${functionsPath}`);
    process.exit(1);
  }
  
  return fs.readdirSync(functionsPath, { withFileTypes: true })
    .filter(dirent => dirent.isDirectory())
    .map(dirent => dirent.name);
}

function readFunctionCode(functionName: string): string | null {
  const indexPath = path.join(process.cwd(), EDGE_FUNCTIONS_DIR, functionName, 'index.ts');
  
  if (!fs.existsSync(indexPath)) {
    return null;
  }
  
  return fs.readFileSync(indexPath, 'utf-8');
}

function extractSupportedLanguages(code: string): string[] {
  const languages: string[] = [];
  
  // Look for language definitions in messages object or type
  const patterns = [
    /['"]?(no|en|sv|da)['"]?\s*:/g,  // Key patterns like 'no': or no:
    /case\s+['"]?(no|en|sv|da)['"]?:/g,  // Switch case patterns
  ];
  
  // Check for messages object with language keys
  const messagesMatch = code.match(/const\s+messages\s*[:=][^}]+\{[\s\S]*?\n\s*\}/);
  if (messagesMatch) {
    for (const pattern of patterns) {
      const matches = messagesMatch[0].matchAll(pattern);
      for (const match of matches) {
        if (!languages.includes(match[1])) {
          languages.push(match[1]);
        }
      }
    }
  }
  
  // Also check for SupportedLanguage type definition
  const typeMatch = code.match(/type\s+SupportedLanguage\s*=\s*['"]([^'"]+)['"]\s*\|\s*['"]([^'"]+)['"]\s*\|\s*['"]([^'"]+)['"]/);
  if (typeMatch) {
    for (let i = 1; i <= 3; i++) {
      if (typeMatch[i] && !languages.includes(typeMatch[i])) {
        languages.push(typeMatch[i]);
      }
    }
  }
  
  return languages.sort();
}

function validateFunction(functionName: string): ValidationResult {
  const result: ValidationResult = {
    functionName,
    hasI18n: false,
    hasSupportedLanguageType: false,
    hasMessagesInterface: false,
    hasGetMessagesFunction: false,
    hasAcceptLanguageHeader: false,
    supportedLanguages: [],
    missingLanguages: [],
    errors: [],
    warnings: [],
  };
  
  const code = readFunctionCode(functionName);
  
  if (!code) {
    result.errors.push('index.ts not found');
    return result;
  }
  
  // Check for SupportedLanguage type
  result.hasSupportedLanguageType = /type\s+SupportedLanguage\s*=/.test(code);
  
  // Check for Messages interface
  result.hasMessagesInterface = /interface\s+Messages\s*\{/.test(code);
  
  // Check for getMessages function
  result.hasGetMessagesFunction = /function\s+getMessages\s*\(/.test(code) || 
                                   /const\s+getMessages\s*=/.test(code);
  
  // Check for Accept-Language header usage
  result.hasAcceptLanguageHeader = /accept-language/i.test(code) || 
                                    /Accept-Language/i.test(code);
  
  // Determine if function has i18n
  result.hasI18n = result.hasSupportedLanguageType || 
                   result.hasMessagesInterface || 
                   result.hasGetMessagesFunction;
  
  // Extract supported languages
  result.supportedLanguages = extractSupportedLanguages(code);
  
  // Check for missing required languages
  if (result.hasI18n) {
    result.missingLanguages = REQUIRED_LANGUAGES.filter(
      lang => !result.supportedLanguages.includes(lang)
    );
    
    // Check for Danish (should be removed)
    if (result.supportedLanguages.includes('da')) {
      result.warnings.push('Danish (da) found but should be removed - only NO/EN/SV supported');
    }
  }
  
  // Generate errors for required functions without i18n
  if (I18N_REQUIRED_FUNCTIONS.includes(functionName)) {
    if (!result.hasI18n) {
      result.errors.push('i18n required but not implemented');
    } else {
      if (!result.hasSupportedLanguageType) {
        result.warnings.push('Missing SupportedLanguage type definition');
      }
      if (!result.hasMessagesInterface) {
        result.warnings.push('Missing Messages interface');
      }
      if (!result.hasGetMessagesFunction) {
        result.warnings.push('Missing getMessages() function');
      }
      if (result.missingLanguages.length > 0) {
        result.errors.push(`Missing languages: ${result.missingLanguages.join(', ')}`);
      }
    }
  }
  
  return result;
}

function printResult(result: ValidationResult): void {
  const isRequired = I18N_REQUIRED_FUNCTIONS.includes(result.functionName);
  const isOptional = I18N_OPTIONAL_FUNCTIONS.includes(result.functionName);
  
  const status = result.errors.length > 0 ? '❌' : 
                 result.warnings.length > 0 ? '⚠️' : '✅';
  
  console.log(`\n${status} ${result.functionName}`);
  console.log(`   i18n required: ${isRequired ? 'Yes' : 'No'}`);
  
  if (result.hasI18n) {
    console.log(`   Has SupportedLanguage type: ${result.hasSupportedLanguageType ? '✓' : '✗'}`);
    console.log(`   Has Messages interface: ${result.hasMessagesInterface ? '✓' : '✗'}`);
    console.log(`   Has getMessages(): ${result.hasGetMessagesFunction ? '✓' : '✗'}`);
    console.log(`   Uses Accept-Language: ${result.hasAcceptLanguageHeader ? '✓' : '✗'}`);
    console.log(`   Languages: ${result.supportedLanguages.join(', ') || 'none detected'}`);
  } else {
    console.log(`   i18n: Not implemented`);
  }
  
  if (result.errors.length > 0) {
    result.errors.forEach(err => console.log(`   ❌ ERROR: ${err}`));
  }
  
  if (result.warnings.length > 0) {
    result.warnings.forEach(warn => console.log(`   ⚠️ WARNING: ${warn}`));
  }
}

function printSummary(summary: SummaryResult): void {
  console.log('\n' + '='.repeat(60));
  console.log('SUMMARY');
  console.log('='.repeat(60));
  console.log(`Total edge functions: ${summary.totalFunctions}`);
  console.log(`Functions with i18n: ${summary.functionsWithI18n}`);
  console.log(`Functions without i18n: ${summary.functionsWithoutI18n}`);
  console.log(`Fully compliant: ${summary.fullyCompliant}`);
  console.log(`Has issues: ${summary.hasIssues}`);
  
  // Required languages check
  console.log(`\nRequired languages: ${REQUIRED_LANGUAGES.join(', ')}`);
  
  // Functions requiring i18n
  console.log(`\nFunctions requiring i18n (${I18N_REQUIRED_FUNCTIONS.length}):`);
  I18N_REQUIRED_FUNCTIONS.forEach(fn => {
    const result = summary.results.find(r => r.functionName === fn);
    const status = !result ? '?' : 
                   result.errors.length > 0 ? '❌' :
                   result.warnings.length > 0 ? '⚠️' : '✅';
    console.log(`   ${status} ${fn}`);
  });
  
  // Exit code based on errors
  const hasErrors = summary.results.some(r => 
    I18N_REQUIRED_FUNCTIONS.includes(r.functionName) && r.errors.length > 0
  );
  
  if (hasErrors) {
    console.log('\n❌ Validation FAILED - fix errors above');
    process.exit(1);
  } else {
    console.log('\n✅ Validation PASSED');
  }
}

function main(): void {
  console.log('Edge Function i18n Validation');
  console.log('='.repeat(60));
  
  const functions = getEdgeFunctions();
  console.log(`Found ${functions.length} edge functions\n`);
  
  const results: ValidationResult[] = [];
  
  for (const fn of functions) {
    const result = validateFunction(fn);
    results.push(result);
    printResult(result);
  }
  
  const summary: SummaryResult = {
    totalFunctions: results.length,
    functionsWithI18n: results.filter(r => r.hasI18n).length,
    functionsWithoutI18n: results.filter(r => !r.hasI18n).length,
    fullyCompliant: results.filter(r => r.hasI18n && r.errors.length === 0 && r.warnings.length === 0).length,
    hasIssues: results.filter(r => r.errors.length > 0 || r.warnings.length > 0).length,
    results,
  };
  
  printSummary(summary);
}

main();
