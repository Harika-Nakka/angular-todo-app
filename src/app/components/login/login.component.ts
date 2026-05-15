import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router, NavigationStart } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { CustomValidators } from '../../validators/custom-validators';
import { RouterModule } from '@angular/router';

import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  loginForm: FormGroup;
  error = '';
  emailError = '';
  isLoading = false; //show spinner / disable button

  constructor(
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    this.loginForm = new FormGroup({
      email: new FormControl('', [ //'' is default value, then array of validators
        Validators.required,
        Validators.email,
        CustomValidators.emailComDomain()
      ]),
      password: new FormControl('', [Validators.required, Validators.minLength(6)])
    });

    // Reset fields on every navigation to login-->clears old email/passwords
    this.router.events?.subscribe(event => {
      if (event instanceof NavigationStart && event.url.startsWith('/login')) {
        this.resetForm();
      }
    });
  }

  ngOnInit(): void { //called when component loads first time 
    this.resetForm(); //clears old email/passwords
  }

  get email() { return this.loginForm.get('email'); }
  get password() { return this.loginForm.get('password'); }

  // Check if email exists on blur
  onEmailBlur(): void {
    const emailControl = this.loginForm.get('email');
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
    const emailRegex = /^[^\s@]+@[^\s@]+\.com$/;
    if (!emailRegex.test(emailValue)) {
      // Format is invalid - don't check database yet
      return;
    }
    
    // Format is valid - now check if email exists in database
    if (!emailControl?.errors) {
      this.authService.checkEmailExists(emailValue).subscribe({
        next: (res) => {
          if (!res.exists) {
            this.emailError = 'Email not registered';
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

  private resetForm(): void {
    this.loginForm.reset();
    this.error = '';
    this.emailError = '';
    this.isLoading = false;
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.error = '';
    this.emailError = '';

    this.authService.login(this.loginForm.value.email, this.loginForm.value.password).subscribe({
      next: () => {
        this.router.navigate(['/todos']);
      },
      error: (err) => {
        this.isLoading = false;
        const errorMsg = err.error?.error || 'Login failed. Please try again.';
        
        // Show email not registered as inline error
        if (errorMsg.toLowerCase().includes('not registered') || errorMsg.toLowerCase().includes('not found')) {
          this.emailError = 'Email not registered';
          this.loginForm.get('email')?.setErrors({ custom: true });
        } else if (errorMsg.toLowerCase().includes('password') || errorMsg.toLowerCase().includes('incorrect')) {
          this.error = 'Incorrect password';
        } else {
          this.error = errorMsg;
        }
        // Reset password field for security
        this.loginForm.get('password')?.reset();
        this.cdr.markForCheck();
      }
    });
  }
}