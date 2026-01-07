import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { RouterModule, Router } from '@angular/router';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import Swal from 'sweetalert2';

interface AddBranchRequest {
  contact_number: string;
  branch_name: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  email: string;
  manager_name?: string;
  opening_date?: string;
}

@Component({
  selector: 'app-branches',
  standalone: true,
  imports: [SharedModule, RouterModule],
  templateUrl: './branches.component.html',
  styleUrls: ['./branches.component.scss'], // Fixed 'styleUrl' to 'styleUrls'
})
export class BranchesComponent implements OnInit {
  // User fields
  contact_number: string = '';
  branch_name: string = '';
  address: string = '';
  city: string = '';
  state: string = '';
  pincode: string = '';
  email: string = '';
  manager_name?: string;
  opening_date?: string;

  successMessage: string = '';

  constructor(private router: Router, private http: HttpClient) {}

  ngOnInit() {}

  AddUser() {
    this.router.navigate(['/manage_users']);
  }
  AddBranch(){
    this.router.navigate(['/addbranch'])
  }
  BranchList(){
    this.router.navigate(['/branchlist'])
  }

  // Submit the form data
  onSubmit() {
    const branchData: AddBranchRequest = {
      contact_number: this.contact_number,
      branch_name: this.branch_name,
      address: this.address,
      city: this.city,
      state: this.state,
      pincode: this.pincode,
      manager_name: this.manager_name,
      opening_date: this.opening_date,
      email: this.email,
    };
    console.log("Branch Data:", branchData);

    this.http.post('http://localhost:8099/api/branches/addbranches', branchData).subscribe({
      next: (response: any) => {
        if (response.message) {
          this.successMessage = response.message;
          Swal.fire({
            icon: 'success',
            title: 'Registration Successful',
            text: this.successMessage,
            confirmButtonText: 'OK',
          }).then(() => {
            this.router.navigate(['/branchlist']);
          });
        }
      },
      error: (error: any) => {
        console.error('Error response:', error); // Log error response
        if (error.status === 400 && error.error.error === 'Mobile number already exists') {
          Swal.fire({
            icon: 'error',
            title: 'Registration Failed',
            text: 'User already registered with this mobile number.',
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