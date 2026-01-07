import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, FormGroup, FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-close-batch',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, FontAwesomeModule,HttpClientModule],
  templateUrl: './close-batch.component.html',
  styleUrls: ['./close-batch.component.scss']
})
export class CloseBatchComponent implements OnInit {
  batchForm: FormGroup;
  batchId!: number;
  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.batchForm = this.fb.group({
      batch_completion_date: ['', Validators.required],
      updated_by: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const batchIdParam = params.get('batch_id');
      this.batchId = batchIdParam ? +batchIdParam : 0; 
    });
  }

  save(): void {
    if (this.batchForm.invalid) {
      this.batchForm.markAllAsTouched();
      return;
    }

    const batchCompletionData = {
      batch_completion_date: this.batchForm.get('batch_completion_date')?.value,
      updated_by: this.batchForm.get('updated_by')?.value
    };

    this.http.post(`http://localhost:8099/api/batch/completeBatchDetails/${this.batchId}`, batchCompletionData)
      .subscribe(
        response => {
          Swal.fire({
            title: 'Success!',
            text: 'Batch completed successfully.',
            icon: 'success',
            confirmButtonText: 'OK'
          }).then(() => {
            this.router.navigate(['/batches']);
          });
        },
        error => {
          Swal.fire({
            title: 'Error!',
            text: 'There was an error completing the batch. Please try again.',
            icon: 'error',
            confirmButtonText: 'OK'
          });
        }
      );
  }

  close(): void {
    this.router.navigate(['/batches']); 
  }
}
