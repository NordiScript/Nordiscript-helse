// Types for freeform note canvas

export type TextAlignment = 'left' | 'center' | 'right';

export interface TextBlock {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  content: string; // HTML content
  fontSize: number;
  fontFamily: string;
  color: string;
  isBold: boolean;
  isItalic: boolean;
  isUnderline: boolean;
  textAlign?: TextAlignment;
}

export interface DrawingPath {
  id: string;
  points: { x: number; y: number }[];
  color: string;
  lineWidth: number;
}

export interface TableBorderOptions {
  outer: {
    top: boolean;
    bottom: boolean;
    left: boolean;
    right: boolean;
  };
  inner: {
    horizontal: boolean;
    vertical: boolean;
  };
}

export const DEFAULT_TABLE_BORDERS: TableBorderOptions = {
  outer: { top: true, bottom: true, left: true, right: true },
  inner: { horizontal: true, vertical: true },
};

export interface TableBlock {
  id: string;
  x: number;
  y: number;
  rows: number;
  cols: number;
  data: string[][];
  style: TableStyleType;
  color: TableColorType;
  customBorders?: TableBorderOptions;
}

export type TableStyleType = 'simple' | 'striped' | 'bordered' | 'header-accent' | 'minimal';
export type TableColorType = 'blue' | 'indigo' | 'purple' | 'pink' | 'red' | 'orange' | 'yellow' | 'green' | 'teal' | 'cyan' | 'gray' | 'mauve';

// Table styles - use i18n keys for labels
export const TABLE_STYLES: { value: TableStyleType }[] = [
  { value: 'simple' },
  { value: 'striped' },
  { value: 'bordered' },
  { value: 'header-accent' },
  { value: 'minimal' },
];

// Table colors - color values only, use i18n keys for display names
export const TABLE_COLORS: { value: TableColorType; bg: string; header: string; stripe: string; border: string; text: string }[] = [
  { value: 'blue', bg: '#EBF5FF', header: '#1E40AF', stripe: '#DBEAFE', border: '#3B82F6', text: '#1E3A8A' },
  { value: 'indigo', bg: '#EEF2FF', header: '#4338CA', stripe: '#E0E7FF', border: '#6366f1', text: '#3730A3' },
  { value: 'purple', bg: '#F5F3FF', header: '#5B21B6', stripe: '#EDE9FE', border: '#8B5CF6', text: '#4C1D95' },
  { value: 'pink', bg: '#FDF2F8', header: '#BE185D', stripe: '#FCE7F3', border: '#ec4899', text: '#9D174D' },
  { value: 'red', bg: '#FEF2F2', header: '#B91C1C', stripe: '#FEE2E2', border: '#EF4444', text: '#991B1B' },
  { value: 'orange', bg: '#FFF7ED', header: '#C2410C', stripe: '#FFEDD5', border: '#F97316', text: '#9A3412' },
  { value: 'yellow', bg: '#FEFCE8', header: '#A16207', stripe: '#FEF9C3', border: '#EAB308', text: '#854D0E' },
  { value: 'green', bg: '#ECFDF5', header: '#166534', stripe: '#D1FAE5', border: '#22C55E', text: '#14532D' },
  { value: 'teal', bg: '#F0FDFA', header: '#0F766E', stripe: '#CCFBF1', border: '#14B8A6', text: '#134E4A' },
  { value: 'cyan', bg: '#ECFEFF', header: '#0E7490', stripe: '#CFFAFE', border: '#06B6D4', text: '#155E75' },
  { value: 'gray', bg: '#F9FAFB', header: '#374151', stripe: '#F3F4F6', border: '#6B7280', text: '#1F2937' },
  { value: 'mauve', bg: '#FAF5FF', header: '#7C3AED', stripe: '#F3E8FF', border: '#9B8AA6', text: '#6B21A8' },
];

export interface FormulaBlock {
  id: string;
  x: number;
  y: number;
  content: string;
}

export interface FreeformNoteData {
  textBlocks: TextBlock[];
  drawingPaths: DrawingPath[];
  tableBlocks: TableBlock[];
  formulaBlocks: FormulaBlock[];
  canvasWidth: number;
  canvasHeight: number;
}

export type ToolMode = 'select' | 'text' | 'draw' | 'eraser';

export type ToolbarTab = 'text' | 'insert' | 'draw';

export interface TextStyleOptions {
  fontSize: number;
  fontFamily: string;
  color: string;
  isBold: boolean;
  isItalic: boolean;
  isUnderline: boolean;
  textAlign?: TextAlignment;
}

export const DEFAULT_TEXT_STYLE: TextStyleOptions = {
  fontSize: 16,
  fontFamily: 'Arial',
  color: '#000000',
  isBold: false,
  isItalic: false,
  isUnderline: false,
  textAlign: 'left',
};

export const FONT_FAMILIES = [
  'Arial',
  'Inter',
  'Georgia',
  'Times New Roman',
  'Courier New',
  'Verdana',
  'OpenDyslexic',
];

export const FONT_SIZES = [12, 14, 16, 18, 20, 24, 28, 32, 40, 48, 64];

export const LINE_WIDTHS = [2, 4, 6, 8, 12];

// Note: Use DRAWING_COLORS from editorColors.ts instead of defining here
// This file contains type definitions only
