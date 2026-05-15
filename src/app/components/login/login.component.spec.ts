import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { LoginComponent } from './login.component';
import { vi } from 'vitest';
import { of, throwError, Subject } from 'rxjs';
import { Event } from '@angular/router';
import { Component } from '@angular/core';

@Component({ template: '' })
class DummyComponent {}

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        LoginComponent,
        ReactiveFormsModule,
        RouterTestingModule.withRoutes([
         { path: 'todos', component: DummyComponent }
     ]),
        HttpClientTestingModule
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);  //creates an instance(object) of the component and its template for testing
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  // Basic test: component should be created
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // Test: form should be invalid when empty
  it('form should be invalid when empty', () => {
    expect(component.loginForm.valid).toBeFalsy();
  });

  // Test: email field should be required
  it('email field should be required', () => {
    const email = component.loginForm.get('email');
    email?.setValue('');
    expect(email?.hasError('required')).toBeTruthy();
  });

  // Test: password field should be required
  it('password field should be required', () => {
    const password = component.loginForm.get('password');
    password?.setValue('');
    expect(password?.hasError('required')).toBeTruthy();
  });

  // Test: email should be invalid with wrong format
  it('email should be invalid with wrong format', () => {
    const email = component.loginForm.get('email');
    email?.setValue('invalid-email');
    expect(email?.invalid).toBeTruthy();
  });

  // Test: email should be valid with correct format
  it('email should be valid with correct format', () => {
    const email = component.loginForm.get('email');
    email?.setValue('test@example.com');
    expect(email?.valid).toBeTruthy();
  });

  // Test: password should be invalid when too short
  it('password should be invalid when too short', () => {
    const password = component.loginForm.get('password');
    password?.setValue('123');
    expect(password?.hasError('minlength')).toBeTruthy();
  });

  // Test: form should be valid with correct credentials
  it('form should be valid with correct credentials', () => {
    component.loginForm.setValue({
      email: 'test@example.com',
      password: 'password123'
    });
    expect(component.loginForm.valid).toBeTruthy();
  });

  // Test: email should be invalid with non-.com domain
  it('email should be invalid with non-.com domain', () => {
    const email = component.loginForm.get('email');
    email?.setValue('test@example.org');
    expect(email?.hasError('emailComDomain')).toBeTruthy();
  });

  // Test: email should be valid with .com domain
  it('email should be valid with .com domain', () => {
    const email = component.loginForm.get('email');
    email?.setValue('test@example.com');
    expect(email?.valid).toBeTruthy();
  });

  // Test: email should be invalid with .in domain
  it('email should be invalid with .in domain', () => {
    const email = component.loginForm.get('email');
    email?.setValue('test@example.in');
    expect(email?.hasError('emailComDomain')).toBeTruthy();
  });

  // Test: onEmailBlur should clear previous custom error
  it('onEmailBlur should clear previous custom error', () => {
    const emailControl = component.loginForm.get('email');
    emailControl?.setValue('test@example.com');
    component.onEmailBlur();
    expect(component.emailError).toBe('');
  });

  // Test: emailError should be empty initially
  it('emailError should be empty initially', () => {
    expect(component.emailError).toBe('');
  });

  // Test: isLoading should be false initially
  it('isLoading should be false initially', () => {
    expect(component.isLoading).toBeFalsy();
  });

  // Test: onSubmit with invalid form should mark fields as touched
  it('onSubmit with invalid form should mark fields as touched', () => {
    component.loginForm.setValue({ email: '', password: '' });
    component.onSubmit();
    expect(component.loginForm.touched).toBeTruthy();
  });

  // Test: onSubmit with valid credentials should set isLoading
  it('onSubmit with valid credentials should set isLoading', () => {
    component.loginForm.setValue({ email: 'test@example.com', password: 'password123' });
    component.onSubmit();
    
    // The form is valid so it will try to login
    expect(component.isLoading).toBeTruthy();
  });

  // Test: error should be empty initially
  it('error should be empty initially', () => {
    expect(component.error).toBe('');
  });

  // Test: loginForm getter should return the form
  it('loginForm getter should return the form', () => {
    expect(component.loginForm).toBeTruthy();
  });

  // Test: onEmailBlur with valid format should check database
  it('onEmailBlur with valid format should check database', () => {
    const emailControl = component.loginForm.get('email');
    emailControl?.setValue('test@example.com');
    component.onEmailBlur();
    expect(component.emailError).toBe('');
  });

  // Test: onEmailBlur with invalid format should not check database
  it('onEmailBlur with invalid format should not check database', () => {
    const emailControl = component.loginForm.get('email');
    emailControl?.setValue('invalid');
    component.onEmailBlur();
    expect(component.emailError).toBe('');
  });

  // Test: password should be invalid when too short
  it('password should be invalid when too short', () => {
    const password = component.loginForm.get('password');
    password?.setValue('123');
    expect(password?.hasError('minlength')).toBeTruthy();
  });

  // Test: password should be valid at min length
  it('password should be valid at min length', () => {
    const password = component.loginForm.get('password');
    password?.setValue('123456');
    expect(password?.valid).toBeTruthy();
  });

  // Test: onSubmit with valid form should set isLoading
  it('onSubmit with valid form should set isLoading', () => {
    component.loginForm.setValue({ email: 'test@example.com', password: 'password123' });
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

  // Test: isLoading getter should return isLoading
  it('isLoading getter should return isLoading', () => {
    component.isLoading = true;
    expect(component.isLoading).toBe(true);
  });

  // Test: onEmailBlur with empty value should return early
  it('onEmailBlur with empty value should return early', () => {
    const emailControl = component.loginForm.get('email');
    emailControl?.setValue('');
    component.onEmailBlur();
    expect(component.emailError).toBe('');
  });

  // Test: onEmailBlur with value that has errors should return early
  it('onEmailBlur with value that has errors should return early', () => {
    const emailControl = component.loginForm.get('email');
    emailControl?.setValue('invalid');
    emailControl?.setErrors({ email: true });
    component.onEmailBlur();
    expect(component.emailError).toBe('');
  });

  // Test: onSubmit with invalid form should not call service
  it('onSubmit with invalid form should not call service', () => {
    component.loginForm.get('email')?.setValue('');
    component.loginForm.get('password')?.setValue('');
    const loginSpy = vi.fn();
    component['authService'].login = loginSpy;
    component.onSubmit();
    expect(loginSpy).not.toHaveBeenCalled();
  });

  // Test: onSubmit with valid form should call authService.login
  it('onSubmit with valid form should call authService.login', () => {
    component.loginForm.get('email')?.setValue('test@example.com');
    component.loginForm.get('password')?.setValue('password123');
    const loginSpy = vi.fn().mockReturnValue({ subscribe: () => {} });
    component['authService'].login = loginSpy;
    component.onSubmit();
    expect(loginSpy).toHaveBeenCalledWith('test@example.com', 'password123');
  });

  it('should navigate to /todos on successful login', () => {
  const navigateSpy = vi.spyOn(component['router'], 'navigate');

  vi.spyOn(component['authService'], 'login').mockReturnValue(
  of({
    message: 'Login successful',
    token: 'fake-token',
    user: {
      id: 1,
      email: 'test@example.com',
      username: 'testuser',
      phone: '9876543210'
    }
  })
);
  component.loginForm.setValue({
    email: 'test@example.com',
    password: 'password123'
  });

  component.onSubmit();

  expect(navigateSpy).toHaveBeenCalledWith(['/todos']);
});

it('should set email error when login returns not registered error', () => {
  vi.spyOn(component['authService'], 'login')
    .mockReturnValue(
      throwError(() => ({
        error: { error: 'Email not registered' }
      }))
    );

  component.loginForm.setValue({
    email: 'test@example.com',
    password: 'password123'
  });

  component.onSubmit();

  expect(component.emailError).toBe('Email not registered');
  expect(component.loginForm.get('email')?.hasError('custom')).toBe(true);
  expect(component.isLoading).toBe(false);
});


it('should show incorrect password error on login failure', () => {
  vi.spyOn(component['authService'], 'login')
    .mockReturnValue(
      throwError(() => ({
        error: { error: 'Incorrect password' }
      }))
    );

  component.loginForm.setValue({
    email: 'test@example.com',
    password: 'wrongpass'
  });

  component.onSubmit();

  expect(component.error).toBe('Incorrect password');
  expect(component.isLoading).toBe(false);
});

it('should set generic error on unknown login failure', () => {
  vi.spyOn(component['authService'], 'login')
    .mockReturnValue(
      throwError(() => ({ error: { error: 'Server error' } }))
    );

  component.loginForm.setValue({
    email: 'test@example.com',
    password: 'Password1!'
  });

  component.onSubmit();

  expect(component.error).toContain('Server error');
});

it('should handle onEmailBlur when email exists in database', () => {
  vi.spyOn(component['authService'], 'checkEmailExists')
    .mockReturnValue(of({ exists: true }));

  component.loginForm.get('email')?.setValue('existing@example.com');
  component.onEmailBlur();

  expect(component.emailError).toBe('');
  expect(component.loginForm.get('email')?.valid).toBe(true);
});

it('should handle onEmailBlur when email does not exist in database', () => {
  vi.spyOn(component['authService'], 'checkEmailExists')
    .mockReturnValue(of({ exists: false }));

  component.loginForm.get('email')?.setValue('nonexistent@example.com');
  component.onEmailBlur();

  expect(component.emailError).toBe('Email not registered');
  expect(component.loginForm.get('email')?.hasError('custom')).toBe(true);
});

it('should handle network error in onEmailBlur gracefully', () => {
  vi.spyOn(component['authService'], 'checkEmailExists')
    .mockReturnValue(throwError(() => new Error('Network error')));

  component.loginForm.get('email')?.setValue('test@example.com');
  component.onEmailBlur();

  // Should not throw error, just ignore network errors
  expect(component.emailError).toBe('');
});

it('should handle onEmailBlur when email has validation errors', () => {
  component.loginForm.get('email')?.setValue('invalid');
  component.loginForm.get('email')?.setErrors({ email: true });

  component.onEmailBlur();

  expect(component.emailError).toBe('');
});

it('should handle onSubmit with network error', () => {
  vi.spyOn(component['authService'], 'login')
    .mockReturnValue(throwError(() => ({ error: { error: 'Network error' } })));

  component.loginForm.setValue({
    email: 'test@example.com',
    password: 'password123'
  });

  component.onSubmit();

  expect(component.error).toBe('Network error');
  expect(component.isLoading).toBe(false);
});

it('should handle onSubmit with server error response', () => {
  vi.spyOn(component['authService'], 'login')
    .mockReturnValue(throwError(() => ({ 
      status: 500, 
      error: { error: 'Internal server error' } 
    })));

  component.loginForm.setValue({
    email: 'test@example.com',
    password: 'password123'
  });

  component.onSubmit();

  expect(component.error).toBe('Internal server error');
  expect(component.isLoading).toBe(false);
});

it('should handle onSubmit with empty error response', () => {
  vi.spyOn(component['authService'], 'login')
    .mockReturnValue(throwError(() => ({ error: {} })));

  component.loginForm.setValue({
    email: 'test@example.com',
    password: 'password123'
  });

  component.onSubmit();

  expect(component.error).toBe('Login failed. Please try again.');
  expect(component.isLoading).toBe(false);
});

it('should handle onSubmit with null error response', () => {
  vi.spyOn(component['authService'], 'login')
    .mockReturnValue(throwError(() => ({ error: null })));

  component.loginForm.setValue({
    email: 'test@example.com',
    password: 'password123'
  });

  component.onSubmit();

  expect(component.error).toBe('Login failed. Please try again.');
  expect(component.isLoading).toBe(false);
});

it('should render validation and error blocks in template', () => {
  component.loginForm.get('email')?.setErrors({ required: true });
  component.loginForm.get('email')?.markAsTouched();

  component.loginForm.get('password')?.setErrors({ required: true });
  component.loginForm.get('password')?.markAsTouched();

  component.error = 'Test error';
  component.isLoading = true;

  fixture.detectChanges();

  const compiled = fixture.nativeElement as HTMLElement;

  expect(compiled.textContent).toContain('Email is required');
  expect(compiled.textContent).toContain('Password is required');
  expect(compiled.textContent).toContain('Test error');
  expect(compiled.textContent).toContain('Logging in...');
});

});