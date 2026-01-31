#!/usr/bin/env node
/**
 * Translation Validation Script
 * 
 * Validates that all translation keys exist in all language files.
 * Exits with code 1 if any keys are missing (for CI integration).
 * 
 * Usage: 
 *   npx tsx scripts/validate-translations.ts
 *   npm run validate-translations
 * 
 * Options:
 *   --fix    Auto-generate missing keys with placeholder values
 *   --strict Also fail on extra keys (not in source)
 */

import * as fs from 'fs';
import * as path from 'path';

const LOCALES_DIR = path.join(__dirname, '../src/locales');
const SOURCE_LANG = 'no';

interface ValidationResult {
  language: string;
  missingKeys: string[];
  extraKeys: string[];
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

function loadJson(filePath: string): Record<string, unknown> {
  const content = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(content);
}

function getLanguageFiles(): string[] {
  return fs.readdirSync(LOCALES_DIR)
    .filter(file => file.endsWith('.json'))
    .map(file => file.replace('.json', ''));
}

function getNestedValue(obj: Record<string, unknown>, keyPath: string): unknown {
  const keys = keyPath.split('.');
  let current: unknown = obj;
  
  for (const key of keys) {
    if (current && typeof current === 'object' && key in (current as Record<string, unknown>)) {
      current = (current as Record<string, unknown>)[key];
    } else {
      return undefined;
    }
  }
  
  return current;
}

function setNestedValue(obj: Record<string, unknown>, keyPath: string, value: unknown): void {
  const keys = keyPath.split('.');
  let current = obj;
  
  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i];
    if (!(key in current) || typeof current[key] !== 'object') {
      current[key] = {};
    }
    current = current[key] as Record<string, unknown>;
  }
  
  current[keys[keys.length - 1]] = value;
}

function validateTranslations(strictMode: boolean): ValidationResult[] {
  const sourceFile = path.join(LOCALES_DIR, `${SOURCE_LANG}.json`);
  const sourceData = loadJson(sourceFile);
  const sourceKeys = new Set(getAllKeys(sourceData));
  
  const languages = getLanguageFiles().filter(lang => lang !== SOURCE_LANG);
  const results: ValidationResult[] = [];
  
  for (const lang of languages) {
    const targetFile = path.join(LOCALES_DIR, `${lang}.json`);
    const targetData = loadJson(targetFile);
    const targetKeys = new Set(getAllKeys(targetData));
    
    const missingKeys = [...sourceKeys].filter(key => !targetKeys.has(key));
    const extraKeys = [...targetKeys].filter(key => !sourceKeys.has(key));
    
    const isComplete = missingKeys.length === 0 && (!strictMode || extraKeys.length === 0);
    
    results.push({
      language: lang,
      missingKeys,
      extraKeys,
      isComplete,
    });
  }
  
  return results;
}

function fixMissingKeys(results: ValidationResult[]): void {
  const sourceFile = path.join(LOCALES_DIR, `${SOURCE_LANG}.json`);
  const sourceData = loadJson(sourceFile);
  
  for (const result of results) {
    if (result.missingKeys.length === 0) continue;
    
    const targetFile = path.join(LOCALES_DIR, `${result.language}.json`);
    const targetData = loadJson(targetFile);
    
    for (const key of result.missingKeys) {
      const sourceValue = getNestedValue(sourceData, key);
      const placeholder = typeof sourceValue === 'string' 
        ? `[${result.language.toUpperCase()}] ${sourceValue}`
        : sourceValue;
      setNestedValue(targetData, key, placeholder);
    }
    
    // Sort keys for consistent output
    const sortedData = JSON.stringify(targetData, null, 2);
    fs.writeFileSync(targetFile, sortedData + '\n', 'utf-8');
    
    console.log(`✅ Fixed ${result.missingKeys.length} missing keys in ${result.language}.json`);
  }
}

function printResults(results: ValidationResult[], strictMode: boolean): boolean {
  console.log('\n🔍 TRANSLATION VALIDATION\n');
  console.log(`Source: ${SOURCE_LANG}.json`);
  console.log(`Mode: ${strictMode ? 'Strict (extra keys = error)' : 'Normal'}\n`);
  console.log('─'.repeat(50));
  
  let hasErrors = false;
  
  for (const result of results) {
    const status = result.isComplete ? '✅' : '❌';
    const missingCount = result.missingKeys.length;
    const extraCount = result.extraKeys.length;
    
    console.log(`${status} ${result.language.toUpperCase()}: ${missingCount} missing, ${extraCount} extra`);
    
    if (missingCount > 0) {
      hasErrors = true;
      console.log(`   Missing keys:`);
      for (const key of result.missingKeys.slice(0, 10)) {
        console.log(`     - ${key}`);
      }
      if (result.missingKeys.length > 10) {
        console.log(`     ... and ${result.missingKeys.length - 10} more`);
      }
    }
    
    if (strictMode && extraCount > 0) {
      hasErrors = true;
      console.log(`   Extra keys (not in source):`);
      for (const key of result.extraKeys.slice(0, 5)) {
        console.log(`     - ${key}`);
      }
      if (result.extraKeys.length > 5) {
        console.log(`     ... and ${result.extraKeys.length - 5} more`);
      }
    }
  }
  
  console.log('\n' + '─'.repeat(50));
  
  if (hasErrors) {
    console.log('❌ Validation FAILED\n');
    console.log('💡 Run with --fix to auto-generate placeholder translations');
    console.log('   npx tsx scripts/validate-translations.ts --fix\n');
  } else {
    console.log('✅ All translations are complete!\n');
  }
  
  return !hasErrors;
}

// Main execution
const args = process.argv.slice(2);
const fixMode = args.includes('--fix');
const strictMode = args.includes('--strict');

const results = validateTranslations(strictMode);

if (fixMode) {
  fixMissingKeys(results);
  console.log('\n🔧 Fix mode: Missing keys have been added with placeholders.');
  console.log('Please review and translate them properly.\n');
  process.exit(0);
} else {
  const isValid = printResults(results, strictMode);
  process.exit(isValid ? 0 : 1);
}
