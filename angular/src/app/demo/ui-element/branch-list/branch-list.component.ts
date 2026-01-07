import { CommonModule, DatePipe } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatTableModule } from '@angular/material/table';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import Swal from 'sweetalert2';
import { AuthService } from 'src/app/services/auth.service';

import { StudentDialogComponent } from '../student-dialog/student-dialog.component';
import BreadcrumbComponent from '../breadcrumb/breadcrumb.component';

@Component({
  selector: 'app-branch-list',
  standalone: true,
  imports: [
    CommonModule, HttpClientModule, RouterModule, MatDialogModule, MatIconModule, MatPaginatorModule, MatTableModule,
    BreadcrumbComponent, StudentDialogComponent
  ],
  templateUrl: './branch-list.component.html',
  styleUrls: ['./branch-list.component.scss'],
  providers: [DatePipe],
})
export class BranchListComponent implements OnInit {
  appointments: any[] = [];
  filteredStudents: any[] = [];
  id: string = '';
  reverse: boolean = false;
  key: string = ''; // For sorting columns

  columns = [
    { key: 'appointment_id', name: 'ID', visible: true },
    { key: 'patient_name', name: 'Name', visible: true },
    { key: 'patient_email', name: 'Email', visible: true },
    { key: 'patient_phone_number', name: 'Contact', visible: true },
    { key: 'patient_address', name: 'Address', visible: true },
    { key: 'appointment_date', name: 'Appointment Date', visible: true },
    { key: 'appointment_time', name: 'Appointment Time', visible: true },
    { key: 'status', name: 'Status', visible: true },
  ];

  constructor(private http: HttpClient, private authService: AuthService) {}

  ngOnInit(): void {
    this.id = this.authService.currentUserValue.id;
    this.http
      .get(`http://localhost:3000/api/auth/api/doctor/appointments/${this.id}`)
      .subscribe(
        (response: any) => {
          if (response.appointments) {
            this.appointments = response.appointments;
            this.filteredStudents = this.appointments; // Set filteredStudents initially
            console.log('Appointments:', this.appointments); // Debugging log to check the data structure
          } else {
            console.error('No appointments found.');
          }
        },
        (error) => {
          console.error('Error fetching appointments:', error);
        }
      );
  }

  AddUser() {}

  // Function to update the appointment status
  updateAppointmentStatus(appointmentId: string, event: any) {
    console.log('Updating status for appointment with ID:', appointmentId); // Debugging log
    const newStatus = event.target.value;
    const url = `http://localhost:3000/api/auth/api/appointments/${appointmentId}/status`;
    const data = { status: newStatus };

    this.http.put(url, data).subscribe(
      (response: any) => {
        if (response.message === 'Appointment status updated successfully') {
          // Update the status in the local appointments array
          const updatedAppointment = this.appointments.find(
            (appt) => appt.id === appointmentId
          );
          if (updatedAppointment) {
            updatedAppointment.status = newStatus;
          }
          Swal.fire('Success', 'Appointment status updated!', 'success');
        } else {
          Swal.fire('Error', 'Failed to update status', 'error');
        }
      },
      (error) => {
        console.error('Error updating appointment status:', error);
        Swal.fire('Error', 'An error occurred while updating status', 'error');
      }
    );
  }

  deleteAppointment(appointmentId: string): void {
    if (confirm('Are you sure you want to delete this appointment?')) {
      this.http.delete(`http://localhost:3000/api/auth/api/appointments/${appointmentId}`, { 
      }).subscribe(
        response => {
          // Handle success
          Swal.fire('Success', 'Appointment deleted successfully!', 'success');
          // Optionally refresh the list of appointments or remove it from the list locally
          this.filteredStudents = this.filteredStudents.filter(appointment => appointment.id !== appointmentId);
        },
        error => {
          // Handle error
          Swal.fire('Error', 'Failed to delete appointment', 'error');
          console.error('Error deleting appointment:', error);
        }
      );
    }
  }
  

  sort(key: string) {
    this.reverse = this.key === key ? !this.reverse : false;
    this.key = key;
    this.filteredStudents.sort((a, b) => {
      if (a[key] < b[key]) {
        return this.reverse ? 1 : -1;
      } else if (a[key] > b[key]) {
        return this.reverse ? -1 : 1;
      } else {
        return 0;
      }
    });
  }

  isColumnVisible(column: string): boolean {
    const columnInfo = this.columns.find((col) => col.key === column);
    return columnInfo?.visible ?? false;
  }
}