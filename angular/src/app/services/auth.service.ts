import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Router } from '@angular/router';
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject: BehaviorSubject<any>;
  private userSubject = new BehaviorSubject<any>(null);
  public currentUser: Observable<any>;
  currentUser$: any;
  constructor(private http: HttpClient, private router: Router) {
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    this.userSubject.next(userData);
    this.currentUserSubject = new BehaviorSubject<any>(JSON.parse(localStorage.getItem('currentUser') || '{}'));
    this.currentUser = this.currentUserSubject.asObservable();
  }
  // Getter for current user value
  public get currentUserValue() {
    return this.currentUserSubject.value;
  }
  // Get Doctor ID (if available)
  public getDoctorId(): string | null {
    // Check if the current user has 'id' or 'mo_no' and return the appropriate one
    return this.currentUserValue?.id || this.currentUserValue?.mo_no || null;
   
  }
  login(username: string, password: string): Observable<any> {
    return this.http.post<any>('http://localhost:3000/login', { username, password })
      .pipe(map(user => {
        if (user && user.token) {
          console.log('User logged in:', user);
          
          localStorage.setItem('currentUser', JSON.stringify(user));
          this.currentUserSubject.next(user);
        }
        return user;
      }));
  }
  getUserRole(): string[] {
    const role = this.currentUserValue?.role;
    return role ? [role] : [];
  }
  getCurrentUser() {
    console.log('Current User:', this.currentUser);
    return this.currentUser;
  }
  logout(): void {
    localStorage.removeItem('currentUser');
    this.currentUserSubject.next({});
    this.router.navigate(['/auth/signin']).then(() => {
      window.location.reload();
    });
  }
  isLoggedIn(): boolean {
    return !!this.currentUserValue?.token;
  }
  getUser(): Observable<any> {
    return this.userSubject.asObservable();
  }
}
