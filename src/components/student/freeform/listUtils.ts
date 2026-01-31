// List utilities for hierarchical list handling

// Bullet symbols by indent level
export const BULLET_SYMBOLS = ['•', '○', '▪', '▸', '◦', '▹'];

// Get bullet symbol for a given indent level
export function getBulletSymbol(indentLevel: number): string {
  return BULLET_SYMBOLS[Math.min(indentLevel, BULLET_SYMBOLS.length - 1)];
}

// Numbered list prefixes by indent level (1. then i) ii) iii) then a) b) c))
export function getNumberedPrefix(indentLevel: number, index: number): string {
  if (indentLevel === 0) {
    return `${index + 1}. `;
  } else if (indentLevel === 1) {
    // Roman numerals for level 1
    return `${toRoman(index + 1).toLowerCase()}) `;
  } else {
    // Lowercase letters for level 2+
    const letter = String.fromCharCode(97 + (index % 26));
    return `${letter}) `;
  }
}

// Letter list prefixes by indent level (a. then i) ii) iii) then 1) 2) 3))
export function getLetterPrefix(indentLevel: number, index: number): string {
  if (indentLevel === 0) {
    const letter = String.fromCharCode(97 + (index % 26));
    return `${letter}. `;
  } else if (indentLevel === 1) {
    // Roman numerals for level 1
    return `${toRoman(index + 1).toLowerCase()}) `;
  } else {
    // Numbers for level 2+
    return `${index + 1}) `;
  }
}

// Checkbox symbols by indent level
export const CHECKBOX_SYMBOLS = ['☐', '○', '▫', '◇'];
export const CHECKBOX_CHECKED_SYMBOLS = ['☑', '●', '▪', '◆'];

export function getCheckboxSymbol(indentLevel: number, checked: boolean = false): string {
  const symbols = checked ? CHECKBOX_CHECKED_SYMBOLS : CHECKBOX_SYMBOLS;
  return symbols[Math.min(indentLevel, symbols.length - 1)];
}

// Convert number to Roman numeral
function toRoman(num: number): string {
  const romanNumerals: [number, string][] = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'],
    [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
    [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']
  ];
  
  let result = '';
  for (const [value, symbol] of romanNumerals) {
    while (num >= value) {
      result += symbol;
      num -= value;
    }
  }
  return result;
}

// Detect list type and indent level from a line prefix
export interface ListInfo {
  type: 'bullet' | 'numbered' | 'letter' | 'checkbox' | null;
  indentLevel: number;
  index: number;
  prefix: string;
  isChecked?: boolean;
}

export function detectListInfo(line: string): ListInfo {
  // Count leading spaces/tabs for indent level
  const indentMatch = line.match(/^(\s*)/);
  const indentSpaces = indentMatch ? indentMatch[1].length : 0;
  const indentLevel = Math.floor(indentSpaces / 2); // 2 spaces per indent level
  const trimmedLine = line.trimStart();
  
  // Check for bullet symbols
  for (let i = 0; i < BULLET_SYMBOLS.length; i++) {
    if (trimmedLine.startsWith(BULLET_SYMBOLS[i] + ' ')) {
      return {
        type: 'bullet',
        indentLevel,
        index: 0,
        prefix: BULLET_SYMBOLS[i] + ' ',
      };
    }
  }
  
  // Check for checkbox symbols
  for (let i = 0; i < CHECKBOX_SYMBOLS.length; i++) {
    if (trimmedLine.startsWith(CHECKBOX_SYMBOLS[i] + ' ')) {
      return {
        type: 'checkbox',
        indentLevel,
        index: 0,
        prefix: CHECKBOX_SYMBOLS[i] + ' ',
        isChecked: false,
      };
    }
    if (trimmedLine.startsWith(CHECKBOX_CHECKED_SYMBOLS[i] + ' ')) {
      return {
        type: 'checkbox',
        indentLevel,
        index: 0,
        prefix: CHECKBOX_CHECKED_SYMBOLS[i] + ' ',
        isChecked: true,
      };
    }
  }
  
  // Check for numbered list (1. 2. etc or i) ii) etc or 1) 2) etc)
  const numberedMatch = trimmedLine.match(/^(\d+)[\.\)]\s/);
  if (numberedMatch) {
    return {
      type: 'numbered',
      indentLevel,
      index: parseInt(numberedMatch[1], 10) - 1,
      prefix: numberedMatch[0],
    };
  }
  
  // Check for roman numerals (i) ii) iii) etc)
  const romanMatch = trimmedLine.match(/^([ivxlcdm]+)\)\s/i);
  if (romanMatch) {
    return {
      type: 'numbered',
      indentLevel: Math.max(1, indentLevel), // Roman = at least level 1
      index: fromRoman(romanMatch[1]) - 1,
      prefix: romanMatch[0],
    };
  }
  
  // Check for letter list (a. b. etc or a) b) etc)
  const letterMatch = trimmedLine.match(/^([a-z])[\.\)]\s/i);
  if (letterMatch) {
    const letter = letterMatch[1].toLowerCase();
    return {
      type: 'letter',
      indentLevel,
      index: letter.charCodeAt(0) - 97,
      prefix: letterMatch[0],
    };
  }
  
  return {
    type: null,
    indentLevel: 0,
    index: 0,
    prefix: '',
  };
}

// Convert Roman numeral to number
function fromRoman(roman: string): number {
  const values: Record<string, number> = {
    'i': 1, 'v': 5, 'x': 10, 'l': 50, 'c': 100, 'd': 500, 'm': 1000
  };
  
  let result = 0;
  const lower = roman.toLowerCase();
  
  for (let i = 0; i < lower.length; i++) {
    const current = values[lower[i]] || 0;
    const next = values[lower[i + 1]] || 0;
    
    if (current < next) {
      result -= current;
    } else {
      result += current;
    }
  }
  
  return result;
}

// Generate the next list prefix based on current info
export function getNextListPrefix(info: ListInfo): string {
  const indent = '  '.repeat(info.indentLevel);
  
  switch (info.type) {
    case 'bullet':
      return indent + getBulletSymbol(info.indentLevel) + ' ';
    case 'numbered':
      return indent + getNumberedPrefix(info.indentLevel, info.index + 1);
    case 'letter':
      return indent + getLetterPrefix(info.indentLevel, info.index + 1);
    case 'checkbox':
      return indent + getCheckboxSymbol(info.indentLevel, false) + ' ';
    default:
      return '';
  }
}

// Generate list prefix for a specific indent level (when indenting/outdenting)
export function getListPrefixForLevel(type: 'bullet' | 'numbered' | 'letter' | 'checkbox', indentLevel: number, index: number = 0): string {
  const indent = '  '.repeat(indentLevel);
  
  switch (type) {
    case 'bullet':
      return indent + getBulletSymbol(indentLevel) + ' ';
    case 'numbered':
      return indent + getNumberedPrefix(indentLevel, index);
    case 'letter':
      return indent + getLetterPrefix(indentLevel, index);
    case 'checkbox':
      return indent + getCheckboxSymbol(indentLevel, false) + ' ';
    default:
      return indent;
  }
}
