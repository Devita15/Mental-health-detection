import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { RouterModule } from '@angular/router';

interface Student {
  student_id: number;
  name: string;
  student_type: string;
}

interface Batch {
  batch_id: number;
  batch_code: string;
  course_name: string;
  teacher_name: string;
}

@Component({
  selector: 'app-students-batches',
  standalone: true,
  imports: [CommonModule, HttpClientModule, FormsModule,
    ReactiveFormsModule,
    RouterModule,
    MatDialogModule],
  templateUrl: './student-batches.component.html',
  styleUrls: ['./student-batches.component.scss']
})
export class StudentBatchesComponent  implements OnInit {
  studentForm: FormGroup;
  batches: Batch[] = [];
  selectedBatch: Batch | null = null;
  students: Student[] = [];
  newStudent: Partial<Student> = {};
  showAddStudentForm: boolean = false;
  filteredStudents: any[] = [];

  private baseUrl = 'http://localhost:8099';

  constructor(private http: HttpClient, private fb: FormBuilder) {
    this.studentForm = this.fb.group({
      student_name: ['']
    });
  }

  ngOnInit(): void {
    this.loadBatches();
  }

  toggleForm() {
    this.showAddStudentForm = !this.showAddStudentForm;
  }

  loadBatches(): void {
    this.http.get<Batch[]>(`${this.baseUrl}/api/batch/getBatches`).subscribe(
      (response: Batch[]) => {
        this.batches = response;
      },
      (error: any) => {
        console.error('Error fetching batches:', error);
        alert('Failed to fetch batches. Please try again.');
      }
    );
  }

  onBatchSelect(): void {
    if (this.selectedBatch) {
      this.selectBatch(this.selectedBatch);
    } else {
      this.students = [];
    }
  }

  selectBatch(batch: Batch): void {
    this.http.get<{ batch: Batch, students: Student[] }>(`${this.baseUrl}/api/batch/getBatchDetails/${batch.batch_id}`).subscribe(
      (response: { batch: Batch, students: Student[] }) => {
        this.selectedBatch = response.batch;
        this.students = response.students;
      },
      (error: any) => {
        console.error('Error fetching batch details:', error);
        alert('Failed to fetch batch details. Please try again.');
      }
    );
  }

  addStudentToBatch(): void {
    if (!this.selectedBatch || !this.selectedBatch.batch_id || !this.newStudent.student_id) {
      alert('Please select a batch and a student.');
      return;
    }

    this.http.post<any>(`${this.baseUrl}/api/batch/addStudentToBatch`, {
      batch_id: this.selectedBatch.batch_id,
      student_id: this.newStudent.student_id,
      student_type: this.newStudent.student_type
    }).subscribe(
      (response: any) => {
        this.loadBatches();
        if (this.selectedBatch) {
          this.selectBatch(this.selectedBatch);
        }
        this.newStudent = {};
      },
      (error: any) => {
        console.error('Error adding student to batch:', error);
        alert('Failed to add student to batch. Please try again.');
      }
    );
  }

  selectStudent(student: any): void {
    this.newStudent = {
      student_id: student.id,
      student_type: student.source
    };
    this.studentForm.patchValue({
      student_name: `${student.first_name} ${student.middle_name} ${student.last_name} (${student.source} - ID: ${student.id})`
    });
    this.filteredStudents = [];
  }

  onStudentNameInput(event: Event): void {
    const inputElement = event.target as HTMLInputElement;
    const value = inputElement.value;
    if (value.length > 2) {
      this.http.get(`http://localhost:8099/api/batch/api/students_both?name=${value}`).subscribe(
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

  removeStudentFromBatch(student: Student): void {
    if (!this.selectedBatch || !student.student_id) {
      alert('Please select a batch and provide a student ID.');
      return;
    }
  
    this.http.delete<any>(`http://localhost:8099/api/batch/api/batch/removeStudentFromBatch`, {
      body: { batch_id: this.selectedBatch.batch_id, student_id: student.student_id }
    }).subscribe(
      (response: any) => {
        console.log('Student removed from batch:', response);
        if (this.selectedBatch) {
          this.selectBatch(this.selectedBatch);
        }
      },
      (error: any) => {
        console.error('Error removing student from batch:', error);
        alert('Failed to remove student from batch. Please try again.');
      }
    );
  }

  toggleAddStudentForm(): void {
    this.showAddStudentForm = !this.showAddStudentForm;
    if (!this.showAddStudentForm) {
      this.newStudent = {};
    }
  }
}