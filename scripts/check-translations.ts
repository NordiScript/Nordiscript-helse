/**
 * Translation Sync Checker
 * 
 * Compares all language files against no.json (source of truth)
 * and reports missing or extra keys.
 * 
 * Usage: npx ts-node scripts/check-translations.ts
 * Or run via: npm run check-translations
 */

import * as fs from 'fs';
import * as path from 'path';

const LOCALES_DIR = path.join(__dirname, '../src/locales');
const SOURCE_LANG = 'no';

interface TranslationReport {
  language: string;
  missingKeys: string[];
  extraKeys: string[];
  totalSourceKeys: number;
  totalTargetKeys: number;
  completionPercent: number;
}

function getAllKeys(obj: Record<string, unknown>, prefix = ''): string[] {
  const keys: string[] = [];
  
  for (const key of Object.keys(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    const value = obj[key];
    
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      keys.push(...getAllKeys(value as Record<string, unknown>, fullKey));
    } else {
      keys.push(fullKey);
    }
  }
  
  return keys;
}

function loadJson(filePath: string): Record<string, unknown> {
  const content = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(content);
}

function getLanguageFiles(): string[] {
  return fs.readdirSync(LOCALES_DIR)
    .filter(file => file.endsWith('.json'))
    .map(file => file.replace('.json', ''));
}

function checkTranslations(): TranslationReport[] {
  const sourceFile = path.join(LOCALES_DIR, `${SOURCE_LANG}.json`);
  const sourceData = loadJson(sourceFile);
  const sourceKeys = new Set(getAllKeys(sourceData));
  
  const languages = getLanguageFiles().filter(lang => lang !== SOURCE_LANG);
  const reports: TranslationReport[] = [];
  
  for (const lang of languages) {
    const targetFile = path.join(LOCALES_DIR, `${lang}.json`);
    const targetData = loadJson(targetFile);
    const targetKeys = new Set(getAllKeys(targetData));
    
    const missingKeys = [...sourceKeys].filter(key => !targetKeys.has(key));
    const extraKeys = [...targetKeys].filter(key => !sourceKeys.has(key));
    
    const completionPercent = Math.round(
      ((sourceKeys.size - missingKeys.length) / sourceKeys.size) * 100
    );
    
    reports.push({
      language: lang,
      missingKeys,
      extraKeys,
      totalSourceKeys: sourceKeys.size,
      totalTargetKeys: targetKeys.size,
      completionPercent,
    });
  }
  
  return reports;
}

function printReport(reports: TranslationReport[]): void {
  console.log('\n📊 TRANSLATION SYNC REPORT');
  console.log('═'.repeat(60));
  console.log(`Source: ${SOURCE_LANG}.json\n`);
  
  // Summary table
  console.log('📈 COMPLETION SUMMARY');
  console.log('─'.repeat(40));
  for (const report of reports) {
    const bar = '█'.repeat(Math.floor(report.completionPercent / 5)) + 
                '░'.repeat(20 - Math.floor(report.completionPercent / 5));
    const status = report.completionPercent === 100 ? '✅' : 
                   report.completionPercent >= 90 ? '🟡' : '🔴';
    console.log(`${status} ${report.language.toUpperCase().padEnd(4)} ${bar} ${report.completionPercent}%`);
  }
  
  // Detailed missing keys
  console.log('\n📝 MISSING KEYS (need translation)');
  console.log('─'.repeat(40));
  
  for (const report of reports) {
    if (report.missingKeys.length > 0) {
      console.log(`\n🔴 ${report.language.toUpperCase()} (${report.missingKeys.length} missing):`);
      for (const key of report.missingKeys.slice(0, 20)) {
        console.log(`   • ${key}`);
      }
      if (report.missingKeys.length > 20) {
        console.log(`   ... and ${report.missingKeys.length - 20} more`);
      }
    }
  }
  
  // Extra keys (might be outdated)
  const hasExtras = reports.some(r => r.extraKeys.length > 0);
  if (hasExtras) {
    console.log('\n⚠️  EXTRA KEYS (might be outdated)');
    console.log('─'.repeat(40));
    
    for (const report of reports) {
      if (report.extraKeys.length > 0) {
        console.log(`\n🟡 ${report.language.toUpperCase()} (${report.extraKeys.length} extra):`);
        for (const key of report.extraKeys.slice(0, 10)) {
          console.log(`   • ${key}`);
        }
        if (report.extraKeys.length > 10) {
          console.log(`   ... and ${report.extraKeys.length - 10} more`);
        }
      }
    }
  }
  
  console.log('\n' + '═'.repeat(60));
  console.log('💡 To fix: Ask the AI to "translate missing keys for [language]"');
  console.log('═'.repeat(60) + '\n');
}

// Export for programmatic use
export { checkTranslations, TranslationReport };

// Run if executed directly
if (require.main === module) {
  const reports = checkTranslations();
  printReport(reports);
}
