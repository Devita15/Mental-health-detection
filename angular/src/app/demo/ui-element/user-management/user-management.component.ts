import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import * as $ from 'jquery';
import { HttpHeaders } from '@angular/common/http';
import Swal from 'sweetalert2';
import { AuthService } from 'src/app/services/auth.service';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
interface User {
  password:string;
  name: string;
  email: string;
  mo_no: string;
}

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [SharedModule, RouterModule, FormsModule, ReactiveFormsModule],
  templateUrl: './user-management.component.html',
  styleUrls: ['./user-management.component.scss'],
})
export class UserManagementComponent  implements OnInit {
  password:string='';
  name: string = '';
  email: string = '';
  mo_no: string = '';
  profile_picture: File | null = null;
  profile_picture_url: string | null = null;
  currentUserRole: string = '';
  currentUserBranch: string = '';
  userRole!: string;
  profileData: any = null;
  branches: any[] = [];
  successMessage: string = '';
  selectedBranch: string = '';
  currentUserId:any=null;

  constructor(private router: Router, private http: HttpClient, private authService: AuthService) {}

  
  ngOnInit() {
    this.currentUserRole = this.authService.getUserRole()[0];
    this.currentUserBranch = this.authService.currentUserValue.branch;
    this.currentUserId=this.authService.currentUserValue.id;
    console.log("currentUserId",this.currentUserId)
  
  }


  clearFile() {
    this.profile_picture = null;
    this.profile_picture_url = null;
    const input: HTMLInputElement = document.getElementById('profile_picture') as HTMLInputElement;
    if (input) {
      input.value = '';
    }
  }
  onSubmit() {
    // Validate required fields
    if (!this.email || !this.password || !this.mo_no) {
      Swal.fire({
        icon: 'error',
        title: 'Validation Error',
        text: 'Email, password, and mobile number are required.',
        confirmButtonText: 'OK',
      });
      return;
    }
  
    const user: User = {
      password: this.password,
      name: this.name || 'Unknown', // Default name if not provided
      email: this.email,
      mo_no: this.mo_no,
    };
  
    const formData = new FormData();
    Object.entries(user).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        formData.append(key, value.toString());
      }
    });
  
    this.http.post('http://localhost:3000/api/auth/register', formData).subscribe({
      next: (response: any) => {
        Swal.fire({
          icon: 'success',
          title: 'Registration Successful',
          text: response.message,
          confirmButtonText: 'OK',
        }).then(() => {
          this.router.navigate(['/manage_users']);
        });
      },
      error: (error: any) => {
        if (error.status === 400) {
          Swal.fire({
            icon: 'error',
            title: 'Registration Failed',
            text: error.error.message || 'Validation error occurred.',
            confirmButtonText: 'OK',
          });
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'An unexpected error occurred. Please try again.',
            confirmButtonText: 'OK',
          });
        }
      },
    });
  }
  
  
}