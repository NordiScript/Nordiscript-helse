// Unified color palette for the freeform editor
// Based on subject/theme colors and calendar category colors

// Text colors - darker versions for readability
export const TEXT_COLORS = [
  '#000000', // Black
  '#374151', // Gray
  '#1E40AF', // Blue
  '#166534', // Green
  '#5B21B6', // Purple
  '#C2410C', // Orange
  '#B91C1C', // Red
  '#0F766E', // Teal
  '#9B8AA6', // Mauve
  '#6366f1', // Indigo
  '#ec4899', // Pink
];

// Highlight/marker colors - softer pastel versions for background
export const HIGHLIGHT_COLORS = [
  '#FEF08A', // Yellow (classic highlighter)
  '#BBF7D0', // Mint Green
  '#BFDBFE', // Light Blue  
  '#DDD6FE', // Light Purple
  '#FECACA', // Light Red/Pink
  '#FED7AA', // Peach
  '#A5F3FC', // Cyan
  '#E8A87C', // Peach/Coral (from calendar)
  '#89B5D3', // Sky Blue (from calendar)
  '#C4A6D4', // Soft Lilac (from calendar)
  '#A8C8C8', // Seafoam (from calendar)
  '#D4A0B0', // Rose Pink (from calendar)
];

// Table color themes - matching subject/theme/calendar colors
// Use i18n keys for display names: t(`student.freeform.tableColors.${value}`)
export const TABLE_THEME_COLORS: { 
  value: string; 
  bg: string; 
  header: string; 
  stripe: string; 
  border: string; 
  text: string;
}[] = [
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

// Drawing colors
export const DRAWING_COLORS = [
  '#000000', // Black
  '#374151', // Gray
  '#EF4444', // Red
  '#F97316', // Orange
  '#EAB308', // Yellow
  '#22C55E', // Green
  '#3B82F6', // Blue
  '#8B5CF6', // Purple
  '#EC4899', // Pink
  '#0F766E', // Teal
  '#6366f1', // Indigo
];
