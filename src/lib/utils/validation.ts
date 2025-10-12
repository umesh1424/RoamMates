/**
 * Validation utilities for Firestore data
 *
 * Firestore does not support undefined values - they must be null or omitted entirely.
 * These utilities ensure data is properly formatted before writing to Firestore.
 */

/**
 * Recursively removes undefined values from an object
 * Undefined values in Firestore cause errors - they must be null or omitted
 */
export function cleanFirestoreData<T extends Record<string, any>>(data: T): Partial<T> {
  const cleaned: any = {};

  for (const key in data) {
    if (data.hasOwnProperty(key)) {
      const value = data[key];

      // Skip undefined values entirely
      if (value === undefined) {
        continue;
      }

      // Recursively clean nested objects
      if (value !== null && typeof value === 'object' && !Array.isArray(value) && value.constructor === Object) {
        cleaned[key] = cleanFirestoreData(value);
      }
      // Clean arrays (filter out undefined elements)
      else if (Array.isArray(value)) {
        cleaned[key] = value.filter((item: any) => item !== undefined).map((item: any) => {
          if (item !== null && typeof item === 'object' && !Array.isArray(item) && item.constructor === Object) {
            return cleanFirestoreData(item);
          }
          return item;
        });
      }
      // Keep all other values (null, strings, numbers, booleans, Dates, etc.)
      else {
        cleaned[key] = value;
      }
    }
  }

  return cleaned;
}

/**
 * Validates that required fields exist and are not undefined
 * Throws an error if validation fails
 */
export function validateRequiredFields(
  data: Record<string, any>,
  requiredFields: string[]
): void {
  const missingFields: string[] = [];

  for (const field of requiredFields) {
    if (data[field] === undefined) {
      missingFields.push(field);
    }
  }

  if (missingFields.length > 0) {
    throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
  }
}

/**
 * Ensures a value is an array, converting undefined to empty array
 */
export function ensureArray<T>(value: T[] | undefined | null): T[] {
  if (value === undefined || value === null) {
    return [];
  }
  return Array.isArray(value) ? value : [value];
}

/**
 * Converts undefined to null (for optional fields that should be explicitly null)
 */
export function undefinedToNull<T>(value: T | undefined): T | null {
  return value === undefined ? null : value;
}

/**
 * Validates email format
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validates phone number format (basic validation)
 */
export function isValidPhoneNumber(phone: string): boolean {
  // Remove common formatting characters
  const cleaned = phone.replace(/[\s\-\(\)\.]/g, '');
  // Check if it's between 10-15 digits (handles international numbers)
  return /^\d{10,15}$/.test(cleaned);
}
