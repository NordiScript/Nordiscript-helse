#!/usr/bin/env node
/**
 * Combined CI/CD i18n Validation Script
 * 
 * Runs all i18n validation checks in a single command for CI/CD pipelines.
 * Combines translation parity checks and hardcoded string detection.
 * 
 * Usage: 
 *   npx tsx scripts/ci-validate-i18n.ts
 * 
 * Options:
 *   --strict     Fail on any issue (exit code 1)
 *   --verbose    Show detailed output
 *   --json       Output as JSON for programmatic use
 * 
 * Exit codes:
 *   0 - All checks passed
 *   1 - Critical issues found (missing translations)
 *   2 - Warnings found (extra keys, potential hardcoded strings)
 */

import * as fs from 'fs';
import * as path from 'path';

const LOCALES_DIR = path.join(__dirname, '../src/locales');
const SRC_DIR = path.join(__dirname, '../src');
const SOURCE_LANG = 'no';
const TARGET_LANGS = ['en', 'sv'];

// ═══════════════════════════════════════════════════════════════════════════
// TRANSLATION PARITY CHECK
// ═══════════════════════════════════════════════════════════════════════════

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

function validateTranslations(): LanguageResult[] {
  const results: LanguageResult[] = [];
  
  for (const targetLang of TARGET_LANGS) {
    const sourceDir = path.join(LOCALES_DIR, SOURCE_LANG);
    const targetDir = path.join(LOCALES_DIR, targetLang);
    const sourceNamespaces = getNamespaceFiles(sourceDir);
    
    const namespaceResults: NamespaceResult[] = [];
    let totalMissing = 0;
    let totalExtra = 0;
    
    for (const ns of sourceNamespaces) {
      const sourceData = loadJson(path.join(sourceDir, `${ns}.json`));
      const targetData = loadJson(path.join(targetDir, `${ns}.json`));
      
      if (!sourceData) continue;
      
      const sourceKeys = new Set(getAllKeys(sourceData));
      
      if (!targetData) {
        namespaceResults.push({ namespace: ns, missingKeys: [...sourceKeys], extraKeys: [] });
        totalMissing += sourceKeys.size;
        continue;
      }
      
      const targetKeys = new Set(getAllKeys(targetData));
      const missingKeys = [...sourceKeys].filter(key => !targetKeys.has(key));
      const extraKeys = [...targetKeys].filter(key => !sourceKeys.has(key));
      
      if (missingKeys.length > 0 || extraKeys.length > 0) {
        namespaceResults.push({ namespace: ns, missingKeys, extraKeys });
      }
      
      totalMissing += missingKeys.length;
      totalExtra += extraKeys.length;
    }
    
    results.push({
      language: targetLang,
      namespaces: namespaceResults,
      totalMissing,
      totalExtra,
      isComplete: totalMissing === 0,
    });
  }
  
  return results;
}

// ═══════════════════════════════════════════════════════════════════════════
// HARDCODED STRING DETECTION
// ═══════════════════════════════════════════════════════════════════════════

interface HardcodedFinding {
  file: string;
  line: number;
  content: string;
}

const HARDCODED_PATTERNS = [
  />\s*[A-ZÆØÅ][a-zæøåA-ZÆØÅ\s]{2,30}\s*</g,
  /(?:title|label|placeholder|alt|aria-label)=["'][A-ZÆØÅ][^"']+["']/g,
];

