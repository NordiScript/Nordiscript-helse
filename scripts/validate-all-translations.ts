#!/usr/bin/env node
/**
 * Translation Validation Script for Namespace-based Translation Files
 * 
 * Validates that all translation keys exist in all language files across all namespaces.
 * Source language: Norwegian (no) - all other languages are compared against this.
 * 
 * Usage: 
 *   npx tsx scripts/validate-all-translations.ts
 * 
 * Options:
 *   --verbose    Show all missing keys (not just first 10)
 *   --json       Output as JSON for programmatic use
 */

import * as fs from 'fs';
import * as path from 'path';

const LOCALES_DIR = path.join(__dirname, '../src/locales');
const SOURCE_LANG = 'no';
const TARGET_LANGS = ['en', 'sv'];

interface NamespaceResult {
  namespace: string;
  missingKeys: string[];
  extraKeys: string[];
}

interface LanguageResult {
  language: string;
  namespaces: NamespaceResult[];
  totalMissing: number;
  totalExtra: number;
  isComplete: boolean;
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

function loadJson(filePath: string): Record<string, unknown> | null {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(content);
  } catch {
    return null;
  }
}

function getNamespaceFiles(langDir: string): string[] {
  try {
    return fs.readdirSync(langDir)
      .filter(file => file.endsWith('.json'))
      .map(file => file.replace('.json', ''));
  } catch {
    return [];
  }
}

function validateLanguage(targetLang: string): LanguageResult {
  const sourceDir = path.join(LOCALES_DIR, SOURCE_LANG);
  const targetDir = path.join(LOCALES_DIR, targetLang);
  
  const sourceNamespaces = getNamespaceFiles(sourceDir);
  const targetNamespaces = getNamespaceFiles(targetDir);
  
  const namespaceResults: NamespaceResult[] = [];
  let totalMissing = 0;
  let totalExtra = 0;
  
  // Check all source namespaces
  for (const ns of sourceNamespaces) {
    const sourceFile = path.join(sourceDir, `${ns}.json`);
    const targetFile = path.join(targetDir, `${ns}.json`);
    
    const sourceData = loadJson(sourceFile);
    const targetData = loadJson(targetFile);
    
    if (!sourceData) continue;
    
    const sourceKeys = new Set(getAllKeys(sourceData));
    
    if (!targetData) {
      // Target file doesn't exist - all keys are missing
      const missingKeys = [...sourceKeys];
      namespaceResults.push({
        namespace: ns,
        missingKeys,
        extraKeys: [],
      });
      totalMissing += missingKeys.length;
      continue;
    }
    
    const targetKeys = new Set(getAllKeys(targetData));
    
    const missingKeys = [...sourceKeys].filter(key => !targetKeys.has(key));
    const extraKeys = [...targetKeys].filter(key => !sourceKeys.has(key));
    
    if (missingKeys.length > 0 || extraKeys.length > 0) {
      namespaceResults.push({
        namespace: ns,
        missingKeys,
        extraKeys,
      });
    }
    
    totalMissing += missingKeys.length;
    totalExtra += extraKeys.length;
  }
  
  // Check for target namespaces that don't exist in source
  const extraNamespaces = targetNamespaces.filter(ns => !sourceNamespaces.includes(ns));
  for (const ns of extraNamespaces) {
    const targetFile = path.join(targetDir, `${ns}.json`);
    const targetData = loadJson(targetFile);
    if (targetData) {
      const extraKeys = getAllKeys(targetData);
      namespaceResults.push({
        namespace: `${ns} (extra file)`,
        missingKeys: [],
        extraKeys,
      });
      totalExtra += extraKeys.length;
    }
  }
  
  return {
    language: targetLang,
    namespaces: namespaceResults,
    totalMissing,
    totalExtra,
    isComplete: totalMissing === 0,
  };
}

function printResults(results: LanguageResult[], verbose: boolean): boolean {
  console.log('\n🔍 TRANSLATION VALIDATION REPORT\n');
  console.log(`Source language: ${SOURCE_LANG.toUpperCase()}`);
  console.log(`Target languages: ${TARGET_LANGS.map(l => l.toUpperCase()).join(', ')}`);
  console.log('─'.repeat(60));
  
  let hasErrors = false;
  
  for (const result of results) {
    const status = result.isComplete ? '✅' : '❌';
    console.log(`\n${status} ${result.language.toUpperCase()}: ${result.totalMissing} missing, ${result.totalExtra} extra keys`);
    
    if (result.totalMissing > 0) {
      hasErrors = true;
    }
    
    for (const ns of result.namespaces) {
      if (ns.missingKeys.length > 0) {
        console.log(`\n   📁 ${ns.namespace}.json - ${ns.missingKeys.length} missing:`);
        const keysToShow = verbose ? ns.missingKeys : ns.missingKeys.slice(0, 10);
        for (const key of keysToShow) {
          console.log(`      ❌ ${key}`);
        }
        if (!verbose && ns.missingKeys.length > 10) {
          console.log(`      ... and ${ns.missingKeys.length - 10} more`);
        }
      }
      
      if (ns.extraKeys.length > 0) {
        console.log(`\n   📁 ${ns.namespace}.json - ${ns.extraKeys.length} extra:`);
        const keysToShow = verbose ? ns.extraKeys : ns.extraKeys.slice(0, 5);
        for (const key of keysToShow) {
          console.log(`      ⚠️  ${key}`);
        }
        if (!verbose && ns.extraKeys.length > 5) {
          console.log(`      ... and ${ns.extraKeys.length - 5} more`);
        }
      }
    }
  }
  
  console.log('\n' + '─'.repeat(60));
  
  // Summary
  const totalMissing = results.reduce((sum, r) => sum + r.totalMissing, 0);
  const totalExtra = results.reduce((sum, r) => sum + r.totalExtra, 0);
  
  console.log(`\n📊 SUMMARY:`);
  console.log(`   Total missing keys: ${totalMissing}`);
  console.log(`   Total extra keys: ${totalExtra}`);
  
  if (hasErrors) {
    console.log('\n❌ Validation FAILED - translations are incomplete\n');
  } else if (totalExtra > 0) {
    console.log('\n⚠️  Validation PASSED with warnings - extra keys found\n');
  } else {
    console.log('\n✅ All translations are complete and synchronized!\n');
  }
  
  return !hasErrors;
}

// Main execution
const args = process.argv.slice(2);
const verbose = args.includes('--verbose');
const jsonOutput = args.includes('--json');

const results = TARGET_LANGS.map(lang => validateLanguage(lang));

if (jsonOutput) {
  console.log(JSON.stringify(results, null, 2));
  process.exit(results.every(r => r.isComplete) ? 0 : 1);
} else {
  const isValid = printResults(results, verbose);
  process.exit(isValid ? 0 : 1);
}
