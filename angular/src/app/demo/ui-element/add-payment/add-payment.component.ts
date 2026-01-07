import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, FormGroup, FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-add-payment',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule,HttpClientModule],
  templateUrl: './add-payment.component.html',
  styleUrls: ['./add-payment.component.scss']
})
export class AddPaymentComponent implements OnInit {
  paymentForm!: FormGroup;
  studentPayments: any[] = [];
  registrationNumbers: any[] = [];
  isResultLoaded = false;
  currentPaymentID: number | null = null;
  editMode = false;

  constructor(
    private http: HttpClient,
    private formBuilder: FormBuilder,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    this.initializeForm();
    this.getAllStudentRegistrationNumbers();
    this.route.params.subscribe((params) => {
      const id = params['id'];
      console.log('Navigated with ID:', id); // Log the received ID
      if (id) {
        this.currentPaymentID = +id;
        this.editMode = true;
        this.loadPaymentData();
      } else {
        this.editMode = false;
        this.paymentForm.patchValue({ invoice_id: this.generateInvoiceId() }); // Set initial invoice_id
      }
    });
  }

  initializeForm(): void {
    this.paymentForm = this.formBuilder.group({
      student_name: ['', Validators.required],
      registration_no: [''],
      fee_id: [''],
      payment_date: ['', Validators.required],
      amount: ['', Validators.required],
      description: ['', Validators.required],
      status: ['', Validators.required],
      payment_method: ['', Validators.required],
      transaction_id: ['', Validators.required],
      invoice_id: ['', Validators.required],
      due_date: ['', Validators.required],
      payment_category: ['', Validators.required],
      received_by: ['', Validators.required]
    });
  }

  getAllStudentRegistrationNumbers(): void {
    this.http.get('http://localhost:8088/api/registration_numbers').subscribe(
      (data: any) => {
        console.log("Registration numbers data:", data);
        this.registrationNumbers = data.data;
        console.log("Registration numbers array:", this.registrationNumbers);
      },
      (error) => {
        console.error('Error fetching registration numbers:', error);
      }
    );
  }

  onStudentNameChange(event: Event): void {
    console.log("onStudentNameChange() triggered");
    const registrationNo = (event.target as HTMLSelectElement).value;
    console.log("Selected registration number:", registrationNo, "Type:", typeof registrationNo);

    console.log("Available registration numbers:", this.registrationNumbers);

    const selectedStudent = this.registrationNumbers.find(student => 
      String(student.registration_no) === String(registrationNo)
    );

    console.log("Selected student:", selectedStudent);

    if (selectedStudent) {
      this.paymentForm.patchValue({
        registration_no: selectedStudent.registration_no,
        fee_id: selectedStudent.fee_id
      });
    }
  }

  generateInvoiceId(): string {
    // Logic to generate invoice ID (e.g., using timestamp or random number)
    const timestamp = new Date().getTime().toString();
    const randomNum = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `${timestamp}-${randomNum}`;
  }

  loadPaymentData(): void {
    if (this.currentPaymentID) {
      console.log('Loading data for ID:', this.currentPaymentID); // Log the current ID
      this.http
        .get(`http://localhost:8088/payments/${this.currentPaymentID}`)
        .subscribe(
          (resultData: any) => {
            console.log('Payment data:', resultData); // Log the result
            if (resultData.status) {
              this.paymentForm.patchValue(resultData.data[0]);
            }
          },
          (error) => {
            console.error('Error loading payment data:', error); // Log any error
          }
        );
    }
  }

  save(): void {
    if (this.paymentForm.valid) {
      const formData = this.paymentForm.value;

      if (this.editMode && this.currentPaymentID) {
        // Update existing payment
        this.http.put(`http://localhost:8088/payments/${this.currentPaymentID}`, formData).subscribe(
          () => {
            alert('Payment Updated Successfully');
            this.router.navigate(['/Payment']);
          },
          (error) => {
            console.error('Error updating payment:', error);
          }
        );
      } else {
        // Create a new payment
        this.http.post('http://localhost:8088/payments', formData).subscribe(
          () => {
            alert('Payment Added Successfully');
            this.router.navigate(['/Payment']);
          },
          (error) => {
            console.error('Error adding payment:', error);
          }
        );
      }
    } else {
      alert('Please ensure all required fields are filled in correctly.');
    }
  }

  close(): void {
    this.paymentForm.reset();
    this.router.navigate(['/paymentList']);
  }
}
