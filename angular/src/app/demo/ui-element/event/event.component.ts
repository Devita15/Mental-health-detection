import { Component, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatTableModule } from '@angular/material/table';
import { CalendarModule } from 'angular-calendar';
import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import Swal from 'sweetalert2';
import { Router } from '@angular/router';
import { FullCalendarModule } from '@fullcalendar/angular';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import { CalendarOptions } from '@fullcalendar/core';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-event',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule,MatIconModule,
    MatNativeDateModule, MatDatepickerModule, MatTableModule, CalendarModule, FullCalendarModule,MatButtonModule,HttpClientModule
  ],
  templateUrl: './event.component.html',
  styleUrls: ['./event.component.scss'],
  providers: [DatePipe, CurrencyPipe],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class EventComponent implements OnInit {
  eventForm: FormGroup;
  events: any[] = [];
  showForm: boolean = false;
  showDetailView: boolean = false;
  currentEventId: number | null = null;
  currentEventDetails: any = null;
  editMode: boolean = false;
  calendarOptions: CalendarOptions;

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private datePipe: DatePipe
  ) {
    this.eventForm = this.fb.group({
      branch: [''],
      title: [''],
      type: [''],
      date_start: [''],
      date_end: [''],
      description: [''],
      created_by: [''],
      image: ['']
    });

    this.calendarOptions = {
      initialView: 'dayGridMonth',
      plugins: [dayGridPlugin, interactionPlugin],
      dateClick: this.handleDateClick.bind(this),
      events: [],
      eventClick: this.handleEventClick.bind(this)
    };
  }

  ngOnInit() {
    this.loadEvents();
  }

  loadEvents() {
    this.http.get<any[]>('http://localhost:8057/api/events').subscribe(data => {
      this.events = data;
      this.calendarOptions.events = this.events.map(event => ({
        id: event.event_id.toString(), 
        start: new Date(event.date_start),
        end: new Date(event.date_end),
        title: event.title,
        color: '#ad2121',
        allDay: true,
        extendedProps: {
          event_id: event.event_id 
        }
      }));
    });
  }

  handleDateClick(arg: any) {
    this.eventForm.reset();
    this.eventForm.patchValue({ date_start: arg.dateStr });
    this.showForm = true;
    this.showDetailView = false;
    this.editMode = false;
  }

  handleEventClick(arg: any) {
    const eventId = +arg.event.extendedProps.event_id;
    if (isNaN(eventId)) {
      console.error('Invalid event ID:', arg.event.extendedProps.event_id);
      return;
    }

    this.currentEventId = eventId;

    this.http.get<any>(`http://localhost:8057/api/events/${this.currentEventId}`).subscribe(event => {
      this.currentEventDetails = event;
      this.eventForm.patchValue({
        branch: event.branch,
        title: event.title,
        type: event.type,
        date_start: this.formatDate(event.date_start),
        date_end: this.formatDate(event.date_end),
        description: event.description,
        created_by: event.created_by
      });
      this.showForm = false;
      this.showDetailView = true; 
      this.editMode = true;
    }, error => {
      console.error('Error fetching event details:', error);
    });
  }

  onFileChange(event: any) {
    const file = event.target.files[0];
    this.eventForm.patchValue({
      image: file
    });
  }

  onSubmit() {
    const formData = new FormData();
    formData.append('branch', this.eventForm.get('branch')?.value || '');
    formData.append('title', this.eventForm.get('title')?.value || '');
    formData.append('type', this.eventForm.get('type')?.value || '');

    const date_start = this.eventForm.get('date_start')?.value ? this.formatDate(this.eventForm.get('date_start')?.value) : '';
    const date_end = this.eventForm.get('date_end')?.value ? this.formatDate(this.eventForm.get('date_end')?.value) : '';

    formData.append('date_start', date_start);
    formData.append('date_end', date_end);
    formData.append('description', this.eventForm.get('description')?.value || '');
    formData.append('created_by', this.eventForm.get('created_by')?.value || '');

    const fileControl = this.eventForm.get('image')!;
    if (fileControl && fileControl.value) {
      formData.append('image', fileControl.value);
    }

    if (this.editMode && this.currentEventId !== null) {
      this.http.put(`http://localhost:8057/api/events/${this.currentEventId}`, formData).subscribe(
        response => {
          this.showToast('Event updated successfully', 'success');
          this.loadEvents();
          this.eventForm.reset();
          this.showForm = false;
          this.editMode = false;
        },
        error => {
          this.showToast('Error updating event', 'error');
          console.error('Error updating event:', error);
        }
      );
    } else {
      this.http.post('http://localhost:8057/api/events', formData).subscribe(
        response => {
          this.showToast('Event added successfully', 'success');
          this.loadEvents();
          this.eventForm.reset();
          this.showForm = false;
        },
        error => {
          this.showToast('Error adding event', 'error');
          console.error('Error adding event:', error);
        }
      );
    }
  }

  editEvent(): void {
    this.showForm = true;
    this.showDetailView = false;
    this.editMode = true;
  }

  viewEvent(eventId: number) {
    this.currentEventId = eventId;
    if (isNaN(this.currentEventId)) {
      console.error('Invalid event ID:', eventId);
      return;
    }

    this.http.get<any>(`http://localhost:8057/api/events/${eventId}`).subscribe(event => {
      console.log('Event details:', event);
      this.currentEventDetails = event;
      this.showDetailView = true;
      this.showForm = false;
    }, error => {
      console.error('Error fetching event details:', error);
    });
  }

  deleteEvent(eventId: number): void {
    if (!eventId) {
      console.error('Invalid event ID');
      return;
    }
  
    Swal.fire({
      title: 'Are you sure?',
      text: 'This action cannot be undone!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'No, cancel'
    }).then((result) => {
      if (result.isConfirmed) {
        this.http.delete(`http://localhost:8057/api/events/${eventId}`).subscribe(
          response => {
            this.showToast('Event deleted successfully', 'success');
            this.loadEvents();
            this.showForm = false;
            this.showDetailView = false;
          },
          error => {
            this.showToast('Error deleting event', 'error');
            console.error('Error deleting event:', error);
          }
        );
      } else if (result.dismiss === Swal.DismissReason.cancel) {
        Swal.fire('Cancelled', 'Your event is safe :)', 'info');
      }
    });
  }
  

  close(): void {
    Swal.fire({
      title: 'Are you sure?',
      text: 'You will lose unsaved changes!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, close it!',
      cancelButtonText: 'No, keep it'
    }).then((result) => {
      if (result.value) {
        this.eventForm.reset();
        this.showForm = false;
        this.showDetailView = false;
      } else if (result.dismiss === Swal.DismissReason.cancel) {
        Swal.fire('Cancelled', 'Your form remains open :)', 'info');
      }
    });
  }

  private formatDate(date: Date): string {
    return this.datePipe.transform(date, 'yyyy-MM-dd') || '';
  }

  private showToast(message: string, icon: 'success' | 'error' | 'info' | 'warning') {
    Swal.fire({
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 3000,
      icon: icon,
      title: message
    });
  }
}
