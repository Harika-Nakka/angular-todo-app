import { Component, OnInit } from '@angular/core';
import { Router, NavigationStart } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { AuthService } from '../../services/auth';
import { CustomValidators } from '../../validators/custom-validators';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent implements OnInit {
  registerForm: FormGroup;
  error = '';
  emailError = '';
  phoneError = '';
  isLoading = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {
    this.registerForm = new FormGroup({
      username: new FormControl('', [Validators.required, Validators.minLength(3), Validators.maxLength(30), Validators.pattern(/^[A-Za-z_-]+$/)]),
      email: new FormControl('', [Validators.required, Validators.email, CustomValidators.emailComDomain()]),
      phone: new FormControl('', [Validators.required, Validators.pattern(/^[6-9][0-9]{9}$/)]),
      password: new FormControl('', [Validators.required, CustomValidators.strongPassword()])
    });

    // Reset fields on every navigation to register
    this.router.events?.subscribe(event => {
      if (event instanceof NavigationStart && event.url.startsWith('/register')) {
        this.resetForm();
      }
    });
  }

  ngOnInit(): void { //called when component loads first time
    this.resetForm();
  }

  get username() { return this.registerForm.get('username'); }
  get email() { return this.registerForm.get('email'); }
  get phone() { return this.registerForm.get('phone'); }
  get password() { return this.registerForm.get('password'); }

  // Check email on blur
  onEmailBlur(): void {
    const emailControl = this.registerForm.get('email');
    const emailValue = emailControl?.value;
    
    // Clear previous custom error when user starts typing again
    if (emailControl?.hasError('custom')) {
      this.emailError = '';
      emailControl.setErrors(null);
    }
    
    if (!emailValue) {
      return; // Let required validator handle empty
    }
    
    // First check if email format is valid
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailValue)) {
      // Format is invalid - don't check database yet
      return;
    }
    
    // Format is valid - now check if email already exists
    if (!emailControl?.errors) {
      this.authService.checkEmailExists(emailValue).subscribe({
        next: (res) => {
          if (res.exists) {
            this.emailError = 'Email already registered';
            emailControl.setErrors({ custom: true });
          } else {
            this.emailError = '';
            if (emailControl?.hasError('custom')) {
              emailControl.setErrors(null);
              // Recalculate validity
              if (!emailControl?.value) {
                emailControl?.setErrors({ required: true });
              }
            }
          }
        },
        error: () => {
          // Ignore network errors, let submit handle validation
        }
      });
    }
  }

  // Check phone on blur
  onPhoneBlur(): void {
    const phoneControl = this.registerForm.get('phone');
    const phoneValue = phoneControl?.value;
    
    // Clear previous custom error when user starts typing again
    if (phoneControl?.hasError('custom')) {
      this.phoneError = '';
      phoneControl.setErrors(null);
    }
    
    if (!phoneValue) {
      return; // Let required validator handle empty
    }
    
    // First check if phone format is valid (10 digits starting with 6-9)
    const phoneRegex = /^[6-9][0-9]{9}$/;
    if (!phoneRegex.test(phoneValue)) {
      // Format is invalid - don't check database yet
      return;
    }
    
    // Format is valid - now check if phone already exists
    if (!phoneControl?.errors) {
      this.authService.checkPhoneExists(phoneValue).subscribe({
        next: (res) => {
          if (res.exists) {
            this.phoneError = 'Phone number already registered';
            phoneControl.setErrors({ custom: true });
          } else {
            this.phoneError = '';
            if (phoneControl?.hasError('custom')) {
              phoneControl.setErrors(null);
              // Recalculate validity
              if (!phoneControl?.value) {
                phoneControl?.setErrors({ required: true });
              }
            }
          }
        },
        error: () => {
          // Ignore network errors, let submit handle validation
        }
      });
    }
  }

  private resetForm(): void {
    this.registerForm.reset();
    this.error = '';
    this.emailError = '';
    this.phoneError = '';
    this.isLoading = false;
  }

  onSubmit(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.error = '';
    this.emailError = '';
    this.phoneError = '';

    const { username, email, phone, password } = this.registerForm.value;

    this.authService.register(username, email, phone, password).subscribe({
      next: () => {
        this.router.navigate(['/todos']);
      },
      error: (err) => {
        this.isLoading = false;
        const errorMsg = err.error?.error || err.error?.errors?.[0]?.msg || 'Registration failed. Please try again.';
        
        // Check for duplicate phone or email and set inline errors
        if (errorMsg.toLowerCase().includes('phone') || (err.status === 400 && errorMsg.toLowerCase().includes('phone'))) {
          this.phoneError = 'Phone number already registered';
          this.registerForm.get('phone')?.setErrors({ custom: true });
        } else if (errorMsg.toLowerCase().includes('email') || (err.status === 400 && errorMsg.toLowerCase().includes('email'))) {
          this.emailError = 'Email already registered';
          this.registerForm.get('email')?.setErrors({ custom: true });
        } else {
          this.error = errorMsg;
        }
        // Reset password field for security
        this.registerForm.get('password')?.reset();
      }
    });
  }
}