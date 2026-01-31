#!/usr/bin/env npx tsx
/**
 * Translation Sync Script
 * 
 * This script synchronizes all translation files to have identical structure
 * with the Norwegian (no.json) master file.
 * 
 * Usage: npx tsx scripts/sync-translations.ts
 * 
 * This will:
 * 1. Read the master no.json file
 * 2. For each other language file, add missing keys with placeholder values
 * 3. Preserve existing translations
 * 4. Optionally order keys to match the source file
 * 5. Output a report of what was added
 */

import * as fs from 'fs';
import * as path from 'path';

const LOCALES_DIR = path.join(process.cwd(), 'src/locales');
const SOURCE_LANG = 'no';

type JsonObject = { [key: string]: JsonValue };
type JsonValue = string | number | boolean | null | JsonValue[] | JsonObject;

function loadJson(filePath: string): JsonObject {
  const content = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(content) as JsonObject;
}

function saveJson(filePath: string, data: JsonObject): void {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

// Deep merge: add missing keys from source to target, preserving target values
// Also reorders keys to match source order
function deepMerge(
  source: JsonObject,
  target: JsonObject,
  langCode: string,
  keyPath: string[] = []
): { merged: JsonObject; addedKeys: string[] } {
  const result: JsonObject = {};
  const addedKeys: string[] = [];
  
  // Iterate through source keys in order
  for (const key of Object.keys(source)) {
    const sourceValue = source[key];
    const currentPath = [...keyPath, key];
    const pathString = currentPath.join('.');
    
    if (!(key in target)) {
      // Key missing in target - add it with placeholder
      if (sourceValue && typeof sourceValue === 'object' && !Array.isArray(sourceValue)) {
        const { merged, addedKeys: nestedAdded } = deepMerge(
          sourceValue as JsonObject,
          {},
          langCode,
          currentPath
        );
        result[key] = merged;
        addedKeys.push(...nestedAdded);
      } else if (Array.isArray(sourceValue)) {
        result[key] = sourceValue.map(item => 
          typeof item === 'string' ? `[${langCode.toUpperCase()}] ${item}` : item
        );
        addedKeys.push(pathString);
      } else if (typeof sourceValue === 'string') {
        result[key] = `[${langCode.toUpperCase()}] ${sourceValue}`;
        addedKeys.push(pathString);
      } else {
        result[key] = sourceValue;
        addedKeys.push(pathString);
      }
    } else if (sourceValue && typeof sourceValue === 'object' && !Array.isArray(sourceValue)) {
      // Both have this key and it's an object - recurse
      const targetValue = target[key];
      if (targetValue && typeof targetValue === 'object' && !Array.isArray(targetValue)) {
        const { merged, addedKeys: nestedAdded } = deepMerge(
          sourceValue as JsonObject,
          targetValue as JsonObject,
          langCode,
          currentPath
        );
        result[key] = merged;
        addedKeys.push(...nestedAdded);
      } else {
        // Target has a non-object value where source has object - use source structure
        const { merged, addedKeys: nestedAdded } = deepMerge(
          sourceValue as JsonObject,
          {},
          langCode,
          currentPath
        );
        result[key] = merged;
        addedKeys.push(...nestedAdded);
      }
    } else {
      // Keep existing target value
      result[key] = target[key];
    }
  }
  
  return { merged: result, addedKeys };
}

// Count keys recursively
function countKeys(obj: JsonObject): number {
  let count = 0;
  for (const value of Object.values(obj)) {
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      count += countKeys(value as JsonObject);
    } else {
      count += 1;
    }
  }
  return count;
}

async function main() {
  console.log('🔄 Starting translation sync...\n');
  
  const sourceFile = path.join(LOCALES_DIR, `${SOURCE_LANG}.json`);
  const sourceData = loadJson(sourceFile);
  const sourceKeyCount = countKeys(sourceData);
  
  console.log(`📋 Source file (${SOURCE_LANG}.json): ${sourceKeyCount} translation keys\n`);
  
  const files = fs.readdirSync(LOCALES_DIR).filter(f => f.endsWith('.json'));
  
  const summary: { lang: string; before: number; after: number; added: number }[] = [];
  
  for (const file of files) {
    const langCode = file.replace('.json', '');
    if (langCode === SOURCE_LANG) continue;
    
    const filePath = path.join(LOCALES_DIR, file);
    const targetData = loadJson(filePath);
    const beforeCount = countKeys(targetData);
    
    const { merged, addedKeys } = deepMerge(sourceData, targetData, langCode);
    
    // Always save to ensure key ordering matches source
    saveJson(filePath, merged);
    const afterCount = countKeys(merged);
    
    if (addedKeys.length === 0) {
      console.log(`✅ ${file}: Already in sync (${beforeCount} keys, reordered to match source)`);
      summary.push({ lang: langCode, before: beforeCount, after: afterCount, added: 0 });
      continue;
    }
    
    console.log(`🔧 ${file}: Added ${addedKeys.length} keys (${beforeCount} → ${afterCount})`);
    
    // Show first few added keys
    if (addedKeys.length > 0 && addedKeys.length <= 20) {
      console.log(`   Added: ${addedKeys.slice(0, 5).join(', ')}${addedKeys.length > 5 ? '...' : ''}`);
    } else if (addedKeys.length > 20) {
      // Group by top-level section
      const sections = new Set(addedKeys.map(k => k.split('.')[0]));
      console.log(`   Sections updated: ${Array.from(sections).join(', ')}`);
    }
    
    summary.push({ lang: langCode, before: beforeCount, after: afterCount, added: addedKeys.length });
  }
  
  console.log('\n📊 Summary:\n');
  console.log('Language | Before | After  | Added');
  console.log('---------|--------|--------|-------');
  for (const { lang, before, after, added } of summary) {
    console.log(`${lang.padEnd(8)} | ${before.toString().padStart(6)} | ${after.toString().padStart(6)} | ${added.toString().padStart(5)}`);
  }
  
  const totalAdded = summary.reduce((sum, s) => sum + s.added, 0);
  console.log('\n✨ Translation sync complete!');
  console.log(`   Total keys added across all languages: ${totalAdded}`);
  console.log('\n⚠️  Keys prefixed with [XX] need manual translation.');
  console.log('   Search for "[DE]", "[FI]", "[UK]", "[FR]", "[SV]", "[DA]", "[EN]" to find placeholders.\n');
}

main().catch(console.error);
