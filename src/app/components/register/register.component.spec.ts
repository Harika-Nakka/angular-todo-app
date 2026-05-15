import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { RegisterComponent } from './register.component';
import { vi } from 'vitest';
import { of, throwError, Subject } from 'rxjs';
import { Event } from '@angular/router';
import { Component } from '@angular/core';

@Component({ template: '' })
class DummyComponent {}


describe('RegisterComponent', () => {
  let component: RegisterComponent;
  let fixture: ComponentFixture<RegisterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
  imports: [
    RegisterComponent,
    ReactiveFormsModule,
    HttpClientTestingModule,
    RouterTestingModule.withRoutes([
      { path: 'todos', component: DummyComponent }
    ])
  ]
}).compileComponents();


    fixture = TestBed.createComponent(RegisterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  // Basic test: component should be created
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // Test: form should be invalid when empty
  it('form should be invalid when empty', () => {
    expect(component.registerForm.valid).toBeFalsy();
  });

  // Test: username field should be required
  it('username field should be required', () => {
    const username = component.registerForm.get('username');
    username?.setValue('');
    expect(username?.hasError('required')).toBeTruthy();
  });

  // Test: username should be at least 3 characters
  it('username should be at least 3 characters', () => {
    const username = component.registerForm.get('username');
    username?.setValue('ab');
    expect(username?.hasError('minlength')).toBeTruthy();
  });

  // Test: username should accept valid characters
  it('username should accept valid characters', () => {
    const username = component.registerForm.get('username');
    username?.setValue('john_doe');
    expect(username?.valid).toBeTruthy();
  });

  // Test: email field should be required
  it('email field should be required', () => {
    const email = component.registerForm.get('email');
    email?.setValue('');
    expect(email?.hasError('required')).toBeTruthy();
  });

  // Test: email should be invalid with wrong format
  it('email should be invalid with wrong format', () => {
    const email = component.registerForm.get('email');
    email?.setValue('invalid-email');
    expect(email?.invalid).toBeTruthy();
  });

  // Test: phone should be valid Indian mobile number
  it('phone should be valid Indian mobile number', () => {
    const phone = component.registerForm.get('phone');
    phone?.setValue('9876543210');
    expect(phone?.valid).toBeTruthy();
  });

  // Test: phone should be invalid with wrong format
  it('phone should be invalid with wrong format', () => {
    const phone = component.registerForm.get('phone');
    phone?.setValue('1234567890');
    expect(phone?.invalid).toBeTruthy();
  });

  // Test: password field should be required
  it('password field should be required', () => {
    const password = component.registerForm.get('password');
    password?.setValue('');
    expect(password?.hasError('required')).toBeTruthy();
  });

  // Test: error message should be empty initially
  it('error message should be empty initially', () => {
    expect(component.error).toBe('');
  });

  // Test: isLoading should be false initially
  it('isLoading should be false initially', () => {
    expect(component.isLoading).toBeFalsy();
  });

  // Test: email should be invalid with non-.com domain
  it('email should be invalid with non-.com domain', () => {
    const email = component.registerForm.get('email');
    email?.setValue('test@example.org');
    expect(email?.hasError('emailComDomain')).toBeTruthy();
  });

  // Test: email should be valid with .com domain
  it('email should be valid with .com domain', () => {
    const email = component.registerForm.get('email');
    email?.setValue('test@example.com');
    expect(email?.valid).toBeTruthy();
  });

  // Test: onEmailBlur should clear previous custom error
  it('onEmailBlur should clear previous custom error', () => {
    const emailControl = component.registerForm.get('email');
    emailControl?.setValue('test@example.com');
    component.onEmailBlur();
    // Should not throw error
    expect(component.emailError).toBe('');
  });

  // Test: onPhoneBlur should clear previous custom error
  it('onPhoneBlur should clear previous custom error', () => {
    const phoneControl = component.registerForm.get('phone');
    phoneControl?.setValue('9876543210');
    component.onPhoneBlur();
    // Should not throw error
    expect(component.phoneError).toBe('');
  });

  // Test: password should be invalid without lowercase
  it('password should be invalid without lowercase', () => {
    const password = component.registerForm.get('password');
    password?.setValue('PASSWORD1!');
    expect(password?.hasError('strongPassword')).toBeTruthy();
  });

  // Test: onSubmit with invalid form should mark fields as touched
  it('onSubmit with invalid form should mark fields as touched', () => {
    component.registerForm.setValue({ username: '', email: '', phone: '', password: '' });
    component.onSubmit();
    expect(component.registerForm.touched).toBeTruthy();
  });

  // Test: error should be empty initially
  it('error should be empty initially', () => {
    expect(component.error).toBe('');
  });

  // Test: phoneError should be empty initially
  it('phoneError should be empty initially', () => {
    expect(component.phoneError).toBe('');
  });

  // Test: registerForm getter should return the form
  it('registerForm getter should return the form', () => {
    expect(component.registerForm).toBeTruthy();
  });

  // Test: username should be valid with letters and underscore
  it('username should be valid with letters and underscore', () => {
    const username = component.registerForm.get('username');
    username?.setValue('test_user');
    // Username pattern only allows letters, underscore, hyphen - no numbers
    expect(username?.errors).toBeNull();
  });

  // Test: password should be invalid without uppercase
  it('password should be invalid without uppercase', () => {
    const password = component.registerForm.get('password');
    password?.setValue('password1!');
    expect(password?.hasError('strongPassword')).toBeTruthy();
  });

  // Test: password should be invalid without number
  it('password should be invalid without number', () => {
    const password = component.registerForm.get('password');
    password?.setValue('Password!');
    expect(password?.hasError('strongPassword')).toBeTruthy();
  });

  // Test: password should be invalid without special character
  it('password should be invalid without special character', () => {
    const password = component.registerForm.get('password');
    password?.setValue('Password1');
    expect(password?.hasError('strongPassword')).toBeTruthy();
  });

  // Test: password should be valid with all requirements
  it('password should be valid with all requirements', () => {
    const password = component.registerForm.get('password');
    password?.setValue('Password1!');
    expect(password?.valid).toBeTruthy();
  });

  // Test: onEmailBlur with valid format should check database
  it('onEmailBlur with valid format should check database', () => {
    const emailControl = component.registerForm.get('email');
    emailControl?.setValue('test@example.com');
    // Just verify it doesn't throw error
    component.onEmailBlur();
    expect(component.emailError).toBe('');
  });

  // Test: onEmailBlur with invalid format should not check database
  it('onEmailBlur with invalid format should not check database', () => {
    const emailControl = component.registerForm.get('email');
    emailControl?.setValue('invalid');
    component.onEmailBlur();
    // Should not throw, just return early
    expect(component.emailError).toBe('');
  });

  // Test: onPhoneBlur with valid format should check database
  it('onPhoneBlur with valid format should check database', () => {
    const phoneControl = component.registerForm.get('phone');
    phoneControl?.setValue('9876543210');
    // Just verify it doesn't throw error
    component.onPhoneBlur();
    expect(component.phoneError).toBe('');
  });

  // Test: onPhoneBlur with invalid format should not check database
  it('onPhoneBlur with invalid format should not check database', () => {
    const phoneControl = component.registerForm.get('phone');
    phoneControl?.setValue('123');
    component.onPhoneBlur();
    // Should not throw, just return early
    expect(component.phoneError).toBe('');
  });

  // Test: password should be invalid when too short
  it('password should be invalid when too short', () => {
    const password = component.registerForm.get('password');
    password?.setValue('Pa1!');
    expect(password?.hasError('strongPassword')).toBeTruthy();
  });

  // Test: username should be invalid when too long
 it('username should be invalid when too long', () => {
  const username = component.registerForm.get('username');

  username?.setValue('a'.repeat(31));
  username?.updateValueAndValidity();

  expect(username?.hasError('maxlength')).toBeTruthy();
});


  // Test: username should be valid at max length
  it('username should be valid at max length', () => {
  const username = component.registerForm.get('username');

  username?.setValue('a'.repeat(30));
  username?.updateValueAndValidity();

  expect(username?.valid).toBeTruthy();
});

  // Test: onSubmit with valid form should set isLoading
  it('onSubmit with valid form should set isLoading', () => {
    component.registerForm.setValue({ 
      username: 'testuser', 
      email: 'test@example.com', 
      phone: '9876543210', 
      password: 'Password1!' 
    });
    component.onSubmit();
    expect(component.isLoading).toBe(true);
  });

  // Test: error getter should return error message
  it('error getter should return error message', () => {
    component.error = 'Test error';
    expect(component.error).toBe('Test error');
  });

  // Test: emailError getter should return emailError
  it('emailError getter should return emailError', () => {
    component.emailError = 'Email error';
    expect(component.emailError).toBe('Email error');
  });

  // Test: phoneError getter should return phoneError
  it('phoneError getter should return phoneError', () => {
    component.phoneError = 'Phone error';
    expect(component.phoneError).toBe('Phone error');
  });

  // Test: isLoading getter should return isLoading
  it('isLoading getter should return isLoading', () => {
    component.isLoading = true;
    expect(component.isLoading).toBe(true);
  });

  // Test: phone should be invalid when starts with 0
  it('phone should be invalid when starts with 0', () => {
    const phone = component.registerForm.get('phone');
    phone?.setValue('0123456789');
    expect(phone?.invalid).toBeTruthy();
  });

  // Test: phone should be invalid when has less than 10 digits
  it('phone should be invalid when has less than 10 digits', () => {
    const phone = component.registerForm.get('phone');
    phone?.setValue('987654321');
    expect(phone?.invalid).toBeTruthy();
  });

  // Test: phone should be invalid when has more than 10 digits
  it('phone should be invalid when has more than 10 digits', () => {
    const phone = component.registerForm.get('phone');
    phone?.setValue('98765432101');
    expect(phone?.invalid).toBeTruthy();
  });

  // Test: onEmailBlur with empty value should return early
  it('onEmailBlur with empty value should return early', () => {
    const emailControl = component.registerForm.get('email');
    emailControl?.setValue('');
    component.onEmailBlur();
    expect(component.emailError).toBe('');
  });

  // Test: onEmailBlur with value that has errors should return early
  it('onEmailBlur with value that has errors should return early', () => {
    const emailControl = component.registerForm.get('email');
    emailControl?.setValue('invalid');
    emailControl?.setErrors({ email: true });
    component.onEmailBlur();
    expect(component.emailError).toBe('');
  });

  // Test: onPhoneBlur with empty value should return early
  it('onPhoneBlur with empty value should return early', () => {
    const phoneControl = component.registerForm.get('phone');
    phoneControl?.setValue('');
    component.onPhoneBlur();
    expect(component.phoneError).toBe('');
  });

  // Test: onPhoneBlur with value that has errors should return early
  it('onPhoneBlur with value that has errors should return early', () => {
    const phoneControl = component.registerForm.get('phone');
    phoneControl?.setValue('123');
    phoneControl?.setErrors({ pattern: true });
    component.onPhoneBlur();
    expect(component.phoneError).toBe('');
  });

  // Test: onSubmit with invalid form should not call service
  it('onSubmit with invalid form should not call service', () => {
    component.registerForm.get('username')?.setValue('');
    component.registerForm.get('email')?.setValue('');
    component.registerForm.get('phone')?.setValue('');
    component.registerForm.get('password')?.setValue('');
    const registerSpy = vi.fn();
    component['authService'].register = registerSpy;
    component.onSubmit();
    expect(registerSpy).not.toHaveBeenCalled();
  });

  // Test: onSubmit with valid form should call authService.register
  it('onSubmit with valid form should call authService.register', () => {
    component.registerForm.get('username')?.setValue('testuser');
    component.registerForm.get('email')?.setValue('test@example.com');
    component.registerForm.get('phone')?.setValue('9876543210');
    component.registerForm.get('password')?.setValue('Password1@');
    const registerSpy = vi.fn().mockReturnValue({ subscribe: () => {} });
    component['authService'].register = registerSpy;
    component.onSubmit();
    expect(registerSpy).toHaveBeenCalledWith('testuser', 'test@example.com', '9876543210', 'Password1@');
  });

  it('should navigate to /todos on successful registration', () => {
  const navigateSpy = vi.spyOn(component['router'], 'navigate');

  vi.spyOn(component['authService'], 'register').mockReturnValue(
    of({
      message: 'Registration successful',
      token: 'fake-token',
      user: {
        id: 1,
        email: 'test@example.com',
        username: 'testuser',
        phone: '9876543210'
      }
    })
  );

  component.registerForm.setValue({
    username: 'testuser',
    email: 'test@example.com',
    phone: '9876543210',
    password: 'Password1!'
  });

  component.onSubmit();

  expect(navigateSpy).toHaveBeenCalledWith(['/todos']);
});


it('should show phone error when phone already exists', () => {
  vi.spyOn(component['authService'], 'register').mockReturnValue(
    throwError(() => ({
      status: 400,
      error: { error: 'Phone already exists' }
    }))
  );

  component.registerForm.setValue({
    username: 'testuser',
    email: 'test@example.com',
    phone: '9876543210',
    password: 'Password1!'
  });

  component.onSubmit();

  expect(component.phoneError).toBe('Phone number already registered');
  expect(component.registerForm.get('phone')?.hasError('custom')).toBe(true);
  expect(component.isLoading).toBe(false);
});


it('should show email error when email already exists', () => {
  vi.spyOn(component['authService'], 'register').mockReturnValue(
    throwError(() => ({
      status: 400,
      error: { error: 'Email already exists' }
    }))
  );

  component.registerForm.setValue({
    username: 'testuser',
    email: 'test@example.com',
    phone: '9876543210',
    password: 'Password1!'
  });

  component.onSubmit();

  expect(component.emailError).toBe('Email already registered');
  expect(component.registerForm.get('email')?.hasError('custom')).toBe(true);
});

it('should set generic error for unknown registration error', () => {
  vi.spyOn(component['authService'], 'register').mockReturnValue(
    throwError(() => ({
      error: { error: 'Unexpected error' }
    }))
  );

  component.registerForm.setValue({
    username: 'testuser',
    email: 'test@example.com',
    phone: '9876543210',
    password: 'Password1!'
  });

  component.onSubmit();

  expect(component.error).toBe('Unexpected error');
});

it('should set generic error on registration failure', () => {
  vi.spyOn(component['authService'], 'register')
    .mockReturnValue(
      throwError(() => ({ error: { error: 'Unexpected error' } }))
    );

  component.registerForm.setValue({
    username: 'user',
    email: 'test@example.com',
    phone: '9876543210',
    password: 'Password1!'
  });

  component.onSubmit();

  expect(component.error).toContain('Unexpected error');
});

it('should handle onEmailBlur when email exists in database', () => {
  vi.spyOn(component['authService'], 'checkEmailExists')
    .mockReturnValue(of({ exists: true }));

  component.registerForm.get('email')?.setValue('existing@example.com');
  component.onEmailBlur();

  expect(component.emailError).toBe('Email already registered');
  expect(component.registerForm.get('email')?.hasError('custom')).toBe(true);
});

it('should handle onEmailBlur when email does not exist in database', () => {
  vi.spyOn(component['authService'], 'checkEmailExists')
    .mockReturnValue(of({ exists: false }));

  component.registerForm.get('email')?.setValue('new@example.com');
  component.onEmailBlur();

  expect(component.emailError).toBe('');
  expect(component.registerForm.get('email')?.valid).toBe(true);
});

it('should handle onPhoneBlur when phone exists in database', () => {
  vi.spyOn(component['authService'], 'checkPhoneExists')
    .mockReturnValue(of({ exists: true }));

  component.registerForm.get('phone')?.setValue('9876543210');
  component.onPhoneBlur();

  expect(component.phoneError).toBe('Phone number already registered');
  expect(component.registerForm.get('phone')?.hasError('custom')).toBe(true);
});

it('should handle onPhoneBlur when phone does not exist in database', () => {
  vi.spyOn(component['authService'], 'checkPhoneExists')
    .mockReturnValue(of({ exists: false }));

  component.registerForm.get('phone')?.setValue('9876543210');
  component.onPhoneBlur();

  expect(component.phoneError).toBe('');
  expect(component.registerForm.get('phone')?.valid).toBe(true);
});

it('should handle network error in onEmailBlur gracefully', () => {
  vi.spyOn(component['authService'], 'checkEmailExists')
    .mockReturnValue(throwError(() => new Error('Network error')));

  component.registerForm.get('email')?.setValue('test@example.com');
  component.onEmailBlur();

  // Should not throw error, just ignore network errors
  expect(component.emailError).toBe('');
});

it('should handle network error in onPhoneBlur gracefully', () => {
  vi.spyOn(component['authService'], 'checkPhoneExists')
    .mockReturnValue(throwError(() => new Error('Network error')));

  component.registerForm.get('phone')?.setValue('9876543210');
  component.onPhoneBlur();

  // Should not throw error, just ignore network errors
  expect(component.phoneError).toBe('');
});

it('should handle onEmailBlur when email has validation errors', () => {
  component.registerForm.get('email')?.setValue('invalid');
  component.registerForm.get('email')?.setErrors({ email: true });

  component.onEmailBlur();

  expect(component.emailError).toBe('');
});

it('should handle onPhoneBlur when phone has validation errors', () => {
  component.registerForm.get('phone')?.setValue('123');
  component.registerForm.get('phone')?.setErrors({ pattern: true });

  component.onPhoneBlur();

  expect(component.phoneError).toBe('');
});

it('should handle onSubmit with network error', () => {
  vi.spyOn(component['authService'], 'register')
    .mockReturnValue(throwError(() => ({ error: { error: 'Network error' } })));

  component.registerForm.setValue({
    username: 'testuser',
    email: 'test@example.com',
    phone: '9876543210',
    password: 'Password1!'
  });

  component.onSubmit();

  expect(component.error).toBe('Network error');
  expect(component.isLoading).toBe(false);
});

it('should handle onSubmit with server error response', () => {
  vi.spyOn(component['authService'], 'register')
    .mockReturnValue(throwError(() => ({ 
      status: 500, 
      error: { error: 'Internal server error' } 
    })));

  component.registerForm.setValue({
    username: 'testuser',
    email: 'test@example.com',
    phone: '9876543210',
    password: 'Password1!'
  });

  component.onSubmit();

  expect(component.error).toBe('Internal server error');
  expect(component.isLoading).toBe(false);
});

it('should handle onSubmit with array of errors', () => {
  vi.spyOn(component['authService'], 'register')
    .mockReturnValue(throwError(() => ({ 
      error: { errors: [{ msg: 'First error' }, { msg: 'Second error' }] } 
    })));

  component.registerForm.setValue({
    username: 'testuser',
    email: 'test@example.com',
    phone: '9876543210',
    password: 'Password1!'
  });

  component.onSubmit();

  expect(component.error).toBe('First error');
  expect(component.isLoading).toBe(false);
});

it('should handle onSubmit with empty error response', () => {
  vi.spyOn(component['authService'], 'register')
    .mockReturnValue(throwError(() => ({ error: {} })));

  component.registerForm.setValue({
    username: 'testuser',
    email: 'test@example.com',
    phone: '9876543210',
    password: 'Password1!'
  });

  component.onSubmit();

  expect(component.error).toBe('Registration failed. Please try again.');
  expect(component.isLoading).toBe(false);
});

it('should handle onPhoneBlur when phone has custom error and user types', () => {
  vi.spyOn(component['authService'], 'checkPhoneExists')
    .mockReturnValue(of({ exists: false }));

  component.registerForm.get('phone')?.setErrors({ custom: true });
  component.phoneError = 'Phone already exists';

  component.registerForm.get('phone')?.setValue('9876543210');
  component.onPhoneBlur();

  expect(component.phoneError).toBe('');
  expect(component.registerForm.get('phone')?.errors).toBeNull();
});

it('should handle onPhoneBlur when phone format is invalid', () => {
  component.registerForm.get('phone')?.setValue('12345');
  component.onPhoneBlur();

  // Should not check database for invalid format
  expect(component.phoneError).toBe('');
});

it('should handle onPhoneBlur when phone has existing errors', () => {
  component.registerForm.get('phone')?.setErrors({ required: true });
  component.registerForm.get('phone')?.setValue('9876543210');
  component.onPhoneBlur();

  // Should not check database when there are existing errors
  expect(component.phoneError).toBe('');
});

it('should handle onPhoneBlur success response with existing custom error', () => {
  vi.spyOn(component['authService'], 'checkPhoneExists')
    .mockReturnValue(of({ exists: false }));

  component.registerForm.get('phone')?.setErrors({ custom: true });
  component.registerForm.get('phone')?.setValue('9876543210');
  component.onPhoneBlur();

  expect(component.phoneError).toBe('');
  expect(component.registerForm.get('phone')?.errors).toBeNull();
});

it('should handle onPhoneBlur success response with empty value after clearing custom error', () => {
  vi.spyOn(component['authService'], 'checkPhoneExists')
    .mockReturnValue(of({ exists: false }));

  component.registerForm.get('phone')?.setErrors({ custom: true });
  component.registerForm.get('phone')?.setValue('');
  component.onPhoneBlur();

  expect(component.phoneError).toBe('');
  expect(component.registerForm.get('phone')?.errors).toEqual({ required: true });
});

it('should render email and phone error sections', () => {
  component.emailError = 'Email exists';
  component.phoneError = 'Phone exists';

  component.registerForm.get('email')?.setErrors({ custom: true });
  component.registerForm.get('phone')?.setErrors({ custom: true });

  component.registerForm.get('email')?.markAsTouched();
  component.registerForm.get('phone')?.markAsTouched();

  fixture.detectChanges();

  const compiled = fixture.nativeElement as HTMLElement;

  expect(compiled.textContent).toContain('Email exists');
  expect(compiled.textContent).toContain('Phone exists');
});

it('should render registration error blocks and button text', () => {
  component.emailError = 'Email already registered';
  component.phoneError = 'Phone already registered';
  component.isLoading = true;

  component.registerForm.get('email')?.setErrors({ custom: true });
  component.registerForm.get('phone')?.setErrors({ custom: true });

  component.registerForm.get('email')?.markAsTouched();
  component.registerForm.get('phone')?.markAsTouched();

  fixture.detectChanges();

  const compiled = fixture.nativeElement as HTMLElement;
  expect(compiled.textContent).toContain('Email already registered');
  expect(compiled.textContent).toContain('Phone already registered');
  expect(compiled.textContent).toContain('Registering');
});

it('should render global error message after submit failure', () => {
  // Arrange: mock backend error
  vi.spyOn(component['authService'], 'register').mockReturnValue(
    throwError(() => ({ error: { error: 'Registration failed' } }))
  );

  // Make form valid
  component.registerForm.setValue({
    username: 'testuser',
    email: 'test@example.com',
    phone: '9876543210',
    password: 'Password1!'
  });

  // Act
  component.onSubmit();
  fixture.detectChanges();

  // Assert: error block exists
  const compiled = fixture.nativeElement as HTMLElement;
  const errorEl = compiled.querySelector('.error');

  expect(errorEl).not.toBeNull();
});



it('should disable submit button while loading', () => {
  // Arrange: make register call pending
  const pending$ = new Subject<any>();
  vi.spyOn(component['authService'], 'register').mockReturnValue(pending$);

  component.registerForm.setValue({
    username: 'testuser',
    email: 'test@example.com',
    phone: '9876543210',
    password: 'Password1!'
  });

  // Act
  component.onSubmit();
  fixture.detectChanges();

  // Assert
  const compiled = fixture.nativeElement as HTMLElement;
  const button = compiled.querySelector('button[type="submit"]') as HTMLButtonElement;

  expect(button.disabled).toBe(true);
});


it('should enable submit button when not loading', () => {
  component.isLoading = false;

  fixture.detectChanges();

  const compiled = fixture.nativeElement as HTMLElement;
  const submitBtn = compiled.querySelector('button[type="submit"]') as HTMLButtonElement;

  expect(submitBtn.disabled).toBe(false);
});

it('should display inline email error message when emailError is set', () => {
  component.emailError = 'Email already exists';
  component.registerForm.get('email')?.setErrors({ custom: true });
  component.registerForm.get('email')?.markAsTouched();

  fixture.detectChanges();

  const compiled = fixture.nativeElement as HTMLElement;
  const errorBlock = compiled.querySelector('.error-message');

  expect(errorBlock).not.toBeNull();
});

it('should set password-related error on registration failure', () => {
  vi.spyOn(component['authService'], 'register').mockReturnValue(
    throwError(() => ({
      error: { error: 'Incorrect password' }
    }))
  );

  component.registerForm.setValue({
    username: 'testuser',
    email: 'test@example.com',
    phone: '9876543210',
    password: 'Password1!'
  });

  component.onSubmit();

  expect(component.error).toContain('password');
  expect(component.isLoading).toBe(false);
});

it('should reset form fields using resetForm', () => {
  component.registerForm.patchValue({
    username: 'temp',
    email: 'temp@test.com',
    phone: '9876543210',
    password: 'Password1!'
  });

  // call the method directly
  (component as any).resetForm();

  expect(component.registerForm.value.username).toBeNull();
  expect(component.registerForm.value.email).toBeNull();
  expect(component.registerForm.value.phone).toBeNull();
  expect(component.registerForm.value.password).toBeNull();

  // also resets state flags
  expect(component.isLoading).toBe(false);
  expect(component.error).toBe('');
});
});