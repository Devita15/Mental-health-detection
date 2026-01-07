// src/app/guards/admin.guard.ts

import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/auth.service'; // Adjust the path as needed

@Injectable({
  providedIn: 'root'
})
export class AdminGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(): boolean {
    const userRole = this.authService.getUserRole(); 

    if (userRole === 'Admin') {
      return true;
    } else {
      this.router.navigate(['/access-denied']); 
      return false;
    }
  }
}
