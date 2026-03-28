/**
 * Validate an email address format.
 * Returns true if the email is valid OR if the string is empty (optional field).
 */
export function validateEmail(email: string): boolean {
  if (!email) return true; // optional field
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Check that a required string field is non-empty after trimming whitespace.
 */
export function isRequiredFieldPresent(value: string): boolean {
  return value.trim().length > 0;
}
