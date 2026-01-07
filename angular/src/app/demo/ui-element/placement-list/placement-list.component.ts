import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatDialogModule } from '@angular/material/dialog';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-placement-list',
  standalone: true,
  imports: [
    CommonModule,
    HttpClientModule,
    ReactiveFormsModule,
    RouterModule,
    MatDialogModule
  ],
  templateUrl: './placement-list.component.html',
  styleUrls: ['./placement-list.component.scss']
})
export class PlacementListComponent implements OnInit {
  placementForm!: FormGroup;
  placements: any[] = [];
  isResultLoaded = false;
  currentPlacementID: number | null = null;
  editMode = false;
  filteredStudents: any[] = [];

  constructor(
    private http: HttpClient,
    private formBuilder: FormBuilder,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    this.initializeForm();
    this.route.params.subscribe(params => {
      const placement_id = params['placement_id'];
      if (placement_id) {
        this.currentPlacementID = +placement_id;
        this.editMode = true;
        this.loadPlacementData();
      }
    });
    this.getAllPlacements();
  }
  
  initializeForm(): void {
    this.placementForm = this.formBuilder.group({
      student_name: ['', Validators.required],
      company_name: ['', Validators.required],
      job_title: ['', Validators.required],
      salary: ['', Validators.required],
      placement_date: ['', Validators.required],
      offer_letter: [null]
    });
  }

  loadPlacementData(): void {
    if (this.currentPlacementID) {
      this.http.get(`http://localhost:8050/placements/${this.currentPlacementID}`).subscribe(
        (placementData: any) => {
          this.placementForm.patchValue({
            student_name: placementData.student_name,
            company_name: placementData.company_name,
            job_title: placementData.job_title,
            salary: placementData.salary,
            placement_date: this.formatDate(placementData.placement_date)
          });

          if (placementData.offer_letter) {
            this.placementForm.get('offer_letter')!.setValue(placementData.offer_letter);
          }
        },
        (error) => {
          console.error('Error loading placement data:', error);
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

  save(): void {
    if (this.placementForm.valid) {
      const formData = new FormData();
      Object.keys(this.placementForm.value).forEach(key => {
        formData.append(key, this.placementForm.value[key]);
      });
  
      if (this.editMode && this.currentPlacementID) {
        this.http.put(`http://localhost:8050/placements/${this.currentPlacementID}`, formData).subscribe(
          () => {
            Swal.fire({
              icon: 'success',
              title: 'Success',
              text: 'Placement Updated Successfully'
            });
            this.router.navigate(['/placements']);
          },
          (error) => {
            Swal.fire({
              icon: 'error',
              title: 'Error',
              text: 'Error updating placement'
            });
            console.error('Error updating placement:', error);
          }
        );
      } else {
        this.http.post('http://localhost:8050/placements', formData, { responseType: 'text' }).subscribe(
          (response: any) => {
            console.log('Response from server:', response);
            Swal.fire({
              icon: 'success',
              title: 'Success',
              text: 'Placement Added Successfully'
            });
            this.router.navigate(['/placements']);
          },
          (error) => {
            console.error('Error adding placement:', error);
            Swal.fire({
              icon: 'error',
              title: 'Error',
              text: 'Error adding placement'
            });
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
  
  getAllPlacements(): void {
    this.http.get('http://localhost:8050/placements').subscribe(
      (data: any) => {
        this.placements = data.data;
        this.isResultLoaded = true;
      },
      (error) => {
        console.error('Error fetching placements:', error);
      }
    );
  }

  deletePlacement(placement: any): void {
    Swal.fire({
      icon: 'warning',
      title: 'Are you sure?',
      text: 'Do you want to delete this placement?',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it',
      cancelButtonText: 'No, keep it'
    }).then((result) => {
      if (result.isConfirmed) {
        this.http.delete(`http://localhost:8050/placements/${placement.placement_id}`).subscribe(
          () => {
            Swal.fire({
              icon: 'success',
              title: 'Deleted',
              text: 'Placement has been deleted.'
            });
            this.getAllPlacements(); 
          },
          (error) => {
            Swal.fire({
              icon: 'error',
              title: 'Error',
              text: 'Error deleting placement'
            });
            console.error('Error deleting placement:', error);
          }
        );
      }
    });
  }

  onStudentNameInput(event: Event): void {
    const inputElement = event.target as HTMLInputElement;
    const value = inputElement.value;
    if (value.length > 2) {
      this.http.get(`http://localhost:8050/api/students?name=${value}`).subscribe(
        (students: any) => {
          this.filteredStudents = students;
        },
        (error) => {
          console.error('Error fetching students:', error);
        }
      );
    } else {
      this.filteredStudents = [];
    }
  }

  selectStudent(student: any): void {
    this.placementForm.patchValue({
      student_name: `${student.first_name} ${student.middle_name} ${student.last_name}`
    });
    this.filteredStudents = [];
  }

  onFileSelected(event: any): void {
    const file: File = event.target.files[0];
    if (file) {
      this.placementForm.patchValue({
        offer_letter: file
      });
    }
  }
}