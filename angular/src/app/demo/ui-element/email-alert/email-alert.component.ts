import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon'; 
import { MatPaginatorModule } from '@angular/material/paginator'; 
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { catchError, of } from 'rxjs';
@Component({
  selector: 'app-email-alert',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatPaginatorModule, HttpClientModule], 
  templateUrl: './email-alert.component.html',
  styleUrls: ['./email-alert.component.scss']
})
export class EmailAlertComponent implements OnInit{
  serverUrl = 'http://localhost:8007'; 
  emailedStudents: any[] = [];
  columns: { [key: string]: boolean } = { 
    first_name: true,
    last_name: true,
    email_id: true,
    sent_at: true
  };
  reverse: boolean = false; 
  key: string = '';

  constructor(private http: HttpClient) { }
  ngOnInit(): void {
    this.getEmailedStudents();
  }
  sendEmailAlerts() {
    this.http.post(`${this.serverUrl}/send-email-alerts`, {})
      .pipe(
        catchError((error: any) => {
          console.error('Error sending email alerts:', error);
          return of({ error: 'Failed to send email alerts' });
        })
      )
      .subscribe((response: any) => {
        console.log('Email alerts response:', response);
        this.emailedStudents = response.emailed_students;
        alert('Email alerts have been sent.');
      });
  }
  getEmailedStudents() {
    this.http.get(`${this.serverUrl}/emailed-students`)
      .pipe(
        catchError((error: any) => {
          console.error('Error fetching emailed students:', error);
          return of({ emailed_students: [] });
        })
      )
      .subscribe((response: any) => {
        this.emailedStudents = response.emailed_students;
      });
  }

  isColumnVisible(column: string): boolean {
    return this.columns[column];
  }

  sort(column: string) {
    this.key = column;
    this.reverse = !this.reverse;
  }

  filterEmailedStudents(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value.toLowerCase();
  
    this.emailedStudents = this.emailedStudents.filter(student =>
      (student.first_name && student.first_name.toLowerCase().includes(filterValue)) ||
      (student.last_name && student.last_name.toLowerCase().includes(filterValue)) ||
      (student.email_id && student.email_id.toLowerCase().includes(filterValue)) ||
      (student.sent_at && student.sent_at.toLowerCase().includes(filterValue))
    );
  }
  
}
