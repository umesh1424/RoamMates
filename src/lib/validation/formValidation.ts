/**
 * Form Validation
 *
 * Client-side validation helpers for forms
 */

export interface ValidationRule {
  test: (value: any) => boolean;
  message: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

/**
 * Email validation
 */
export function validateEmail(email: string): ValidationResult {
  const errors: string[] = [];

  if (!email || email.trim() === '') {
    errors.push('Email is required');
  } else {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      errors.push('Please enter a valid email address');
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Password validation
 */
export function validatePassword(password: string): ValidationResult {
  const errors: string[] = [];

  if (!password || password === '') {
    errors.push('Password is required');
  } else {
    if (password.length < 6) {
      errors.push('Password must be at least 6 characters');
    }
    if (password.length > 128) {
      errors.push('Password must be less than 128 characters');
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Strong password validation
 */
export function validateStrongPassword(password: string): ValidationResult {
  const errors: string[] = [];

  if (!password || password === '') {
    errors.push('Password is required');
  } else {
    if (password.length < 8) {
      errors.push('Password must be at least 8 characters');
    }
    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }
    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }
    if (!/[0-9]/.test(password)) {
      errors.push('Password must contain at least one number');
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Phone number validation (US format)
 */
export function validatePhone(phone: string): ValidationResult {
  const errors: string[] = [];

  if (!phone || phone.trim() === '') {
    errors.push('Phone number is required');
  } else {
    // Remove non-numeric characters
    const cleaned = phone.replace(/\D/g, '');

    if (cleaned.length !== 10) {
      errors.push('Phone number must be 10 digits');
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Name validation
 */
export function validateName(name: string, fieldName: string = 'Name'): ValidationResult {
  const errors: string[] = [];

  if (!name || name.trim() === '') {
    errors.push(`${fieldName} is required`);
  } else {
    if (name.trim().length < 2) {
      errors.push(`${fieldName} must be at least 2 characters`);
    }
    if (name.trim().length > 50) {
      errors.push(`${fieldName} must be less than 50 characters`);
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Age validation
 */
export function validateAge(age: number | string, minAge: number = 18): ValidationResult {
  const errors: string[] = [];
  const ageNum = typeof age === 'string' ? parseInt(age, 10) : age;

  if (!age && age !== 0) {
    errors.push('Age is required');
  } else if (isNaN(ageNum)) {
    errors.push('Age must be a valid number');
  } else {
    if (ageNum < minAge) {
      errors.push(`You must be at least ${minAge} years old`);
    }
    if (ageNum > 120) {
      errors.push('Please enter a valid age');
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Text length validation
 */
export function validateTextLength(
  text: string,
  minLength: number,
  maxLength: number,
  fieldName: string = 'Text'
): ValidationResult {
  const errors: string[] = [];

  if (!text || text.trim() === '') {
    errors.push(`${fieldName} is required`);
  } else {
    const trimmedLength = text.trim().length;

    if (trimmedLength < minLength) {
      errors.push(`${fieldName} must be at least ${minLength} characters`);
    }
    if (trimmedLength > maxLength) {
      errors.push(`${fieldName} must be less than ${maxLength} characters`);
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Bio validation
 */
export function validateBio(bio: string): ValidationResult {
  return validateTextLength(bio, 10, 500, 'Bio');
}

/**
 * Status message validation
 */
export function validateStatusMessage(status: string): ValidationResult {
  const errors: string[] = [];

  // Status message is optional
  if (status && status.trim() !== '') {
    if (status.trim().length > 100) {
      errors.push('Status message must be less than 100 characters');
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * URL validation
 */
export function validateURL(url: string): ValidationResult {
  const errors: string[] = [];

  if (!url || url.trim() === '') {
    errors.push('URL is required');
  } else {
    try {
      new URL(url);
    } catch {
      errors.push('Please enter a valid URL');
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Required field validation
 */
export function validateRequired(value: any, fieldName: string = 'Field'): ValidationResult {
  const errors: string[] = [];

  if (value === undefined || value === null || value === '') {
    errors.push(`${fieldName} is required`);
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Array validation (e.g., for multi-select)
 */
export function validateArray(
  array: any[],
  minItems: number,
  maxItems: number,
  fieldName: string = 'Items'
): ValidationResult {
  const errors: string[] = [];

  if (!array || !Array.isArray(array)) {
    errors.push(`${fieldName} must be an array`);
  } else {
    if (array.length < minItems) {
      errors.push(`Please select at least ${minItems} ${fieldName.toLowerCase()}`);
    }
    if (array.length > maxItems) {
      errors.push(`Please select no more than ${maxItems} ${fieldName.toLowerCase()}`);
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Vibe tags validation (min 3, max 6)
 */
export function validateVibes(vibes: string[]): ValidationResult {
  return validateArray(vibes, 3, 6, 'Vibes');
}

/**
 * Custom validation with rules
 */
export function validateWithRules(value: any, rules: ValidationRule[]): ValidationResult {
  const errors: string[] = [];

  for (const rule of rules) {
    if (!rule.test(value)) {
      errors.push(rule.message);
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Validate entire form
 */
export function validateForm(
  data: Record<string, any>,
  validators: Record<string, (value: any) => ValidationResult>
): { isValid: boolean; errors: Record<string, string[]> } {
  const errors: Record<string, string[]> = {};
  let isValid = true;

  for (const [field, validator] of Object.entries(validators)) {
    const result = validator(data[field]);
    if (!result.isValid) {
      errors[field] = result.errors;
      isValid = false;
    }
  }

  return { isValid, errors };
}

/**
 * Format phone number (US)
 */
export function formatPhone(phone: string): string {
  const cleaned = phone.replace(/\D/g, '');
  const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
  if (match) {
    return '(' + match[1] + ') ' + match[2] + '-' + match[3];
  }
  return phone;
}

/**
 * Clean text (trim and normalize whitespace)
 */
export function cleanText(text: string): string {
  return text.trim().replace(/\s+/g, ' ');
}

/**
 * Sanitize input (remove dangerous characters)
 */
export function sanitizeInput(input: string): string {
  // Remove HTML tags
  let sanitized = input.replace(/<[^>]*>/g, '');

  // Remove script tags and content
  sanitized = sanitized.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');

  // Trim and normalize whitespace
  return cleanText(sanitized);
}
