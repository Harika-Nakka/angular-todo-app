//It decides:

//User is logged in → allow navigation
//User is not logged in → redirect to login

//AuthGuard protects Angular routes by checking authentication status before allowing navigation.”

import { Injectable } from '@angular/core';
//CanActivate is used to control access to routes
import { CanActivate, Router, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { AuthService } from './auth';

//Angular creates only one instance of this guard
//It is available throughout the app
@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
  //dependency injection of AuthService and Router
  //Angular automatically provides:

//AuthService → to check login status
//Router → to redirect user -->you did not manually create objects
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
    if (this.authService.isLoggedIn()) {
      return true;
    }
    return this.router.createUrlTree(['/login']);
  }
}