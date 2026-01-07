import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormGroup, FormBuilder, Validators } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { AuthService } from 'src/app/services/auth.service';
interface College {
  college_id: number;
  college_name: string;
}
@Component({
  selector: 'app-breadcrumb',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './breadcrumb.component.html',
  styleUrls: ['./breadcrumb.component.scss'],
})
export default class BreadcrumbComponent implements OnInit {
  colleges: College[] = [];  // Use the interface here
  newCollegeName: string = '';
  showAddCollegeForm = false;
  // filteredColleges = []; // Store filtered colleges based on search term
  filteredColleges: College[] = [];  // Filtered list based on search
  enquiryForm: FormGroup;
  searchQuery: string = ''; 
  followUpForm: FormGroup;
  selectedCollegeId: number | null = null;
  courses: any[] = []; 
  enquiries: any[] = [];
  followUps: any[] = [];
  selectedEnquiryId: number = 0;
  selectedEnquiry: any = null;
  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router,
    private authService: AuthService
  ) {
    this.enquiryForm = this.fb.group({
      branchName: ['', Validators.required],
      srlNo: [''],
      enquiryDate: [this.formatDate(new Date()), Validators.required],
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      dob: ['', Validators.required],
      mobileNo: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
      passingYear10th: [''],
      passingYear12th: [''],
      passingYearDegree: [''],
      passingYearPG: [''],
      courseInterested: ['', Validators.required],  // Make this a dropdown
      howDoYouKnow: [''],
      counsellorRemarks: [''],
      enquiryInterestLevel: ['Hot', Validators.required],
      enquiryStatus: ['Open', Validators.required],
      nextFollowUpDate: [''],
      nextFollowUpCounsellor: [''],
      counsellor_name: ['', Validators.required],
      counsellor_mo_no: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
      college_id: ['', Validators.required],  // Adding college_id to form
    });
    this.followUpForm = this.fb.group({
      follow_up_notes: ['', Validators.required],
      next_follow_up_date: ['', Validators.required],
      status: ['Open', Validators.required],
    });
  }
  ngOnInit(): void {
    this.fetchColleges();
    this.fetchUserDetails(); // Fetch user details to auto-fill branch name
    this.getNextSerialNumber();
    this.getEnquiries();
    this.getCourses(); 
  }
  fetchColleges() {
    this.http.get<any>('http://localhost:3005/colleges').subscribe(response => {
      this.colleges = response.colleges;
      this.filteredColleges = [...this.colleges];  // Initially, all colleges are available
    });
  }
  filterColleges() {
    if (this.searchQuery.trim() === '') {
      this.filteredColleges = [...this.colleges];  // Reset to all colleges when search is empty
    } else {
      this.filteredColleges = this.colleges.filter(college =>
        college.college_name.toLowerCase().includes(this.searchQuery.toLowerCase())
      );
    }
  }
  openAddCollegeModal() {
    this.showAddCollegeForm = true;
  }
  addCollege() {
    if (this.newCollegeName) {
      const token = localStorage.getItem('token');
      const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
      this.http.post<any>('http://localhost:3005/college', { college_name: this.newCollegeName }, { headers })
        .subscribe(response => {
          Swal.fire('Success', 'College added successfully', 'success');
          this.fetchColleges();  // Refresh the college list
          this.showAddCollegeForm = false;
          this.newCollegeName = ''; // Reset input field
        }, error => {
          Swal.fire('Error', 'Failed to add college', 'error');
        });
    }
  }
  getCourses() {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    this.http.get<any>('http://localhost:3007/courses', { headers }).subscribe(
      (response) => {
        this.courses = response;  // Assign the fetched courses to the courses array
      },
      (error) => {
        console.error('Error fetching courses:', error);
      }
    );
  }
  formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  fetchUserDetails() {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
  
    this.http.get<any>('http://localhost:3005/user/details', { headers }).subscribe(
      (response) => {
        this.enquiryForm.patchValue({
          branchName: response.branch,
          counsellor_name: response.counsellorName, // Match the form control
          counsellor_mo_no: response.counsellorMobileNo,
        });
      },
      (error) => {
        console.error('Error fetching user details:', error);
      }
    );
  }
  getNextSerialNumber() {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    this.http.get<any>('http://localhost:3005/enquiry/next-serial', { headers }).subscribe(
      (response) => {
        this.enquiryForm.patchValue({ srlNo: response.nextSerial });
      },
      (error) => {
        console.error('Error fetching next serial number:', error);
      }
    );
  }
  getEnquiries() {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    this.http.get<any>('http://localhost:3005/enquiries/all', { headers }).subscribe(
      (response) => {
        this.enquiries = response.enquiries;
      },
      (error) => {
        console.error('Error fetching enquiries:', error);
      }
    );
  }
  addEnquiry() {
    console.log('addEnquiry method triggered');  // Add this line for debugging
    if (this.enquiryForm.invalid) {
      console.log('Form is invalid');
      for (const control in this.enquiryForm.controls) {
        if (this.enquiryForm.controls[control].invalid) {
          console.log(`${control} is invalid`);
        }
      }
      return;
    }
    if (this.enquiryForm.invalid) return;
  
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    this.http.post<any>('http://localhost:3005/enquiry', this.enquiryForm.value, { headers }).subscribe(
      (response) => {
        Swal.fire('Success', 'Enquiry added successfully', 'success');
        this.getEnquiries();
        this.enquiryForm.patchValue({ srlNo: response.enquiry.srlNo });
      },
      (error) => {
        console.error('Error Response:', error); // Log the error response
        Swal.fire('Error', 'Failed to add enquiry', 'error');
      }
    );
  }
  viewEnquiryDetails(enquiryId: number) {
    // Set the selected enquiry ID before fetching details
    this.selectedEnquiryId = enquiryId;
  
    this.http.get<any>(`http://localhost:3005/enquiry/${enquiryId}/details`).subscribe(
      (response) => {
        this.selectedEnquiry = response.enquiry;
        this.followUps = response.followUps;
      },
      (error) => {
        Swal.fire('Error', 'Failed to fetch enquiry details', 'error');
      }
    );
  }
  addFollowUp() {
    if (this.followUpForm.invalid) return;
  
    // Ensure selectedEnquiryId is not 0 and is correctly set
    if (!this.selectedEnquiryId) {
      Swal.fire('Error', 'Enquiry ID is not set', 'error');
      return;
    }
  
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    const followUpData = { ...this.followUpForm.value, enquiry_id: this.selectedEnquiryId };
  
    this.http.post<any>('http://localhost:3005/followup', followUpData, { headers }).subscribe(
      (response) => {
        Swal.fire('Success', 'Follow-up added successfully', 'success');
        this.viewEnquiryDetails(this.selectedEnquiryId); // Refresh the follow-up list
      },
      (error) => {
        Swal.fire('Error', 'Failed to add follow-up', 'error');
      }
    );
  }
  
  openFollowUpModal(enquiryId: number) {
    this.selectedEnquiryId = enquiryId;
  }
}
