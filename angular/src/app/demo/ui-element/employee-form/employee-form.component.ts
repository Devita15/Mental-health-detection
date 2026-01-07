import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common'; // Include DatePipe
import { FormsModule, FormGroup, FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { FaIconLibrary } from '@fortawesome/angular-fontawesome';
import { fas } from '@fortawesome/free-solid-svg-icons';
import Swal from 'sweetalert2';


@Component({
  selector: 'app-employee-form',
  standalone: true,
  imports: [CommonModule,FormsModule, ReactiveFormsModule,FontAwesomeModule,HttpClientModule],
  templateUrl: './employee-form.component.html',
  styleUrls: ['./employee-form.component.scss'],
  providers: [DatePipe]
})

export class EmployeeFormComponent  implements OnInit {
  employeeForm: FormGroup;
  fileUploadError: string | undefined;
  editMode = false;
  currentEmployeeID: number | null = null;

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router,
    private route: ActivatedRoute,
    private datePipe: DatePipe
  ) {
    this.employeeForm = this.fb.group({
      branch: ['', Validators.required],
      role: ['', Validators.required],
      joining_date: ['', Validators.required],
      designation: ['', Validators.required],
      department: ['', Validators.required],
      qualification: [''],
      experience_details: [''],
      total_experience: [''],
      name: ['', Validators.required],
      gender: ['', Validators.required],
      religion: [''],
      blood_group: [''],
      date_of_birth: ['', Validators.required],
      mobile_no: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      present_address: ['', Validators.required],
      permanent_address: [''],
      profile_picture: [null], // Initialize with null
      facebook: [''],
      twitter: [''],
      linkedin: [''],
      skipped_bank_details: [false],
      bank_name: [''],
      holder_name: [''],
      bank_branch: [''],
      bank_address: [''],
      ifsc_code: [''],
      account_no: ['']
    });
  }

  ngOnInit(): void {
   
    this.route.params.subscribe(params => {
      const id = params['id'];
      if (id) {
        this.currentEmployeeID = +id;
        this.editMode = true;
        this.loadEmployeeData();
      } else {
        this.editMode = false;
      }
    });
    this.employeeForm.get('skipped_bank_details')!.valueChanges.subscribe(skip => {
      if (skip) {
        this.employeeForm.get('bank_name')!.reset();
        this.employeeForm.get('holder_name')!.reset();
        this.employeeForm.get('bank_branch')!.reset();
        this.employeeForm.get('bank_address')!.reset();
        this.employeeForm.get('ifsc_code')!.reset();
        this.employeeForm.get('account_no')!.reset();
      }
    });
  }
  getProfilePictureUrl(): string | ArrayBuffer | null {
    const profilePicture = this.employeeForm.get('profile_picture')!.value;
    return (typeof profilePicture === 'string') ? profilePicture : URL.createObjectURL(profilePicture);
  }
  
 
  
  loadEmployeeData(): void {
    if (this.currentEmployeeID) {
      this.http.get(`http://localhost:8099/employees/${this.currentEmployeeID}`).subscribe(
        (employeeData: any) => {
          console.log('Employee data received:', employeeData);
          const joiningDate = employeeData.joining_date ? this.datePipe.transform(employeeData.joining_date, 'yyyy-MM-dd') : null;
          const dateOfBirth = employeeData.date_of_birth ? this.datePipe.transform(employeeData.date_of_birth, 'yyyy-MM-dd') : null;
  
          this.employeeForm.patchValue({
            ...employeeData,
            joining_date: joiningDate,
            date_of_birth: dateOfBirth,
        
          });
          this.fileUploadError = '';
        },
        error => {
          console.error('Error loading employee data:', error);
        }
      );
    }
  }
  onFileSelected(event: Event): void {
  const inputElement = event.target as HTMLInputElement;
  if (inputElement.files && inputElement.files.length > 0) {
    const file = inputElement.files[0];
    this.employeeForm.get('profile_picture')!.setValue(file);
    const reader = new FileReader();
    reader.onload = () => {
      this.employeeForm.patchValue({
        profile_picture: reader.result 
      });
    };
    reader.readAsDataURL(file);
  }
}
save(): void {
  if (this.employeeForm.valid) {
    const formData = new FormData();
    Object.keys(this.employeeForm.value).forEach(key => {
      formData.append(key, this.employeeForm.value[key]);
    });

    const endpoint = this.editMode ?
    `http://localhost:8099/employees/${this.currentEmployeeID}` :
    'http://localhost:8099/employees';
  
  const httpMethod = this.editMode ? this.http.put : this.http.post;
  
  httpMethod.call(this.http, endpoint, formData).subscribe(
    () => {
      const successMessage = this.editMode ? 'Employee updated successfully' : 'Employee added successfully';
      Swal.fire({
        icon: 'success',
        title: 'Success!',
        text: successMessage,
        timer: 2000,
        timerProgressBar: true
      }).then((result) => {
        if (result.isConfirmed || result.dismiss === Swal.DismissReason.timer) {
          this.router.navigate(['/employees']);
        }
      });
    },
    error => {
      console.error('Error saving employee:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error!',
        text: 'Failed to save employee. Please try again later.',
      });
    }
  );
  
  } else {
    Swal.fire({
      icon: 'error',
      title: 'Validation Error',
      text: 'Please ensure all required fields are filled in correctly.',
    });
  }
}


  toggleBankDetails(event: Event): void {
    const skipBankDetails = (event.target as HTMLInputElement).checked;
    if (skipBankDetails) {
      this.employeeForm.get('bank_name')!.reset();
      this.employeeForm.get('holder_name')!.reset();
      this.employeeForm.get('bank_branch')!.reset();
      this.employeeForm.get('bank_address')!.reset();
      this.employeeForm.get('ifsc_code')!.reset();
      this.employeeForm.get('account_no')!.reset();
    }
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
        this.employeeForm.reset();
        this.router.navigate(['/employees']);
      }
    });
  }
  
}