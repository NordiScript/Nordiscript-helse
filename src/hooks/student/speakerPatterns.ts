/**
 * Centralized speaker pattern configuration for student transcription parsing.
 * These patterns are used to identify speaker roles from transcription text.
 * 
 * Note: These are internal identifiers used for pattern matching, not display names.
 * Display names should always come from i18n (student.speakers.lecturer, student.speakers.student).
 */

/** Patterns that identify a lecturer/teacher in transcription text */
export const LECTURER_PATTERNS = ["foreleser", "lecturer", "föreläsare", "speaker", "lærer", "teacher", "lärare"] as const;

/** Patterns that identify a student in transcription text */
export const STUDENT_PATTERNS = ["student", "elev", "deltaker", "participant", "deltagare"] as const;

/** All speaker patterns combined for regex generation */
export const ALL_SPEAKER_PATTERNS = [...LECTURER_PATTERNS, ...STUDENT_PATTERNS] as const;

/**
 * Generate a regex pattern string for matching speaker prefixes
 * Used in deduplication and normalization functions
 */
export function buildSpeakerPrefixRegex(): RegExp {
  // Build pattern from all known speaker terms
  const patterns = ALL_SPEAKER_PATTERNS.join("|");
  return new RegExp(`^(${patterns}):\\s*0+`, "i");
}

/**
 * Check if a potential speaker name matches lecturer patterns
 */
export function isLecturerPattern(name: string): boolean {
  const lower = name.toLowerCase();
  return LECTURER_PATTERNS.some(p => lower.includes(p));
}

/**
 * Check if a potential speaker name matches student patterns
 */
export function isStudentPattern(name: string): boolean {
  const lower = name.toLowerCase();
  return STUDENT_PATTERNS.some(p => lower.includes(p));
}
