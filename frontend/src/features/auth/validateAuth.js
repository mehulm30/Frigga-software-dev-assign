const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Quick checks in the browser for instant feedback.
 * The API validates again and remains the source of truth.
 */
export function validateAuth(values, mode) {
  const errors = {};

  if (mode === 'register' && !values.name.trim()) errors.name = 'Name is required';
  if (!EMAIL_RE.test(values.email.trim())) errors.email = 'Enter a valid email';

  if (mode === 'register' && values.password.length < 8) {
    errors.password = 'Password must be at least 8 characters';
  }
  if (mode === 'login' && !values.password) errors.password = 'Password is required';

  return errors;
}
