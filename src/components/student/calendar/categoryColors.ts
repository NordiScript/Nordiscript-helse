// Modern pastel color palette for calendar categories
// Harmonious, muted tones with good distinction
export const SYSTEM_CATEGORY_COLORS = [
  '#7CB4B8', // Teal - Forelesning
  '#C47070', // Dusty Red - Eksamen  
  '#E8C87D', // Soft Gold - Innlevering
  '#9B8AA6', // Mauve - Lesing
  '#D4A0B0', // Rose Pink - Øving
  '#8AAF8A', // Soft Green - Flashcards
  '#6A9A6A', // Sage Green - Quiz
  '#B5C99A', // Mint Green - Notater
  '#9AAF7C', // Olive Green - Ordliste
  '#8B7FB8', // Stronger Purple - Anbefalt
];

// Additional colors for custom categories (distinct from system colors)
export const CUSTOM_CATEGORY_COLORS = [
  '#E8A87C', // Peach/Coral
  '#89B5D3', // Sky Blue
  '#C4A6D4', // Soft Lilac
  '#D4B896', // Warm Sand
  '#A8C8C8', // Seafoam
  '#C9B8A0', // Taupe
  '#B8A0C9', // Periwinkle
  '#D4C4A8', // Cream
  '#A0B8C9', // Powder Blue
  '#C9A0A0', // Dusty Rose
  '#B0C4A0', // Pale Sage
  '#D4A8C4', // Orchid Pink
  '#A8D4C4', // Aqua Mint
  '#C4C4A8', // Pale Olive
  '#D4B8C4', // Blush Lavender
];

// All colors combined for backwards compatibility
export const CATEGORY_COLORS = [...SYSTEM_CATEGORY_COLORS, ...CUSTOM_CATEGORY_COLORS];

// Default category config for init_student_default_categories
export const DEFAULT_CATEGORIES = [
  { name: 'Forelesning', color: '#7CB4B8', icon: 'GraduationCap' },
  { name: 'Eksamen', color: '#C47070', icon: 'FileCheck' },
  { name: 'Innlevering', color: '#E8C87D', icon: 'FileText' },
  { name: 'Lesing', color: '#9B8AA6', icon: 'BookOpen' },
  { name: 'Øving', color: '#D4A0B0', icon: 'PenTool' },
  { name: 'Flashcards', color: '#8AAF8A', icon: 'Brain' },
  { name: 'Quiz', color: '#6A9A6A', icon: 'HelpCircle' },
  { name: 'Notater', color: '#B5C99A', icon: 'StickyNote' },
  { name: 'Ordliste', color: '#9AAF7C', icon: 'BookMarked' },
  { name: 'Anbefalt', color: '#8B7FB8', icon: 'Lightbulb' },
];
