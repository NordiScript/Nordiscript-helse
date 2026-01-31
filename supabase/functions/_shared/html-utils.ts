/**
 * Shared HTML utilities for edge functions
 * Provides XSS protection through proper HTML escaping
 */

/**
 * Escape HTML special characters to prevent XSS attacks
 * This should be used on ALL user-provided content before inserting into HTML templates
 */
export function escapeHtml(unsafe: string | null | undefined): string {
  if (!unsafe) return '';
  
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Escape HTML and convert newlines to <br> tags
 * Use this for message content that should preserve line breaks
 */
export function escapeHtmlWithLineBreaks(unsafe: string | null | undefined): string {
  if (!unsafe) return '';
  
  return escapeHtml(unsafe).replace(/\n/g, '<br>');
}

/**
 * Escape email for use in mailto: links
 * Prevents injection of additional parameters
 */
export function escapeEmail(email: string | null | undefined): string {
  if (!email) return '';
  
  // Remove any characters that could be used for mailto injection
  return email.replace(/[<>"\n\r\t]/g, '');
}
