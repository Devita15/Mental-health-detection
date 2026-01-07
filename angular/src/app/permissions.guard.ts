import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot } from '@angular/router';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class PermissionsGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(next: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    const requiredPermissions = next.data['requiredPermissions'];
    const userPermissions = this.authService.getUserPermissions();

    if (requiredPermissions.every((permission: string) => userPermissions.includes(permission))) {
      return true;
    } else {
      this.router.navigate(['unauthorized']);
      return false;
    }
  }
}
