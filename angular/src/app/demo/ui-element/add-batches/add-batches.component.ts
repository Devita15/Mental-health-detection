import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatDialogModule } from '@angular/material/dialog';
import BreadcrumbComponent from '../breadcrumb/breadcrumb.component';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-add-batches',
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
  templateUrl: './add-batches.component.html',
  styleUrls: ['./add-batches.component.scss']
})
export class AddBatchesComponent  implements OnInit {
  batchForm!: FormGroup;
  currentBatchID: number | null = null;
  editMode = false;

  constructor(
    private http: HttpClient,
    private formBuilder: FormBuilder,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.batchForm = this.formBuilder.group({
      batch_code: ['', Validators.required],
      course_name: ['', Validators.required],
      start_date: ['', Validators.required],
      time_slot_from: ['', Validators.required],
      time_slot_to: ['', Validators.required],
      branch: ['', Validators.required],
      teacher_name: ['', Validators.required],
    });

    console.log('Batch form initialized:', this.batchForm);

    this.route.params.subscribe((params) => {
      const batchId = params['id'];
      if (batchId) {
        this.currentBatchID = +batchId;
        console.log('Batch ID from params:', this.currentBatchID);
        this.editMode = true;
        this.loadBatchData();
      } else {
        this.editMode = false;
      }
    });
  }

  loadBatchData(): void {
    if (this.currentBatchID) {
      console.log('Making API call with ID:', this.currentBatchID);
      this.http.get(`http://localhost:8099/api/batch/getBatchDetails/${this.currentBatchID}`).subscribe(
        (resultData: any) => {
          console.log('API response:', resultData);

          if (resultData && resultData.batch) {
            const batchData = resultData.batch;
            console.log('Batch data:', batchData);

            if (batchData.batch_code && batchData.course_name) {
              this.batchForm.patchValue({
                batch_code: batchData.batch_code,
                course_name: batchData.course_name,
                start_date: this.formatDate(batchData.start_date),
                time_slot_from: batchData.time_slot_from,
                time_slot_to: batchData.time_slot_to,
                branch: batchData.branch,
                teacher_name: batchData.teacher_name,
              });
              console.log('Form values patched successfully.');
            } else {
              console.error('Batch data is missing required fields:', batchData);
            }
          } else {
            console.error('No batch data found for the given ID:', resultData);
          }
        },
        (error) => {
          console.error('Error loading batch data:', error);
        }
      );
    } else {
      console.error('No batch ID found.');
    }
  }

  private formatDate(dateString: string): string {
    if (!dateString) {
      return '';
    }
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = ('0' + (date.getMonth() + 1)).slice(-2); 
    const day = ('0' + date.getDate()).slice(-2);
    return `${year}-${month}-${day}`;
  }

  save(): void {
    if (this.batchForm.valid) {
      const formData = this.batchForm.value;
      const dataToSend = { ...formData };

      if (this.editMode && this.currentBatchID) {
        this.http
          .put(`http://localhost:8099/api/batch/updateBatch/${this.currentBatchID}`, dataToSend)
          .subscribe(
            () => {
              Swal.fire({
                icon: 'success',
                title: 'Success',
                text: 'Batch updated successfully'
              });
              this.router.navigate(['/batches']);
            },
            (error) => {
              Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Error updating batch'
              });
              console.error('Error updating batch:', error);
            }
          );
      } else {
        this.http
          .post('http://localhost:8099/api/batch/createBatch', dataToSend)
          .subscribe(
            () => {
              Swal.fire({
                icon: 'success',
                title: 'Success',
                text: 'Batch added successfully'
              });
              this.router.navigate(['/batches']);
            },
            (error) => {
              Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Error adding batch'
              });
              console.error('Error adding batch:', error);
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

  close(): void {
    Swal.fire({
      icon: 'warning',
      title: 'Are you sure?',
      text: 'Unsaved changes will be lost. Are you sure you want to leave?',
      showCancelButton: true,
      confirmButtonText: 'Yes, leave',
      cancelButtonText: 'No, stay'
    }).then((result: { isConfirmed: any; }) => {
      if (result.isConfirmed) {
        this.router.navigate(['/batches']);
      }
    });
  }
}