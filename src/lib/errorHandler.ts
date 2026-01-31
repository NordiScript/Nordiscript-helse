/**
 * Centralized Error Handler
 * 
 * Maps technical errors to user-friendly i18n keys to prevent
 * leaking sensitive information (stack traces, SQL errors, etc.)
 * 
 * Usage:
 *   import { getErrorMessage, handleError } from "@/lib/errorHandler";
 *   
 *   // In catch blocks or onError callbacks:
 *   toast.error(t(getErrorMessage(error, "subscription")));
 *   
 *   // Or with the helper that logs internally:
 *   handleError(error, "subscription", (key) => toast.error(t(key)));
 */

// Error context types for better categorization
export type ErrorContext = 
  | "auth"
  | "subscription"
  | "invoice"
  | "organization"
  | "member"
  | "email"
  | "document"
  | "pricing"
  | "addon"
  | "ticket"
  | "rating"
  | "settings"
  | "language"
  | "audio"
  | "generic";

// Mapping of error patterns to i18n keys
const ERROR_PATTERNS: Array<{
  patterns: RegExp[];
  key: string;
}> = [
  // Authentication errors
  {
    patterns: [/auth/i, /unauthorized/i, /unauthenticated/i, /session/i, /token/i, /jwt/i],
    key: "errors.auth.sessionExpired",
  },
  {
    patterns: [/permission/i, /forbidden/i, /access denied/i, /not allowed/i],
    key: "errors.auth.noPermission",
  },
  {
    patterns: [/invalid login credentials/i, /wrong.*credentials/i, /incorrect.*password/i],
    key: "errors.auth.wrongCredentials",
  },
  {
    patterns: [/already registered/i, /user.*exists/i, /email.*taken/i],
    key: "errors.auth.userExists",
  },
  
  // Database/connection errors
  {
    patterns: [/connection/i, /timeout/i, /ECONNREFUSED/i, /network/i],
    key: "errors.connection.failed",
  },
  {
    patterns: [/database/i, /postgres/i, /supabase/i, /rls/i, /policy/i],
    key: "errors.database.operationFailed",
  },
  
  // Validation errors
  {
    patterns: [/invalid.*email/i, /email.*invalid/i],
    key: "errors.validation.invalidEmail",
  },
  {
    patterns: [/required/i, /missing/i, /empty/i],
    key: "errors.validation.requiredField",
  },
  {
    patterns: [/duplicate/i, /already exists/i, /unique/i],
    key: "errors.validation.duplicateEntry",
  },
  
  // Rate limiting
  {
    patterns: [/rate limit/i, /too many/i, /throttle/i],
    key: "errors.rateLimit",
  },
  
  // File/storage errors
  {
    patterns: [/file.*too large/i, /size.*exceed/i],
    key: "errors.file.tooLarge",
  },
  {
    patterns: [/upload/i, /storage/i],
    key: "errors.file.uploadFailed",
  },
  
  // External service errors
  {
    patterns: [/fiken/i],
    key: "errors.external.fikenFailed",
  },
  {
    patterns: [/resend/i, /smtp/i, /mail/i],
    key: "errors.external.emailServiceFailed",
  },
  
  // Audio/transcription errors
  {
    patterns: [/audio/i, /transcription/i, /speech/i, /whisper/i],
    key: "errors.audio.processingFailed",
  },
];

// Ultimate fallback - never expose technical details
const UNKNOWN_ERROR_KEY = "errors.unknown_error";

// Context-specific fallback keys
const CONTEXT_FALLBACKS: Record<ErrorContext, string> = {
  auth: "errors.auth.generic",
  subscription: "errors.subscription.updateFailed",
  invoice: "errors.invoice.operationFailed",
  organization: "errors.organization.updateFailed",
  member: "errors.member.operationFailed",
  email: "errors.email.sendFailed",
  document: "errors.document.operationFailed",
  pricing: "errors.pricing.updateFailed",
  addon: "errors.addon.operationFailed",
  ticket: "errors.ticket.operationFailed",
  rating: "errors.rating.operationFailed",
  settings: "errors.settings.saveFailed",
  language: "errors.language.operationFailed",
  audio: "errors.audio.processingFailed",
  generic: "errors.generic",
};

/**
 * Get context-specific fallback, with ultimate safe fallback
 */
function getContextFallback(context: ErrorContext): string {
  return CONTEXT_FALLBACKS[context] || UNKNOWN_ERROR_KEY;
}

/**
 * Extract error message from various error types
 */
function extractErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === "string") {
    return error;
  }
  if (error && typeof error === "object" && "message" in error) {
    return String((error as { message: unknown }).message);
  }
  return "";
}

/**
 * Get a user-friendly i18n key for an error
 * 
 * @param error - The error object or message
 * @param context - The context where the error occurred (for better fallbacks)
 * @returns An i18n key that maps to a user-friendly message
 */
export function getErrorMessage(error: unknown, context: ErrorContext = "generic"): string {
  const errorMessage = extractErrorMessage(error);
  
  // Never return empty or undefined - always have a safe fallback
  if (!errorMessage) {
    return getContextFallback(context);
  }
  
  // Check against known patterns
  for (const { patterns, key } of ERROR_PATTERNS) {
    for (const pattern of patterns) {
      if (pattern.test(errorMessage)) {
        return key;
      }
    }
  }
  
  // Return context-specific fallback (never exposes technical error.message)
  return getContextFallback(context);
}

/**
 * Handle an error with logging and user notification
 * 
 * Logs the full error for debugging while showing a safe message to users.
 * 
 * @param error - The error object
 * @param context - The context where the error occurred
 * @param onError - Callback to display the error (receives i18n key)
 * @param logPrefix - Optional prefix for console logging
 */
export function handleError(
  error: unknown,
  context: ErrorContext,
  onError: (i18nKey: string) => void,
  logPrefix?: string
): void {
  // Log full error for debugging (never shown to user)
  const prefix = logPrefix || `Error in ${context}`;
  console.error(`${prefix}:`, error);
  
  // Get safe i18n key and notify
  const i18nKey = getErrorMessage(error, context);
  onError(i18nKey);
}

/**
 * Check if an error is a "not found" type error
 */
export function isNotFoundError(error: unknown): boolean {
  const message = extractErrorMessage(error);
  return /not found|no rows|404|does not exist/i.test(message);
}

/**
 * Check if an error is a network/connection error
 */
export function isNetworkError(error: unknown): boolean {
  const message = extractErrorMessage(error);
  return /network|connection|timeout|ECONNREFUSED|fetch failed/i.test(message);
}
