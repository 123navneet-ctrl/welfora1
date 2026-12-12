import {
  required,
  isEmail,
  minLength,
  isStrongPassword,
  isAgeValid,
  matches,
} from '../validators';

describe('validators unit tests', () => {
  describe('required', () => {
    test('returns error message for empty string, whitespace, null, undefined, or empty array', () => {
      expect(required('', 'Full name')).toBe('Full name is required.');
      expect(required('   ', 'Full name')).toBe('Full name is required.');
      expect(required(null, 'Email')).toBe('Email is required.');
      expect(required(undefined, 'Email')).toBe('Email is required.');
      expect(required([], 'Interests')).toBe('Please select at least one interests.');
    });

    test('returns empty string for valid non-empty values', () => {
      expect(required('Aarav', 'Full name')).toBe('');
      expect(required(['Education'], 'Interests')).toBe('');
    });
  });

  describe('isEmail', () => {
    test('rejects invalid email formats', () => {
      expect(isEmail('')).toMatch(/valid email/i);
      expect(isEmail('plainaddress')).toMatch(/valid email/i);
      expect(isEmail('user@domain')).toMatch(/valid email/i);
      expect(isEmail('user @domain.com')).toMatch(/valid email/i);
    });

    test('accepts standard email addresses (trimmed)', () => {
      expect(isEmail('citizen@welfora.in')).toBe('');
      expect(isEmail('  aarav.sharma@example.com  ')).toBe('');
    });
  });

  describe('minLength', () => {
    test('enforces minimum trimmed length', () => {
      expect(minLength('A', 2, 'Full name')).toBe('Full name must be at least 2 characters.');
      expect(minLength('  A ', 2, 'Full name')).toBe('Full name must be at least 2 characters.');
      expect(minLength('Aarav', 2, 'Full name')).toBe('');
    });
  });

  describe('isStrongPassword', () => {
    test('requires at least 8 characters with letters and numbers', () => {
      expect(isStrongPassword('abc12')).toMatch(/at least 8 characters/i);
      expect(isStrongPassword('abcdefgh')).toMatch(/letter and one number/i);
      expect(isStrongPassword('12345678')).toMatch(/letter and one number/i);
      expect(isStrongPassword('Welfora2026')).toBe('');
    });
  });

  describe('isAgeValid', () => {
    test('validates whole integer age between 1 and 120', () => {
      expect(isAgeValid('')).toBe('Age is required.');
      expect(isAgeValid('0')).toMatch(/between 1 and 120/i);
      expect(isAgeValid('121')).toMatch(/between 1 and 120/i);
      expect(isAgeValid('20.5')).toMatch(/between 1 and 120/i);
      expect(isAgeValid('20')).toBe('');
    });
  });

  describe('matches', () => {
    test('compares two values for equality', () => {
      expect(matches('Pass1234', 'Pass5678', 'Passwords do not match.')).toBe('Passwords do not match.');
      expect(matches('Pass1234', 'Pass1234', 'Passwords do not match.')).toBe('');
    });
  });
});
