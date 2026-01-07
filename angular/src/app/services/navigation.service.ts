import { Injectable } from '@angular/core';
import { NavigationItem, NavigationItems } from '../theme/layout/admin/navigation/navigation'; // Adjust import path
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class NavigationService {

  constructor(private authService: AuthService) { }

  // Retrieves filtered navigation items based on user roles
  getNavigationItems(): NavigationItem[] {
    const userRoles = this.authService.getUserRole(); // Ensure this returns string[]
    return this.filterNavigationItems(NavigationItems, userRoles);
  }

  // Filters navigation items based on roles
  private filterNavigationItems(items: NavigationItem[], roles: string[]): NavigationItem[] {
    return items
      .filter(item => this.hasAccess(item, roles)) // Filter items based on roles
      .map(item => ({
        ...item,
        children: item.children ? this.filterNavigationItems(item.children, roles) : [] // Apply filtering to children recursively
      }));
  }

  // Check if the user has access to this item based on roles
  private hasAccess(item: NavigationItem, roles: string[]): boolean {
    if (!item.roles) return true; // If no roles are specified, allow access
    return item.roles.some(role => roles.includes(role)); // Allow access if user has any role in the item's roles
  }
}
