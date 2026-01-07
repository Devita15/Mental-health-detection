import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AuthService } from './services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class RoleGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    const expectedRoles = route.data['roles'] as Array<string>;
    const userRoles = this.authService.getUserRole();

    console.log('Expected Roles:', expectedRoles);
    console.log('User Roles:', userRoles);

    const isLoggedIn = this.authService.isLoggedIn();
    console.log('Is Logged In:', isLoggedIn);

    if (isLoggedIn && userRoles.some(role => expectedRoles.includes(role))) {
      return true;
    } else {
      console.log('Redirecting to access-denied');
      this.router.navigate(['/access-denied']);
      return false;
    }
  }
}
