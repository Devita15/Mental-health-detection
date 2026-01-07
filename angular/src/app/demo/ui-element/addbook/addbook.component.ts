import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FormsModule, FormGroup, FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import BreadcrumbComponent from '../breadcrumb/breadcrumb.component';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatDialogModule } from '@angular/material/dialog';
import Swal from 'sweetalert2';
@Component({
  selector: 'app-addbook',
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
  templateUrl: './addbook.component.html',
  styleUrls: ['./addbook.component.scss']
})
export class AddbookComponent implements OnInit {
  bookForm!: FormGroup;
  currentBookID: number | null = null;
  editMode = false;

  constructor(
    private http: HttpClient,
    private formBuilder: FormBuilder,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    this.initializeForm();
    this.route.params.subscribe((params) => {
      const bookId = params['book_id'];
      if (bookId) {
        this.currentBookID = +bookId;
        this.editMode = true;
        this.loadBookData();
      } else {
        this.editMode = false;
      }
    });
  }

  initializeForm(): void {
    this.bookForm = this.formBuilder.group({
      title: ['', Validators.required],
      purchase_date: ['', Validators.required],
      description: [''],
      total_stock: ['', Validators.required]
    });
  }

  loadBookData(): void {
    if (this.currentBookID) {
      this.http.get(`http://localhost:8099/api/books/${this.currentBookID}`).subscribe(
        (resultData: any) => {
          if (resultData.status) {
            const bookData = resultData.data;
            this.bookForm.patchValue({
              title: bookData.title,
              purchase_date: this.formatDate(bookData.purchase_date),
              description: bookData.description,
              total_stock: bookData.total_stock
            });
          }
        },
        (error) => {
          console.error('Error loading book data:', error);
        }
      );
    }
  }

  private formatDate(dateString: string): string {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = ('0' + (date.getMonth() + 1)).slice(-2); // Months are zero-based
    const day = ('0' + date.getDate()).slice(-2);
    return `${year}-${month}-${day}`;
  }

  save(): void {
    if (this.bookForm.valid) {
      const formData = this.bookForm.value;
      const dataToSend = { ...formData };

      if (this.editMode && this.currentBookID) {
        this.http.put(`http://localhost:8099/api/books/update/${this.currentBookID}`, dataToSend).subscribe(
          () => {
            Swal.fire({
              icon: 'success',
              title: 'Success',
              text: 'Book Updated Successfully'
            });
            this.router.navigate(['/bookList']);
          },
          (error) => {
            Swal.fire({
              icon: 'error',
              title: 'Error',
              text: 'Error updating book'
            });
            console.error('Error updating book:', error);
          }
        );
      } else {
        this.http.post('http://localhost:8099/api/books/add', dataToSend).subscribe(
          () => {
            Swal.fire({
              icon: 'success',
              title: 'Success',
              text: 'Book Added Successfully'
            });
            this.router.navigate(['/bookList']);
          },
          (error) => {
            Swal.fire({
              icon: 'error',
              title: 'Error',
              text: 'Error adding book'
            });
            console.error('Error adding book:', error);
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
      text: 'Unsaved changes will be lost. Are you sure you want to close?',
      showCancelButton: true,
      confirmButtonText: 'Yes, close it',
      cancelButtonText: 'No, keep it'
    }).then((result) => {
      if (result.isConfirmed) {
        this.bookForm.reset();
        this.router.navigate(['/bookList']);
      }
    });
  }
}