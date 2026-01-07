import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FormsModule, FormGroup, FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import BreadcrumbComponent from '../breadcrumb/breadcrumb.component';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import Swal from 'sweetalert2';


@Component({
  selector: 'app-badge',
  standalone: true,
  imports: [
    FormsModule,
    HttpClientModule,
    CommonModule,
    ReactiveFormsModule,
    BreadcrumbComponent,
    RouterModule,
    MatDialogModule
  ],
  templateUrl: './badge.component.html',
  styleUrls: ['./badge.component.scss']
})
export class BadgeComponent implements OnInit {
  studentForm!: FormGroup;
  StudentArray: any[] = [];
  isResultLoaded = false;
  currentStudentID: number | null = null;
  editMode = false;
  courses: any[] = [];
  existingPassportPhotoUrl: string | null = null; 

  constructor(
    private http: HttpClient,
    private formBuilder: FormBuilder,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  // ngOnInit(): void {
  //   this.initializeForm();
  //   this.getAllCourses();
  //   this.getAllStudents_Registration();
  //   this.route.params.subscribe((params) => {
  //     const registration_no = params['registration_no'];
  //     if (registration_no) {
  //       this.currentStudentID = +registration_no;
  //       this.editMode = true;
  //       this.loadStudentData();
  //     } else {
  //       this.editMode = false;
  //     }
  //   });
  // }
  ngOnInit(): void {
    this.initializeForm();
    this.getAllCourses();
    this.route.params.subscribe(params => {
      const registration_no = params['registration_no'];
      if (registration_no) {
        this.currentStudentID = +registration_no;
        this.editMode = true;
        this.loadStudentData();
      }
    });
    this.studentForm.get('enquiry_no')?.valueChanges.subscribe(enquiryNo => {
      if (enquiryNo) {
        this.fetchStudentByInquiryId(+enquiryNo);
      }
    });
  }
  
  initializeForm(): void {
    this.studentForm = this.formBuilder.group({
      date: ['', Validators.required],
      batch_code: ['', Validators.required],
      enquiry_no: [''],
      branch: ['', Validators.required],
      course_name: ['', Validators.required],
      start_date: ['', Validators.required],
      time_slot_from: ['', Validators.required],
      time_slot_to: ['', Validators.required],
      first_name: ['', Validators.required],
      middle_name: [''],
      last_name: ['', Validators.required],
      gender: ['', Validators.required],
      date_of_birth: ['', Validators.required],
      passport_photo: [null],
      qualification: ['', Validators.required],
      percentage_in_10: ['', Validators.required],
      percentage_in_12: ['', Validators.required],
      percentage_in_degree: ['', Validators.required],
      percentage_in_pg: [''],
      college_name: ['', Validators.required],
      address_for_correspondence: ['', Validators.required],
      native_city: ['', Validators.required],
      mobile_no: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
      alt_no: [''],
      email_id: ['', [Validators.required, Validators.email]],
      aadhar_pan_no: ['', Validators.required],
      tel_no: [''],
      referred_by: ['']
    });
  }

  getAllCourses(): void {
    this.http.get('http://localhost:8099/courses').subscribe(
      (data: any) => {
        this.courses = data.data;
      },
      (error) => {
        console.error('Error fetching courses:', error);
      }
    );
  }
  
  loadStudentData(): void {
    if (this.currentStudentID) {
      this.http.get(`http://localhost:8099/api/students_registration/${this.currentStudentID}`).subscribe(
        (resultData: any) => {
          if (resultData.status) {
            const studentData = resultData.data[0];
            console.log('Student Data:', studentData);  // Debugging line

            // Format the date to 'YYYY-MM-DD' if necessary
            const formattedDate = this.formatDate(studentData.date);
            this.studentForm.patchValue({
              date: formattedDate,
              batch_code: studentData.batch_code,
              enquiry_no: studentData.enquiry_no,
              branch: studentData.branch,
              course_name: studentData.course_name,  // Ensure course_name is included
              start_date: this.formatDate(studentData.start_date),
              time_slot_from: studentData.time_slot_from,
              time_slot_to: studentData.time_slot_to,
              first_name: studentData.first_name,
              middle_name: studentData.middle_name,
              last_name: studentData.last_name,
              gender: studentData.gender,
              date_of_birth: this.formatDate(studentData.date_of_birth),
              qualification: studentData.qualification,
              percentage_in_10: studentData.percentage_in_10,
              percentage_in_12: studentData.percentage_in_12,
              percentage_in_degree: studentData.percentage_in_degree,
              percentage_in_pg: studentData.percentage_in_pg,
              college_name: studentData.college_name,
              address_for_correspondence: studentData.address_for_correspondence,
              native_city: studentData.native_city,
              mobile_no: studentData.mobile_no,
              alt_no: studentData.alt_no,
              email_id: studentData.email_id,
              aadhar_pan_no: studentData.aadhar_pan_no,
              tel_no: studentData.tel_no,
              referred_by: studentData.referred_by,
              passport_photo:studentData.passport_photo,
            });

            // Handle the file input separately
            if (studentData.passport_photo) {
              this.existingPassportPhotoUrl = `http://localhost:8099/path_to_your_files/${studentData.passport_photo}`;
            }
          }
        },
        (error) => {
          console.error('Error loading student data:', error);
        }
      );
    }
  }
  
  private formatDate(dateString: string): string {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = ('0' + (date.getMonth() + 1)).slice(-2); 
    const day = ('0' + date.getDate()).slice(-2);
    return `${year}-${month}-${day}`;
  }
  
passportPhotoFile: File | null = null;

onFileChange(event: any) {
  const file = event.target.files[0];
  if (file) {
    this.passportPhotoFile = file;
  }
}

  
save(): void {
  if (this.studentForm.valid) {
    const formData = new FormData();
    
    // Append form values
    Object.keys(this.studentForm.value).forEach(key => {
      formData.append(key, this.studentForm.value[key]);
    });

    // Append file (passport_photo)
    if (this.passportPhotoFile) {
      formData.append('passport_photo', this.passportPhotoFile, this.passportPhotoFile.name);
    }

    // Check form data in console (for debugging)
    formData.forEach((value, key) => {
      console.log(key + ': ' + value);
    });

    if (this.editMode && this.currentStudentID) {
      this.http.put(`http://localhost:8099/api/student-registration/${this.currentStudentID}`, formData).subscribe(
        () => {
          Swal.fire({
            icon: 'success',
            title: 'Success',
            text: 'Student Updated Successfully'
          });
          this.router.navigate(['/student/registration']);
        },
        (error) => {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Error updating student'
          });
          console.error('Error updating student:', error);
        }
      );
    } else {
      this.http.post('http://localhost:8099/api/student-registration', formData).subscribe(
        () => {
          Swal.fire({
            icon: 'success',
            title: 'Success',
            text: 'Student Registered Successfully'
          });
          this.router.navigate(['/student/registration']);
        },
        (error) => {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Error adding student'
          });
          console.error('Error adding student:', error);
        }
      );
    }
  } else {
    Swal.fire({
      icon: 'error',
      title: 'Validation Error',
      text: 'Please ensure all required fields are filled in correctly.'
    });
  }
}

  
  // apiUrl = 'http://localhost:8085/api';
  fetchStudentByInquiryId(enquiryNo: number): void {
    const apiUrl = `http://localhost:8099/api/student_inquiry/${enquiryNo}`;
    this.http.get<any>(apiUrl).subscribe(
      (response) => {
        if (response && response.data) {
          const studentData = response.data;
          this.studentForm.patchValue(studentData);
        } else {
          console.log('No student found for this inquiry ID');
        }
      },
      (error) => {
        console.error('Error fetching student data:', error);
      }
    );
  }
  
  getAllStudents_Registration(): void {
    this.http.get('http://localhost:8099/api/students_registration').subscribe(
      (data: any) => {
        this.StudentArray = data.data;
      },
      (error) => {
        console.error('Error fetching student inquiries:', error);
      }
    );
  }


// Inside your BadgeComponent class
close(): void {
  Swal.fire({
    icon: 'warning',
    title: 'Are you sure?',
    text: 'Unsaved changes will be lost. Are you sure you want to close?',
    showCancelButton: true,
    confirmButtonText: 'Yes, close it',
    cancelButtonText: 'No, keep it'
  }).then((result) => {
    if (result.isConfirmed) {
      this.studentForm.reset();
      this.router.navigate(['/student/registration']);
    }
  });
}

}
