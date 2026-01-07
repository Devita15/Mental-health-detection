import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [FormsModule,CommonModule],
  templateUrl: './change-password.component.html',
  styleUrl: './change-password.component.scss'
})
export class ChangePasswordComponent {
  
  passwordError: string = '';
  constructor(private http: HttpClient,private router: Router,) {}
  showCurrentPassword: boolean = false;
  showNewPassword: boolean = false;
  showConfirmPassword: boolean = false;
  // Toggle functions
  toggleCurrentPassword() {
    this.showCurrentPassword = !this.showCurrentPassword;
  }

  toggleNewPassword() {
    this.showNewPassword = !this.showNewPassword;
  }

  toggleConfirmPassword() {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  onChangePassword(form: NgForm) {
    if (form.invalid) {
      this.passwordError = 'All fields are required';
      return;
    }
    
    const currentPassword = form.value.current_password;
    const newPassword = form.value.new_password;
    const confirmPassword = form.value.confirm_password;
  
    if (newPassword !== confirmPassword) {
      this.passwordError = 'New passwords do not match';
      return;
    }
  
    const payload = { currentPassword, newPassword };
  
    const token = localStorage.getItem('token');  // Make sure token is stored here
    if (!token) {
      this.passwordError = 'User not authenticated';
      return;
    }
  
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}` 
      
    });

    this.http.post('http://localhost:3000/change-password', payload, { headers })
      .subscribe(
        (response: any) => {
          if (response.message) {
            alert(response.message); // Success message
          }
        },
        (error: { error: { error: string; }; }) => {
          this.passwordError = error.error ? error.error.error : 'Failed to update password';
        }
      );
  }

  openChangePasswordModal() {
    this.router.navigate(['/password']);
  }
  openProfile(){
    this.router.navigate(['/profile']);
  }
}
