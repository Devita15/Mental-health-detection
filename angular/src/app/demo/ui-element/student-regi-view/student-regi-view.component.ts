import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { ActivatedRoute, Router } from '@angular/router';

interface StudentData {
  date: Date;
  batch_code: string;
  enquiry_no: number;
  branch: string;
  course_name: string;
  start_date: Date;
  time_slot_from: string;
  time_slot_to: string;
  first_name: string;
  middle_name: string;
  last_name: string;
  gender: string;
  date_of_birth: Date;
  passport_photo: string;
  qualification: string;
  percentage_in_10: number;
  percentage_in_12: number;
  percentage_in_degree: number;
  percentage_in_pg: number;
  college_name: string;
  address_for_correspondence: string;
  native_city: string;
  mobile_no: string;
  alt_no: string;
  email_id: string;
  aadhar_pan_no: string;
  tel_no: string;
  referred_by: string;
}

interface BookIssue {
  title: string;
  issue_id: number; 
  registration_no: string; 
  book_id: number;
  issue_by: string; 
  date_of_issue: Date; 
  date_of_expiry: Date;
  fine: number;
  status: string; 
}

interface Batch {
  batch_id :number;
  batch_code: string;
  course_name: string;
  start_date: Date;
  time_slot_from: string;
  time_slot_to: string;
  branch: string;
  teacher_name: string;
}
interface AttendanceRecord {
  id: number;
  batch_id: number;
  student_id: number;
  date: string;
  status: string;
  first_name: string;
  middle_name: string;
  last_name: string;
  course_name:string;
}
interface FeesPayment {
  payment_id: number;
  fee_id: number;
  payment_date: string;
  amount: number;
  description: string;
  status: string;
  payment_method: string;
  transaction_id: string;
  invoice_id: string;
  due_date: string;
  payment_category: string;
  registration_no: number;
  received_by: string;
  total_fees: number;
  fees_to_pay: number;
  first_name: string;
  middle_name: string;
  last_name: string;
}

@Component({
  selector: 'app-student-regi-view',
  standalone: true,
  imports: [FormsModule, CommonModule, ReactiveFormsModule, MatDialogModule, MatFormFieldModule,HttpClientModule],
  templateUrl: './student-regi-view.component.html',
  styleUrls: ['./student-regi-view.component.scss']
})
export class StudentRegiViewComponent implements OnInit {
  registration_no: string = '';
  batch_id:string='';
  studentData: StudentData | null = null; 
  batches: Batch[] = [];
  isLoading = true;
  isError = false;
  feesPayments: FeesPayment[] = [];
  bookIssues: BookIssue[] = [];
  selectedBatch: string | null = null;
  attendanceRecords: AttendanceRecord[] = [];
  activeSection: string = 'profile';
  currentStudentDetails: any;
  constructor(
    private router: Router, 
    private route: ActivatedRoute,
    private http: HttpClient
  ) {
    this.route.params.subscribe((params) => {
      this.registration_no = params['registration_no'];
      this.fetchStudentData();
    });
  }

  ngOnInit() {
    this.fetchStudentData(); 
  }

  toggleSection(section: string) {
    this.activeSection = this.activeSection === section ? '' : section;
  }
  getPassportPhotoUrl(photoPath: string): string {
    return `http://localhost:8099${photoPath}`;
  }
  
  fetchStudentData() {
    const apiUrl = `http://localhost:8099/api/students_registration/${this.registration_no}`;
  
    this.http.get<{ status: boolean; data: StudentData[] }>(apiUrl).subscribe(
      (response) => {
        if (response.status && response.data.length > 0) {
          this.studentData = response.data[0];
          this.fetchBookIssues();
          this.fetchBatches();
          this.fetchAttendanceRecords();
          this.fetchFeesPaymentDetails();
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
  fetchFeesPaymentDetails() {
    this.http.get<any>(`http://localhost:8099/api/student/${this.registration_no}/feespayment`).subscribe(
      (response) => {
        console.log('Passport Photo URL:', this.studentData?.passport_photo);

        if (response.status) {
          this.feesPayments = response.data;
          this.isLoading = false;
        } else {
          this.isError = true;
          this.isLoading = false;
        }
      },
      (error) => {
        console.error('Error fetching fees payment details:', error);
        this.isError = true;
        this.isLoading = false;
      }
    );
  }
  fetchAttendanceRecords(): void {
    if (this.selectedBatch) {
      const apiUrl = `http://localhost:8099/students/${this.registration_no}/attendance/${this.selectedBatch}`;
      
      console.log(`Fetching attendance records from: ${apiUrl}`); // Log the API URL being called
  
      this.http.get<{ status: boolean; data: AttendanceRecord[] }>(apiUrl).subscribe(
        (response) => {
          console.log('API Response:', response); 
  
          if (response.status) {
            this.attendanceRecords = response.data;
            console.log('Attendance records fetched successfully:', this.attendanceRecords); // Log successful data fetching
          } else {
            console.error('Failed to fetch attendance records, status false');
          }
        },
        (error) => {
          console.error('Error fetching attendance records:', error); // Log the error
        }
      );
    } else {
      console.warn('No batch selected, skipping attendance records fetch'); // Log when no batch is selected
    }
  }
  
  onBatchChange() {
    this.fetchAttendanceRecords();
  }
  fetchBatches(): void {
    const apiUrl = `http://localhost:6565/getBatchDetailsForStudent/${this.registration_no}`;
    
    this.http.get<{ status: boolean; data: Batch[] }>(apiUrl).subscribe(
      response => {
        if (response.status) {
          this.batches = response.data;
        } else {
          this.isError = true;
        }
      },
      error => {
        console.error('Error fetching batches:', error);
        this.isError = true;
      }
    );
  }
  
  fetchBookIssues() {
    const apiUrl = `http://localhost:8008/api/student/books/${this.registration_no}`;
    this.http.get<{ status: boolean; data: BookIssue[] }>(apiUrl).subscribe(
      (response) => {
        if (response.status && response.data.length > 0) {
          this.bookIssues = response.data;
        } else {
          this.isError = true;
        }
      },
      (error) => {
        console.error('Error fetching book issues:', error);
        this.isError = true;
      }
    );
  }

  fetchStudentFees() {
    const apiUrl = `http://localhost:8099/api/student/${this.registration_no}/fees`;
    this.http.get<{ status: boolean; data: any }>(apiUrl).subscribe(
      (response) => {
        if (response.status && response.data) {
          // Handle the fetched fees data
        } else {
          this.isError = true;
        }
      },
      (error) => {
        console.error('Error fetching student fees:', error);
        this.isError = true;
      }
    );
  }

  cancel() {
    this.router.navigate(['/student/registration']);
  }

  printPage() {
    window.print();
  }
}