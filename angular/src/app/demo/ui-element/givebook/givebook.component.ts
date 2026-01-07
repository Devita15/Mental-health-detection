import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatDialogModule } from '@angular/material/dialog';
import Swal from 'sweetalert2';
import { startWith, map } from 'rxjs';
import BreadcrumbComponent from '../breadcrumb/breadcrumb.component';

interface Student {
  first_name: string;
  middle_name?: string;  
  last_name: string;
  registration_no: number | string;
}


@Component({
  selector: 'app-givebook',
  standalone: true,
  imports: [
    CommonModule,
    HttpClientModule,
    ReactiveFormsModule,
    RouterModule,
    MatDialogModule,
    BreadcrumbComponent,
  ],
  templateUrl: './givebook.component.html',
  styleUrls: ['./givebook.component.scss']
})
export class GivebookComponent implements OnInit {
  studentForm!: FormGroup;
  students: Student[] = [];
  filteredStudents: Student[] = [];
  studentNameControl = new FormControl('');

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.studentForm = this.fb.group({
      student_name: ['', Validators.required],
      book_id: ['', Validators.required], // No 'disabled' here
      issue_by: ['', Validators.required],
      date_of_issue: ['', Validators.required]
    });
  }

  ngOnInit() {
    this.fetchStudents();
    this.studentNameControl.valueChanges.pipe(
      startWith(''),
      map(value => this._filter(value || ''))
    ).subscribe(filteredStudents => {
      this.filteredStudents = filteredStudents;
    });

    // Get the book_id from route and set it in the form
    this.route.params.subscribe(params => {
      const bookId = params['book_id'];
      if (bookId) {
        this.studentForm.patchValue({ book_id: bookId });
      }
    });
  }

  fetchStudents() {
    this.http.get<{ status: boolean, data: Student[] }>('http://localhost:8099/api/books/students')
      .subscribe(response => {
        if (response.status) {
          this.students = response.data;
        } else {
          console.error('Failed to fetch students');
        }
      }, error => {
        console.error('Error fetching students:', error);
      });
  }

  selectStudent(student: Student) {
    const studentFullName = `${student.first_name} ${student.middle_name || ''} ${student.last_name} (${student.registration_no})`.trim();
    this.studentForm.patchValue({ student_name: studentFullName });
    this.filteredStudents = [];
  }

  private _filter(value: string): Student[] {
    const filterValue = value.toLowerCase();
    return this.students.filter(student => {
      const fullName = `${student.first_name} ${student.middle_name || ''} ${student.last_name}`.toLowerCase().trim();
      const regNo = student.registration_no.toString().toLowerCase();
      return fullName.includes(filterValue) || regNo.includes(filterValue);
    });
  }

  onStudentNameInput(event: Event): void {
    const inputElement = event.target as HTMLInputElement;
    const value = inputElement.value;
    if (value.length > 2) {
      this.filteredStudents = this._filter(value);
    } else {
      this.filteredStudents = [];
    }
  }

  save(): void {
    if (this.studentForm.invalid) {
      return;
    }

    const bookIssueData = this.studentForm.value;
    console.log('Form Value:', bookIssueData); 

    this.http.post('http://localhost:8099/api/books/book_issues/issue', bookIssueData).subscribe(
      response => {
        Swal.fire('Success', 'Book issued successfully', 'success');
        this.studentForm.reset();
        this.router.navigate(['/bookList']);
      },
      error => {
        Swal.fire('Error', 'Book is out of stock', 'error');
      }
    );
  }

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
        this.router.navigate(['/bookList']);
      }
    });
  }
}