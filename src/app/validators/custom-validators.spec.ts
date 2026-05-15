import { FormControl } from '@angular/forms';
import { CustomValidators } from './custom-validators';

describe('CustomValidators', () => {
  describe('emailComDomain', () => {
    it('should return null for empty value', () => {
      const control = new FormControl('');
      const result = CustomValidators.emailComDomain()(control);
      expect(result).toBeNull();
    });

    it('should return null for null value', () => {
      const control = new FormControl(null);
      const result = CustomValidators.emailComDomain()(control);
      expect(result).toBeNull();
    });

    it('should return null for valid .com email', () => {
      const control = new FormControl('test@example.com');
      const result = CustomValidators.emailComDomain()(control);
      expect(result).toBeNull();
    });

    it('should return error for .org email', () => {
      const control = new FormControl('test@example.org');
      const result = CustomValidators.emailComDomain()(control);
      expect(result).toEqual({ emailComDomain: true });
    });

    it('should return error for .in email', () => {
      const control = new FormControl('test@example.in');
      const result = CustomValidators.emailComDomain()(control);
      expect(result).toEqual({ emailComDomain: true });
    });

    it('should return error for email without domain', () => {
      const control = new FormControl('test@');
      const result = CustomValidators.emailComDomain()(control);
      expect(result).toEqual({ emailComDomain: true });
    });

    it('should return error for email without @', () => {
      const control = new FormControl('testexample.com');
      const result = CustomValidators.emailComDomain()(control);
      expect(result).toEqual({ emailComDomain: true });
    });
  });

  describe('strongPassword', () => {
    it('should return null for empty value', () => {
      const control = new FormControl('');
      const result = CustomValidators.strongPassword()(control);
      expect(result).toBeNull();
    });

    it('should return null for null value', () => {
      const control = new FormControl(null);
      const result = CustomValidators.strongPassword()(control);
      expect(result).toBeNull();
    });

    it('should return error for password less than 6 characters', () => {
      const control = new FormControl('Ab1!');
      const result = CustomValidators.strongPassword()(control);
      expect(result?.['strongPassword']).toContain('at least 6 characters');
    });

    it('should return error for password without uppercase', () => {
      const control = new FormControl('password1!');
      const result = CustomValidators.strongPassword()(control);
      expect(result?.['strongPassword']).toContain('uppercase');
    });

    it('should return error for password without lowercase', () => {
      const control = new FormControl('PASSWORD1!');
      const result = CustomValidators.strongPassword()(control);
      expect(result?.['strongPassword']).toContain('lowercase');
    });

    it('should return error for password without number', () => {
      const control = new FormControl('Password!');
      const result = CustomValidators.strongPassword()(control);
      expect(result?.['strongPassword']).toContain('number');
    });

    it('should return error for password without special character', () => {
      const control = new FormControl('Password1');
      const result = CustomValidators.strongPassword()(control);
      expect(result?.['strongPassword']).toContain('special character');
    });

    it('should return null for valid strong password', () => {
      const control = new FormControl('Password1!');
      const result = CustomValidators.strongPassword()(control);
      expect(result).toBeNull();
    });
  });

  describe('username', () => {
    it('should return null for empty value', () => {
      const control = new FormControl('');
      const result = CustomValidators.username()(control);
      expect(result).toBeNull();
    });

    it('should return null for null value', () => {
      const control = new FormControl(null);
      const result = CustomValidators.username()(control);
      expect(result).toBeNull();
    });

    it('should return error for username less than 3 characters', () => {
      const control = new FormControl('ab');
      const result = CustomValidators.username()(control);
      expect(result?.['username']).toContain('3-30 characters');
    });

    it('should return error for username more than 30 characters', () => {
      const control = new FormControl('a'.repeat(31));
      const result = CustomValidators.username()(control);
      expect(result?.['username']).toContain('3-30 characters');
    });

    it('should return null for valid username', () => {
      const control = new FormControl('john_doe');
      const result = CustomValidators.username()(control);
      expect(result).toBeNull();
    });
  });

  describe('phone', () => {
    it('should return null for empty value', () => {
      const control = new FormControl('');
      const result = CustomValidators.phone()(control);
      expect(result).toBeNull();
    });

    it('should return null for null value', () => {
      const control = new FormControl(null);
      const result = CustomValidators.phone()(control);
      expect(result).toBeNull();
    });

    it('should return error for phone less than 10 digits', () => {
      const control = new FormControl('123456789');
      const result = CustomValidators.phone()(control);
      expect(result?.['phone']).toContain('10-15 digits');
    });

    it('should return error for phone more than 15 digits', () => {
      const control = new FormControl('1234567890123456');
      const result = CustomValidators.phone()(control);
      expect(result?.['phone']).toContain('10-15 digits');
    });

    it('should return error for phone with non-digits', () => {
      const control = new FormControl('1234567890a');
      const result = CustomValidators.phone()(control);
      expect(result?.['phone']).toContain('10-15 digits');
    });

    it('should return null for valid 10-digit phone', () => {
      const control = new FormControl('9876543210');
      const result = CustomValidators.phone()(control);
      expect(result).toBeNull();
    });

    it('should return null for valid 15-digit phone', () => {
      const control = new FormControl('123456789012345');
      const result = CustomValidators.phone()(control);
      expect(result).toBeNull();
    });
  });

  describe('email', () => {
    it('should return null for empty value', () => {
      const control = new FormControl('');
      const result = CustomValidators.email()(control);
      expect(result).toBeNull();
    });

    it('should return null for null value', () => {
      const control = new FormControl(null);
      const result = CustomValidators.email()(control);
      expect(result).toBeNull();
    });

    it('should return error for invalid email format', () => {
      const control = new FormControl('invalid-email');
      const result = CustomValidators.email()(control);
      expect(result?.['email']).toContain('Invalid email format');
    });

    it('should return error for email without @', () => {
      const control = new FormControl('testexample.com');
      const result = CustomValidators.email()(control);
      expect(result?.['email']).toContain('Invalid email format');
    });

    it('should return error for email without domain', () => {
      const control = new FormControl('test@');
      const result = CustomValidators.email()(control);
      expect(result?.['email']).toContain('Invalid email format');
    });

    it('should return null for valid email', () => {
      const control = new FormControl('test@example.com');
      const result = CustomValidators.email()(control);
      expect(result).toBeNull();
    });
  });
});