import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-issue-book-form',
  standalone: true,
  imports: [],
  templateUrl: './issue-book-form.component.html',
  styleUrl: './issue-book-form.component.scss'
})
export class IssueBookFormComponent implements OnInit {
  books: any[] = [];
  selectedBook: any;
  studentName: string | undefined;
  issuer: string | undefined;
  issueDate: string | undefined;

  constructor(private http: HttpClient) { }

  ngOnInit(): void {
    this.loadBooks();
  }

  loadBooks(): void {
    this.http.get('/api/books').subscribe((data: any) => {
      this.books = data;
    });
  }

  submitForm(): void {
    const issueDetails = {
      bookName: this.selectedBook.name,
      studentName: this.studentName,
      issuer: this.issuer,
      issueDate: this.issueDate
    };

    this.http.post('/api/issue-book', issueDetails).subscribe(
      response => {
        Swal.fire('Success', 'Book issued successfully!', 'success');
        // Clear form fields if needed
      },
      error => {
        Swal.fire('Error', 'Failed to issue book', 'error');
      }
    );
  }
}