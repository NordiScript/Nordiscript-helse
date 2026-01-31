#!/usr/bin/env node
/**
 * Translation File Size Monitor
 * 
 * Checks all translation files and reports on their line counts.
 * Warns when files exceed recommended thresholds.
 * 
 * Usage: 
 *   npx tsx scripts/check-translation-sizes.ts
 * 
 * Options:
 *   --json       Output as JSON for programmatic use
 *   --verbose    Show all files, not just warnings
 */

import * as fs from 'fs';
import * as path from 'path';

const LOCALES_DIR = path.join(__dirname, '../src/locales');
const LANGUAGES = ['no', 'en', 'sv'];

// Thresholds
const THRESHOLD_WARNING = 300;  // Yellow zone
const THRESHOLD_CRITICAL = 500; // Red zone

interface FileStatus {
  file: string;
  language: string;
  lines: number;
  status: 'ok' | 'warning' | 'critical';
  recommendation?: string;
}

interface SplitCandidate {
  file: string;
  topLevelKeys: string[];
  suggestedSplits: string[];
}

function countLines(filePath: string): number {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    return content.split('\n').length;
  } catch {
    return 0;
  }
}

function getTopLevelKeys(filePath: string): string[] {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const json = JSON.parse(content);
    return Object.keys(json);
  } catch {
    return [];
  }
}

function suggestSplits(keys: string[], fileName: string): string[] {
  // Identify large, logically separable sections
  const splitCandidates: string[] = [];
  
  const largeSections = ['faq', 'devToolbar', 'sidebar', 'pricing', 'enterprisePricing', 
                         'languagePackage', 'profile', 'footer', 'contact', 'audit'];
  
  for (const key of keys) {
    if (largeSections.includes(key)) {
      splitCandidates.push(`${fileName.replace('.json', '')}-${key}.json`);
    }
  }
  
  return splitCandidates;
}

function analyzeFile(langDir: string, fileName: string, language: string): FileStatus {
  const filePath = path.join(langDir, fileName);
  const lines = countLines(filePath);
  
  let status: 'ok' | 'warning' | 'critical' = 'ok';
  let recommendation: string | undefined;
  
  if (lines > THRESHOLD_CRITICAL) {
    status = 'critical';
    recommendation = `Split immediately! Consider extracting large sections into separate files.`;
  } else if (lines > THRESHOLD_WARNING) {
    status = 'warning';
    recommendation = `Plan splitting soon. File is growing large.`;
  }
  
  return { file: fileName, language, lines, status, recommendation };
}

function getStatusIcon(status: 'ok' | 'warning' | 'critical'): string {
  switch (status) {
    case 'ok': return '✅';
    case 'warning': return '🟡';
    case 'critical': return '🔴';
  }
}

function printReport(results: FileStatus[], splitCandidates: SplitCandidate[], verbose: boolean): boolean {
  console.log('\n📊 TRANSLATION FILE SIZE REPORT\n');
  console.log(`Thresholds: Warning at ${THRESHOLD_WARNING} lines, Critical at ${THRESHOLD_CRITICAL} lines`);
  console.log('─'.repeat(70));
  
  // Group by status
  const critical = results.filter(r => r.status === 'critical');
  const warning = results.filter(r => r.status === 'warning');
  const ok = results.filter(r => r.status === 'ok');
  
  let hasIssues = false;
  
  if (critical.length > 0) {
    hasIssues = true;
    console.log('\n🔴 CRITICAL (> 500 lines) - Split immediately:\n');
    for (const file of critical) {
      console.log(`   ${file.language}/${file.file}: ${file.lines} lines`);
    }
  }
  
  if (warning.length > 0) {
    console.log('\n🟡 WARNING (300-500 lines) - Plan splitting:\n');
    for (const file of warning) {
      console.log(`   ${file.language}/${file.file}: ${file.lines} lines`);
    }
  }
  
  if (verbose && ok.length > 0) {
    console.log('\n✅ OK (< 300 lines):\n');
    for (const file of ok) {
      console.log(`   ${file.language}/${file.file}: ${file.lines} lines`);
    }
  }
  
  // Show split suggestions for critical files
  if (splitCandidates.length > 0) {
    console.log('\n📦 SUGGESTED SPLITS:\n');
    for (const candidate of splitCandidates) {
      console.log(`   ${candidate.file}:`);
      console.log(`   Top-level keys: ${candidate.topLevelKeys.join(', ')}`);
      if (candidate.suggestedSplits.length > 0) {
        console.log(`   Suggested new files: ${candidate.suggestedSplits.join(', ')}`);
      }
      console.log('');
    }
  }
  
  // Summary
  console.log('─'.repeat(70));
  console.log('\n📈 SUMMARY:\n');
  console.log(`   Total files checked: ${results.length}`);
  console.log(`   Critical: ${critical.length}`);
  console.log(`   Warning: ${warning.length}`);
  console.log(`   OK: ${ok.length}`);
  
  if (critical.length > 0) {
    console.log('\n❌ Action required: Split critical files before they become unmanageable.\n');
  } else if (warning.length > 0) {
    console.log('\n⚠️  Monitor warning files and plan splits for the next refactoring cycle.\n');
  } else {
    console.log('\n✅ All translation files are within acceptable size limits!\n');
  }
  
  return critical.length === 0;
}

// Main execution
const args = process.argv.slice(2);
const verbose = args.includes('--verbose');
const jsonOutput = args.includes('--json');

const results: FileStatus[] = [];
const splitCandidates: SplitCandidate[] = [];

for (const lang of LANGUAGES) {
  const langDir = path.join(LOCALES_DIR, lang);
  
  try {
    const files = fs.readdirSync(langDir).filter(f => f.endsWith('.json'));
    
    for (const file of files) {
      const status = analyzeFile(langDir, file, lang);
      results.push(status);
      
      // Only analyze Norwegian for split suggestions (source of truth)
      if (lang === 'no' && status.status === 'critical') {
        const keys = getTopLevelKeys(path.join(langDir, file));
        const suggestedSplits = suggestSplits(keys, file);
        
        splitCandidates.push({
          file: `${lang}/${file}`,
          topLevelKeys: keys,
          suggestedSplits
        });
      }
    }
  } catch (error) {
    console.error(`Error reading ${langDir}: ${error}`);
  }
}

if (jsonOutput) {
  console.log(JSON.stringify({ results, splitCandidates, thresholds: { warning: THRESHOLD_WARNING, critical: THRESHOLD_CRITICAL } }, null, 2));
  process.exit(results.some(r => r.status === 'critical') ? 1 : 0);
} else {
  const isOk = printReport(results, splitCandidates, verbose);
  process.exit(isOk ? 0 : 1);
}
