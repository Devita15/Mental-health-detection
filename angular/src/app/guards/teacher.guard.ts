// src/app/guards/teacher.guard.ts

import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/auth.service'; // Adjust the path as needed

@Injectable({
  providedIn: 'root'
})
export class TeacherGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(): boolean {
    const userRole = this.authService.getUserRole(); // Ensure this method is available in your AuthService

    if (userRole === 'Teacher') {
      return true;
    } else {
      this.router.navigate(['/access-denied']); // Redirect to an access denied page or any other page
      return false;
    }
  }
}
