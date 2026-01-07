import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser'; 
import Swal from 'sweetalert2';
interface Employee {
  id: number;
  branch: string;
  role: string;
  joining_date: string;
  designation: string;
  department: string;
  qualification: string;
  total_experience: string;
  name: string;
  gender: string;
  religion: string;
  blood_group: string;
  date_of_birth: string;
  mobile_no: string;
  email: string;
  present_address: string;
  permanent_address: string;
  profile_picture: string | null; 
  username: string;
  facebook: string;
  twitter: string;
  linkedin: string;
  skipped_bank_details: number;
  bank_name:string;
  holder_name:string;
  bank_branch:string;
  bank_address:string;
  ifsc_code:number;
  account_no :number;
}
@Component({
  selector: 'app-employee-detail',
  standalone: true,
  imports: [CommonModule,HttpClientModule],
  templateUrl: './employee-detail.component.html',
  styleUrls: ['./employee-detail.component.scss']
})
export class EmployeeDetailComponent implements OnInit {
cancel() {
throw new Error('Method not implemented.');
}

 
  employee: any = {};

  constructor(
    private route: ActivatedRoute,
    private http: HttpClient,
    private router: Router,
  ) { }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.fetchEmployeeDetails(id);
    }
  }
  fetchEmployeeDetails(id: string): void {
    this.http.get<Employee>(`http://localhost:8099/employees/${id}`).subscribe(
      (employee: Employee | null) => {
        this.employee = employee;
      },
      (error: any) => {
        console.error('Error fetching employee details:', error);
      }
    );
  }
  close(): void {
    Swal.fire({
      icon: 'info',
      title: 'Closing Form',
      text: 'Are you sure you want to close the form?',
      showCancelButton: true,
      confirmButtonText: 'Yes, close it!',
      cancelButtonText: 'No, keep it'
    }).then((result) => {
      if (result.isConfirmed) {
        this.router.navigate(['/employees']);
      }
    });
  }
  getprofile_pictureUrl(profilePicturePath: string): string {
    // Assuming your server runs at http://localhost:8055 and serves the images from /uploads
    return `http://localhost:8099${profilePicturePath}`;
  }
  
}
