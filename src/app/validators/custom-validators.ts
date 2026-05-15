import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export class CustomValidators {

  /**
   * Validates that email ends with .com
   */
  static emailComDomain(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value;

      if (!value) return null;

      if (!/^[^\s@]+@[^\s@]+\.com$/.test(value)) {
        return { emailComDomain: true };
      }

      return null;
    };
  }

  /**
   * Validates that password contains:
   * - At least 6 characters
   * - Uppercase, lowercase, number, special char
   */
  static strongPassword(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value;

      if (!value) return null;

      if (value.length < 6) {
        return { strongPassword: 'Password must be at least 6 characters' };
      }
      if (!/[A-Z]/.test(value)) {
        return { strongPassword: 'Password must contain at least one uppercase letter' };
      }
      if (!/[a-z]/.test(value)) {
        return { strongPassword: 'Password must contain at least one lowercase letter' };
      }
      if (!/\d/.test(value)) {
        return { strongPassword: 'Password must contain at least one number' };
      }
      if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(value)) {
        return { strongPassword: 'Password must contain at least one special character' };
      }

      return null;
    };
  }

  /**
   * Username length validator
   */
  static username(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value;
      if (!value) return null;

      if (value.length < 3 || value.length > 30) {
        return { username: 'Username must be 3-30 characters' };
      }

      return null;
    };
  }

  /**
   * Phone number validator
   */
  static phone(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value;
      if (!value) return null;

      if (!/^[0-9]{10,15}$/.test(value)) {
        return { phone: 'Phone must be 10-15 digits' };
      }

      return null;
    };
  }

  /**
   * Email format validator
   */
  static email(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value;
      if (!value) return null;

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        return { email: 'Invalid email format' };
      }

      return null;
    };
  }
}
