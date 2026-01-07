import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, FormGroup, FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-add-fees',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule,HttpClientModule],
  templateUrl: './add-fees.component.html',
  styleUrls: ['./add-fees.component.scss']
})
export class AddFeesComponent implements OnInit {
  feesForm!: FormGroup;
  registrationNumbers: any[] = [];
  filteredStudents: any[] = [];
  registrationNumber!: string;

  constructor(
    private http: HttpClient,
    private formBuilder: FormBuilder,
    private router: Router,
    private route: ActivatedRoute
  ) { 
    this.initializeForm();
  }

  ngOnInit(): void {
    this.getAllStudentRegistrationNumbers();
    this.route.params.subscribe((params) => {
      const id = params['id'];
      if (id) {
        this.loadFeeData(id);
      }
    });
  }

  initializeForm(): void {
    this.feesForm = this.formBuilder.group({
      registration_no: ['', Validators.required],
      total_fees: [null, Validators.required],
      fees_to_pay: [null],
      date: [null, Validators.required],
      installment1_date: [null],
      installment1_status: ['Pending'],
      installment2_date: [null],
      installment2_status: ['Pending'],
      installment3_date: [null],
      installment3_status: ['Pending'],
      contact_no: ['']
    });
  }

  getAllStudentRegistrationNumbers(): void {
    this.http.get('http://localhost:8091/api/registration_numbers').subscribe(
      (data: any) => {
        this.registrationNumbers = data.data;
      },
      (error) => {
        console.error('Error fetching registration numbers:', error);
      }
    );
  }

  loadFeeData(id: number): void {
    this.http.get(`http://localhost:8091/fees/${id}`).subscribe(
      (resultData: any) => {
        if (resultData.status) {
          const feeData = resultData.data[0];
          this.feesForm.patchValue(feeData);
          this.onRegistrationNumberChange();
        }
      },
      (error) => {
        console.error('Error loading fee data:', error);
      }
    );
  }

  save(): void {
    if (this.feesForm.valid) {
        const formData = this.feesForm.value;
        console.log('Form Data:', formData); // Ensure registration_no is included

        this.http.post('http://localhost:8091/api/fees/add', formData).subscribe(
            (response: any) => {
                console.log('Response from API:', response);
                alert('Fee Saved Successfully');
                this.router.navigate(['/feesList']);
            },
            (error) => {
                console.error('Error saving fee:', error);
                alert('Error saving fee');
            }
        );
    } else {
        alert('Please ensure all required fields are filled in correctly.');
    }
}


  onRegistrationNumberChange(event: Event = {} as Event): void {
    const registrationNo = (event.target as HTMLSelectElement).value;
    const selectedStudent = this.registrationNumbers.find(student => student.registration_no == registrationNo);
  
    if (selectedStudent) {
      this.feesForm.patchValue({
        registration_no: selectedStudent.registration_no,
        total_fees: selectedStudent.total_fees
      });
    }
  }

  onStudentNameChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const studentName = input.value.trim();

    if (studentName) {
      this.http.get<any>(`http://localhost:8091/filter?student_name=${encodeURIComponent(studentName)}`)
        .subscribe(
          response => {
            this.filteredStudents = response.status === 'success' ? response.data : [];
          },
          error => {
            console.error('Error fetching student data:', error);
            this.filteredStudents = [];
          }
        );
    } else {
      this.filteredStudents = [];
    }
  }

  onSelectStudent(student: any): void {
    this.registrationNumber = student.registration_no;

    this.feesForm.patchValue({
      registration_no: this.registrationNumber,
      total_fees: student.total_fees
    });

    this.filteredStudents = [];
  }

  close(): void {
    this.feesForm.reset();
    this.router.navigate(['/feesList']);
  }
}