const EXCLUDE_PATTERNS = [
  /className=/, /console\./, /import\s+/, /export\s+/, /\/\/.*$/,
  /\{t\(/, /\{.*t\(/, /"use client"/, /'use client'/, /data-testid=/,
  /key=/, /id=/, /name=/, /type=/, /variant=/, /size=/, /asChild/, /sr-only/,
];

const SKIP_PATHS = [
  'node_modules', '.git', 'dist', 'build', 
  'src/components/ui/', 'src/integrations/', '.test.', '.spec.',
];

function shouldSkipFile(filePath: string): boolean {
  return SKIP_PATHS.some(skip => filePath.includes(skip));
}

function shouldExcludeLine(line: string): boolean {
  return EXCLUDE_PATTERNS.some(pattern => pattern.test(line));
}

function scanForHardcodedStrings(): HardcodedFinding[] {
  const findings: HardcodedFinding[] = [];
  
  function getAllTsxFiles(dir: string): string[] {
    const files: string[] = [];
    function walk(currentDir: string) {
      const entries = fs.readdirSync(currentDir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(currentDir, entry.name);
        if (shouldSkipFile(fullPath)) continue;
        if (entry.isDirectory()) walk(fullPath);
        else if (entry.isFile() && entry.name.endsWith('.tsx')) files.push(fullPath);
      }
    }
    walk(dir);
    return files;
  }
  
  const files = getAllTsxFiles(SRC_DIR);
  
  for (const file of files) {
    const content = fs.readFileSync(file, 'utf-8');
    const lines = content.split('\n');
    
    lines.forEach((line, index) => {
      if (shouldExcludeLine(line)) return;
      
      // Check for Nordic characters (strong indicator)
      if (/[æøåÆØÅäöÄÖ]/.test(line) && (line.includes('>') || line.includes('="'))) {
        findings.push({
          file: file.replace(SRC_DIR, 'src'),
          line: index + 1,
          content: line.trim().substring(0, 80),
        });
        return;
      }
      
      // Check hardcoded patterns
      for (const pattern of HARDCODED_PATTERNS) {
        if (pattern.test(line) && !line.includes('{t(')) {
          findings.push({
            file: file.replace(SRC_DIR, 'src'),
            line: index + 1,
            content: line.trim().substring(0, 80),
          });
          break;
        }
      }
    });
  }
  
  return findings;
}

// ═══════════════════════════════════════════════════════════════════════════
// MAIN REPORT
// ═══════════════════════════════════════════════════════════════════════════

interface CIReport {
  timestamp: string;
  translationParity: {
    passed: boolean;
    languages: LanguageResult[];
    totalMissing: number;
    totalExtra: number;
  };
  hardcodedStrings: {
    passed: boolean;
    findings: HardcodedFinding[];
    count: number;
  };
  overallPassed: boolean;
}

function generateReport(verbose: boolean): CIReport {
  const translationResults = validateTranslations();
  const hardcodedFindings = scanForHardcodedStrings();
  
  const totalMissing = translationResults.reduce((sum, r) => sum + r.totalMissing, 0);
  const totalExtra = translationResults.reduce((sum, r) => sum + r.totalExtra, 0);
  
  return {
    timestamp: new Date().toISOString(),
    translationParity: {
      passed: totalMissing === 0,
      languages: translationResults,
      totalMissing,
      totalExtra,
    },
    hardcodedStrings: {
      passed: hardcodedFindings.length === 0,
      findings: hardcodedFindings,
      count: hardcodedFindings.length,
    },
    overallPassed: totalMissing === 0 && hardcodedFindings.length === 0,
  };
}

function printReport(report: CIReport, verbose: boolean): void {
  console.log('\n' + '═'.repeat(60));
  console.log('🌍 CI/CD i18n VALIDATION REPORT');
  console.log('═'.repeat(60));
  console.log(`Timestamp: ${report.timestamp}\n`);
  
  // Translation Parity Section
  console.log('📋 TRANSLATION PARITY CHECK');
  console.log('─'.repeat(40));
  console.log(`Source: ${SOURCE_LANG.toUpperCase()} | Targets: ${TARGET_LANGS.map(l => l.toUpperCase()).join(', ')}`);
  
  for (const lang of report.translationParity.languages) {
    const icon = lang.isComplete ? '✅' : '❌';
    console.log(`${icon} ${lang.language.toUpperCase()}: ${lang.totalMissing} missing, ${lang.totalExtra} extra`);
    
    if (verbose && lang.namespaces.length > 0) {
      for (const ns of lang.namespaces) {
        if (ns.missingKeys.length > 0) {
          console.log(`   📁 ${ns.namespace}.json: ${ns.missingKeys.slice(0, 3).join(', ')}${ns.missingKeys.length > 3 ? ` (+${ns.missingKeys.length - 3} more)` : ''}`);
        }
      }
    }
  }
  
  // Hardcoded Strings Section
  console.log('\n🔍 HARDCODED STRING DETECTION');
  console.log('─'.repeat(40));
  
  if (report.hardcodedStrings.count === 0) {
    console.log('✅ No hardcoded strings detected');
  } else {
    console.log(`⚠️  ${report.hardcodedStrings.count} potential hardcoded strings found`);
    
    if (verbose) {
      const byFile = new Map<string, HardcodedFinding[]>();
      for (const f of report.hardcodedStrings.findings) {
        const existing = byFile.get(f.file) || [];
        existing.push(f);
        byFile.set(f.file, existing);
      }
      
      for (const [file, findings] of [...byFile.entries()].slice(0, 5)) {
        console.log(`   📁 ${file}: ${findings.length} issue(s)`);
      }
    }
  }
  
  // Summary
  console.log('\n' + '═'.repeat(60));
  console.log('📊 SUMMARY');
  console.log('─'.repeat(40));
  console.log(`Translation Parity: ${report.translationParity.passed ? '✅ PASSED' : '❌ FAILED'}`);
  console.log(`Hardcoded Strings:  ${report.hardcodedStrings.passed ? '✅ PASSED' : '⚠️  WARNINGS'}`);
  console.log('─'.repeat(40));
  
  if (report.overallPassed) {
    console.log('✅ ALL CHECKS PASSED\n');
  } else if (!report.translationParity.passed) {
    console.log('❌ CRITICAL: Missing translations detected\n');
  } else {
    console.log('⚠️  WARNINGS: Review recommended\n');
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// MAIN EXECUTION
// ═══════════════════════════════════════════════════════════════════════════

const args = process.argv.slice(2);
const verbose = args.includes('--verbose');
const strict = args.includes('--strict');
const jsonOutput = args.includes('--json');

console.log('Running CI/CD i18n validation...');

const report = generateReport(verbose);

if (jsonOutput) {
  console.log(JSON.stringify(report, null, 2));
} else {
  printReport(report, verbose);
}

// Determine exit code
if (!report.translationParity.passed) {
  process.exit(1); // Critical: missing translations
} else if (strict && !report.overallPassed) {
  process.exit(2); // Strict mode: warnings count as failure
} else {
  process.exit(0); // Success
}
