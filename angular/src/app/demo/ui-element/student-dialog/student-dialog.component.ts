import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { ActivatedRoute, Router } from '@angular/router';

// Define the interface for the expected student data
interface StudentData {
  first_name: string;
  middle_name: string;
  last_name: string;
  full_name: string;
  date_of_birth: string;
  mobile_no: string;
  email_id: string;
  address_for_correspondence: string;
  native_city: string;
  gender: string;
  pursuing: string;
  branch: string;
  graduate: string;
  passing_year: number;
  diploma_degree_pg: string;
  professional_skills: string;
  working_professional_it_or_non_it: string;
  name_of_college_or_company: string;
  software_technologies_known: string;
  course_interested_in?: string;
  how_did_you_hear_about_the_institute?: string;
  specific_questions?: string;
  academic_marks?: number;
}


@Component({
  selector: 'app-student-dialog',
  standalone: true,
  imports: [FormsModule, CommonModule, ReactiveFormsModule, MatDialogModule, MatFormFieldModule,HttpClientModule],
  templateUrl: './student-dialog.component.html',
  styleUrls: ['./student-dialog.component.scss'],
})
export class StudentDialogComponent implements OnInit {
  studentId: string = '';
  studentData: StudentData | null = null;
  isLoading = true;
  isError = false;

  constructor(
    private router: Router, 
    private route: ActivatedRoute,
    private http: HttpClient
  ) {}

  ngOnInit() {
    this.route.params.subscribe((params) => {
      this.studentId = params['id']; // Ensure this key matches your route configuration
      console.log('Student ID from route:', this.studentId);
      this.fetchStudentData();
    });
  }

  fetchStudentData() {
    if (!this.studentId) {
      console.error('Student ID is not defined');
      this.isError = true;
      this.isLoading = false;
      return;
    }
  
    const apiUrl = `http://localhost:8099/api/student_inquiry/${this.studentId}`;
    console.log('Fetching data from URL:', apiUrl);
  
    this.http.get<{ data: StudentData }>(apiUrl).subscribe(
      (response) => {
        console.log('API Response:', response);
        if (response.data) {
          this.studentData = response.data;
          this.isLoading = false;
        } else {
          this.isError = true;
          this.isLoading = false;
        }
      },
      (error) => {
        console.error('Error fetching student data:', error);
        this.isLoading = false;
        this.isError = true;
      }
    );
  }
  

  cancel() {
    this.router.navigate(['/Inquiry']);
  }

  printPage() {
    window.print();
  }
}
