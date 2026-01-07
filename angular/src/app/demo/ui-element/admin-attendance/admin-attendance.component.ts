import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTableModule } from '@angular/material/table';
import { MatRadioModule } from '@angular/material/radio';
import { MatButtonModule } from '@angular/material/button';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import * as XLSX from 'xlsx';
import Swal from 'sweetalert2';
export interface Batch {
  batch_id: number;
  batch_code: string;
  course_name: string;
  start_date: string;
  time_slot_from: string;
  time_slot_to: string;
  teacher_name: string;
  completed: boolean;
  batch_completion_date: string | null;
  batch_name: string;
}

interface AttendanceRecord {
  date: any;
  student_id: number;
  student_name: string;
  attendance: { [date: string]: string };
}


@Component({
  selector: 'app-admin-attendance',
  standalone: true,
  imports: [CommonModule,
    RouterModule,
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatInputModule,
    MatTableModule,
    MatRadioModule,
    MatButtonModule,
    MatNativeDateModule,
    MatSelectModule,
    MatOptionModule,
    MatIconModule],
  templateUrl: './admin-attendance.component.html',
  styleUrls: ['./admin-attendance.component.scss'],
  providers: [DatePipe]
})
export class AdminAttendanceComponent implements OnInit {
  filterAttendance($event: Event) {
  throw new Error('Method not implemented.');
  }
  toggleColumnMenu() {
  throw new Error('Method not implemented.');
  }
  toggleColumn(arg0: any) {
  throw new Error('Method not implemented.');
  }
  CopyTable() {
  throw new Error('Method not implemented.');
  }
  PrintPDF() {
  throw new Error('Method not implemented.');
  }
  DownLoadPDF() {
  throw new Error('Method not implemented.');
  }
  AddRegistration() {
  throw new Error('Method not implemented.');
  }
  exportTableToExcel() {
  throw new Error('Method not implemented.');
  }
    batches: Batch[] = [];
    selectedBatch: Batch | null = null;
    students: any[] = [];
    attendanceRecords: { student_id: number, student_name: string, attendance: { [key: string]: string } }[] = [];
    attendanceDates: string[] = [];
    attendanceFile: File | null = null;
    apiUrl = 'http://localhost:8099/api';
  showColumnMenu: any;
  columns: any;
  
    constructor(private http: HttpClient) { }
  
    ngOnInit(): void {
      this.loadBatches();
    }
  
    loadBatches(): void {
      this.http.get<Batch[]>(`${this.apiUrl}/batches`).subscribe(
        (data: Batch[]) => {
          console.log('Batches loaded:', data); // Debugging log
          this.batches = data;
        },
        (error: any) => {
          console.error('Failed to load batches:', error);
          Swal.fire('Error', 'Failed to load batches', 'error');
        }
      );
    }
  
    loadBatchDetails(batchId: string): void {
      this.http.get<Batch>(`${this.apiUrl}/batches/${batchId}`).subscribe(
        (data: Batch) => {
          this.selectedBatch = data;
          this.loadBatchStudents(batchId);
          this.loadBatchAttendance(batchId);
        },
        (error: any) => {
          console.error('Failed to load batch details:', error);
          Swal.fire('Error', 'Failed to load batch details', 'error');
        }
      );
    }
  
  
    onBatchChange(event: any): void {
      const batchId = event.target.value;
      console.log('Selected batch ID:', batchId);
      this.loadBatchDetails(batchId);
    }
    triggerFileInput() {
      const fileInput = document.getElementById('fileInput') as HTMLInputElement;
      fileInput.click();
    }
    loadBatchStudents(batchId: string): void {
      this.http.get<any[]>(`${this.apiUrl}/batches/${batchId}/students`).subscribe(
        (data: any[]) => {
          console.log('Students loaded:', data); 
          this.students = data;
        },
        (error: any) => {
          console.error('Failed to load batch students:', error);
          Swal.fire('Error', 'Failed to load batch students', 'error');
        }
      );
    }
  
    loadBatchAttendance(batchId: string): void {
      this.http.get<any[]>(`${this.apiUrl}/batches/${batchId}/attendance`).subscribe(
        (data: any[]) => {
          const attendanceMap: { [key: number]: { [key: string]: string } } = {};
          data.forEach(record => {
            if (!attendanceMap[record.student_id]) {
              attendanceMap[record.student_id] = {};
            }
            attendanceMap[record.student_id][record.date] = record.status;
          });
          this.attendanceRecords = Object.keys(attendanceMap).map(student_id => ({
            student_id: Number(student_id),
            student_name: data.find(record => record.student_id === Number(student_id))?.student_name || 'Unknown',
            attendance: attendanceMap[Number(student_id)]
          }));
          this.attendanceDates = Array.from(new Set(data.map(record => record.date)));
          console.log('Attendance records:', this.attendanceRecords); // Debugging log
          console.log('Attendance dates:', this.attendanceDates); // Debugging log
        },
        (error: any) => {
          console.error('Failed to load batch attendance:', error);
          Swal.fire('Error', 'Failed to load batch attendance', 'error');
        }
      );
    }
  
    saveAttendance(): void {
      const attendanceData: { student_id: number; date: string; status: string; }[] = [];
    
      this.attendanceRecords.forEach(record => {
        for (const date in record.attendance) {
          attendanceData.push({
            student_id: record.student_id,
            date: date,
            status: record.attendance[date]
          });
        }
      });
    
      this.http.post<any>(`${this.apiUrl}/batches/${this.selectedBatch!.batch_id}/attendance/save`, attendanceData).subscribe(
        (response: any) => {
          console.log('Attendance saved successfully:', response);
          Swal.fire('Success', 'Attendance saved successfully', 'success');
        },
        (error: any) => {
          console.error('Failed to save attendance:', error);
          Swal.fire('Error', 'Failed to save attendance', 'error');
        }
      );
    }
    
    onFileChange(event: any): void {
      const file = event.target.files[0];
      if (file) {
        this.attendanceFile = file;
        this.uploadAttendance(); 
      }
    }
  
    uploadAttendance(): void {
      if (this.attendanceFile) {
        const formData = new FormData();
        formData.append('attendance', this.attendanceFile, this.attendanceFile.name);
  
        this.http.post<any>(`${this.apiUrl}/batches/${this.selectedBatch!.batch_id}/attendance/upload`, formData).subscribe(
          (response: any) => {
            console.log('Attendance uploaded successfully:', response);
            Swal.fire('Success', 'Attendance uploaded successfully', 'success');
            this.loadBatchAttendance(this.selectedBatch!.batch_id.toString());
          },
          (error: any) => {
            console.error('Failed to upload attendance:', error);
            Swal.fire('Error', 'Failed to upload attendance', 'error');
          }
        );
      }
    }
  
    downloadSpreadsheet(): void {
      this.http.get(`${this.apiUrl}/batches/${this.selectedBatch!.batch_id}/spreadsheet`, { responseType: 'blob' }).subscribe(
        (blob: Blob) => {
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `attendance_${this.selectedBatch!.batch_id}.xlsx`;
          link.click();
          window.URL.revokeObjectURL(url);
          Swal.fire('Success', 'Spreadsheet downloaded successfully', 'success');
        },
        (error: any) => {
          console.error('Failed to download attendance spreadsheet:', error);
          Swal.fire('Error', 'Failed to download attendance spreadsheet', 'error');
        }
      );
    }
  }
  