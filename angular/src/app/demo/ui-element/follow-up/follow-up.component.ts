import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from 'src/app/services/auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-follow-up',
  standalone: true,
  imports: [CommonModule,ReactiveFormsModule],
  templateUrl: './follow-up.component.html',
  styleUrl: './follow-up.component.scss'
})
export class FollowUpComponent  implements OnInit {
  selectedEnquiryId!: number;
  enquiryDetails: any;
  followUpForm: FormGroup;
  constructor(
    private route: ActivatedRoute,
    private http: HttpClient,
    private fb: FormBuilder,
   
  ) {
    // Initialize the form group with default values and validation rules
    this.followUpForm = this.fb.group({
      follow_up_notes: ['', Validators.required],
      next_follow_up_date: ['', Validators.required],
      follow_up_date_time: ['', Validators.required],  // Add this field to the form group
      status: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    // Get the enquiryId from the route parameter
    this.route.params.subscribe(params => {
      const enquiryId = +params['enquiry_id'];  // Correct the parameter name to 'enquiry_id'
      
      if (!isNaN(enquiryId)) {
        this.selectedEnquiryId = enquiryId;
        this.viewEnquiryDetails(this.selectedEnquiryId);  // Fetch the enquiry details
      } else {
        console.error('Invalid Enquiry ID:', enquiryId);  // Log error if the ID is invalid
      }
  
      // Set today's date as the default value for follow_up_date_time (formatted for date input)
      const today = new Date();
      const formattedDate = today.toISOString().split('T')[0];  // Format it as YYYY-MM-DD
      
      // Patch the default date value to the followUpForm
      this.followUpForm.patchValue({
        follow_up_date_time: formattedDate,  // Set today's date for follow_up_date_time
      });
    });
  }
  
  
  // fetchUserDetails() {
  //   const token = localStorage.getItem('token');
  //   const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
  
  //   this.http.get<any>('http://localhost:3005/user/details', { headers }).subscribe(
  //     (response) => {
  //       this.enquiryForm.patchValue({
  //         branchName: response.branch,
  //         counsellor_name: response.counsellorName, // Match the form control
  //         counsellor_mo_no: response.counsellorMobileNo,
  //       });
  //     },
  //     (error) => {
  //       console.error('Error fetching user details:', error);
  //     }
  //   );
  // }
  viewEnquiryDetails(enquiryId: number): void {
    console.log('Enquiry ID:', enquiryId);  // Log the enquiryId to verify
    this.selectedEnquiryId = enquiryId;
    this.http.get<any>(`http://localhost:3005/enquiry/${enquiryId}/details`).subscribe(
      (response) => {
        this.enquiryDetails = response;
        console.log(this.enquiryDetails);  // Log the response for debugging
      },
      (error) => {
        console.error('Error fetching enquiry details:', error);
      }
    );
  }
  submitFollowUp(): void {
    console.log('Follow-up submission triggered');  // Debugging
  
    // Check if form is valid
    if (this.followUpForm.invalid) {
      console.log('Form is invalid');
      for (const control in this.followUpForm.controls) {
        if (this.followUpForm.controls[control].invalid) {
          console.log(`${control} is invalid`);
        }
      }
      return;
    }
  
    const token = localStorage.getItem('token');  // Retrieve token from localStorage
  
    if (!token) {
      console.error('No token found');
      Swal.fire('Error', 'Authentication failed. Please login again.', 'error');
      return;
    }
  
    // Prepare the payload with the enquiry ID
    const followUpData = {
      ...this.followUpForm.value,  // This will include the values of all fields in the form
      enquiry_id: this.selectedEnquiryId  // Include enquiry_id in the payload
    };
  
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
  
    this.http.post<any>('http://localhost:3005/followup', followUpData, { headers }).subscribe(
      (response) => {
        Swal.fire('Success', 'Follow-up added successfully', 'success');
        this.clearForm();  // Optionally clear the form after success
      },
      (error) => {
        console.error('Error Response:', error);  // Log the error response
        Swal.fire('Error', 'Failed to add follow-up. Please try again.', 'error');
      }
    );
  }
  

  clearForm(): void {
    this.followUpForm.reset();
  }
}

