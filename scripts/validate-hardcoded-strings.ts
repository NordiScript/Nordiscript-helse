#!/usr/bin/env node
/**
 * Hardcoded String Detection Script
 * 
 * Scans TSX files for potential hardcoded user-facing strings that should use i18n.
 * Designed to run in CI/CD pipelines to enforce the "Zero Hardcoding" policy.
 * 
 * Usage: 
 *   npx tsx scripts/validate-hardcoded-strings.ts
 * 
 * Options:
 *   --verbose    Show all findings (not just summary)
 *   --strict     Fail on any finding (exit code 1)
 *   --fix-hints  Show suggested i18n key names
 */

import * as fs from 'fs';
import * as path from 'path';

const SRC_DIR = path.join(__dirname, '../src');

// Patterns that indicate hardcoded strings (potential violations)
const HARDCODED_PATTERNS = [
  // JSX text content between tags
  />\s*[A-ZÆØÅ][a-zæøåA-ZÆØÅ\s]{2,30}\s*</g,
  // Literal strings in common props (excluding className, id, etc.)
  /(?:title|label|placeholder|alt|aria-label)=["'][A-ZÆØÅ][^"']+["']/g,
  // Button/link text
  /<(?:Button|Link)[^>]*>\s*[A-ZÆØÅ][a-zæøåA-ZÆØÅ\s]+\s*<\//g,
];

// Patterns to exclude (legitimate uses)
const EXCLUDE_PATTERNS = [
  /className=/,
  /console\.(log|error|warn)/,
  /import\s+/,
  /export\s+/,
  /\/\/.*$/,  // Comments
  /\/\*[\s\S]*?\*\//,  // Block comments
  /\{t\(/,  // Already using i18n
  /\{.*t\(/,  // Already using i18n in expression
  /"use client"/,
  /'use client'/,
  /data-testid=/,
  /key=/,
  /id=/,
  /name=/,
  /type=/,
  /variant=/,
  /size=/,
  /asChild/,
  /sr-only/,  // Screen reader text in UI primitives
];

// Files/directories to skip
const SKIP_PATHS = [
  'node_modules',
  '.git',
  'dist',
  'build',
  'src/components/ui/',  // UI primitives
  'src/integrations/',
  '.test.',
  '.spec.',
];

interface Finding {
  file: string;
  line: number;
  content: string;
  suggestion?: string;
}

function shouldSkipFile(filePath: string): boolean {
  return SKIP_PATHS.some(skip => filePath.includes(skip));
}

function shouldExcludeLine(line: string): boolean {
  return EXCLUDE_PATTERNS.some(pattern => pattern.test(line));
}

function scanFile(filePath: string): Finding[] {
  const findings: Finding[] = [];
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.split('\n');

  lines.forEach((line, index) => {
    // Skip if line matches exclusion patterns
    if (shouldExcludeLine(line)) return;

    // Check for hardcoded patterns
    for (const pattern of HARDCODED_PATTERNS) {
      const matches = line.match(pattern);
      if (matches) {
        matches.forEach(match => {
          // Additional filtering
          if (match.includes('className') || match.includes('console.')) return;
          if (match.includes('{t(') || match.includes('{t`')) return;
          
          findings.push({
            file: filePath.replace(SRC_DIR, 'src'),
            line: index + 1,
            content: line.trim().substring(0, 100),
            suggestion: generateSuggestion(match),
          });
        });
      }
    }

    // Check for Norwegian/Swedish characters (strong indicator of hardcoding)
    if (/[æøåÆØÅäöÄÖ]/.test(line) && !shouldExcludeLine(line)) {
      // Make sure it's in JSX context
      if (line.includes('>') || line.includes('="') || line.includes("='")) {
        findings.push({
          file: filePath.replace(SRC_DIR, 'src'),
          line: index + 1,
          content: line.trim().substring(0, 100),
          suggestion: 'Nordic characters detected - likely needs i18n',
        });
      }
    }
  });

  return findings;
}

function generateSuggestion(match: string): string {
  // Extract the text content
  const textMatch = match.match(/[A-ZÆØÅ][a-zæøåA-ZÆØÅ\s]+/);
  if (!textMatch) return '';
  
  const text = textMatch[0].trim().toLowerCase();
  const key = text.replace(/\s+/g, '_').substring(0, 30);
  return `Consider: t("${key}")`;
}

function getAllTsxFiles(dir: string): string[] {
  const files: string[] = [];
  
  function walk(currentDir: string) {
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });
    
    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);
      
      if (shouldSkipFile(fullPath)) continue;
      
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.isFile() && entry.name.endsWith('.tsx')) {
        files.push(fullPath);
      }
    }
  }
  
  walk(dir);
  return files;
}

function printReport(findings: Finding[], verbose: boolean, fixHints: boolean): void {
  console.log('\n🔍 HARDCODED STRING DETECTION REPORT\n');
  console.log('─'.repeat(60));
  
  if (findings.length === 0) {
    console.log('\n✅ No hardcoded strings detected!\n');
    return;
  }

  // Group by file
  const byFile = new Map<string, Finding[]>();
  for (const finding of findings) {
    const existing = byFile.get(finding.file) || [];
    existing.push(finding);
    byFile.set(finding.file, existing);
  }

  console.log(`\n⚠️  Found ${findings.length} potential hardcoded strings in ${byFile.size} files:\n`);

  if (verbose) {
    for (const [file, fileFindings] of byFile) {
      console.log(`\n📁 ${file}`);
      for (const f of fileFindings) {
        console.log(`   Line ${f.line}: ${f.content}`);
        if (fixHints && f.suggestion) {
          console.log(`   💡 ${f.suggestion}`);
        }
      }
    }
  } else {
    // Summary view
    const sorted = [...byFile.entries()].sort((a, b) => b[1].length - a[1].length);
    for (const [file, fileFindings] of sorted.slice(0, 10)) {
      console.log(`   ${fileFindings.length.toString().padStart(3)} issues: ${file}`);
    }
    if (sorted.length > 10) {
      console.log(`   ... and ${sorted.length - 10} more files`);
    }
  }

  console.log('\n' + '─'.repeat(60));
  console.log(`\n📊 SUMMARY: ${findings.length} potential violations found`);
  console.log('   Run with --verbose for details, --fix-hints for suggestions\n');
}

// Main execution
const args = process.argv.slice(2);
const verbose = args.includes('--verbose');
const strict = args.includes('--strict');
const fixHints = args.includes('--fix-hints');

console.log('Scanning TSX files for hardcoded strings...');

const files = getAllTsxFiles(SRC_DIR);
console.log(`Found ${files.length} TSX files to scan`);

const allFindings: Finding[] = [];
for (const file of files) {
  const findings = scanFile(file);
  allFindings.push(...findings);
}

printReport(allFindings, verbose, fixHints);

if (strict && allFindings.length > 0) {
  console.log('❌ Strict mode: Failing due to hardcoded strings\n');
  process.exit(1);
}

process.exit(0);
