import { Component, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatTableModule } from '@angular/material/table';
import { CalendarModule } from 'angular-calendar';
import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import jsPDF from 'jspdf';
import { MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule } from '@angular/material/paginator';
import { Router, RouterModule } from '@angular/router';
import BreadcrumbComponent from '../breadcrumb/breadcrumb.component';
import { StudentDialogComponent } from '../student-dialog/student-dialog.component';
import Swal from 'sweetalert2';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
interface Event {
  event_id: number;
  branch: string;
  title: string;
  type: string;
  date_start: string;
  date_end: string;
  description: string;
  image_path: string;
  created_by: string;
  created_at: string;
}
@Component({
  selector: 'app-event-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule,
    MatNativeDateModule, MatDatepickerModule, MatTableModule, CalendarModule,FormsModule, HttpClientModule, CommonModule, ReactiveFormsModule, BreadcrumbComponent,
    RouterModule, MatDialogModule, MatIconModule, StudentDialogComponent, MatPaginatorModule],
  templateUrl: './event-list.component.html',
  styleUrls: ['./event-list.component.scss'],
  providers: [DatePipe, CurrencyPipe],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class EventListComponent implements OnInit {

  
// filterEvent($event: Event) {
// throw new Error('Method not implemented.');
// }

  eventForm: FormGroup;
  events: any[] = [];
  displayedColumns: string[] = ['branch', 'title', 'type', 'date_start', 'date_end', 'description', 'image_path', 'created_by', 'created_at'];
  EventArray: any[] = [];
  viewDate: Date = new Date();
  calendarView: 'month' | 'week' | 'day' = 'month';
  eventsCalendar: any[] = [];
  filteredEvents = [...this.EventArray];
  isResultLoaded = false;
  showColumnMenu: boolean = false; 
  columns = [
    { key: 'branch', name: 'Branch', visible: true },
    { key: 'title', name: 'Title', visible: true },
    { key: 'type', name: 'Type', visible: true },
    { key: 'date_start', name: 'Start Date', visible: true },
    { key: 'date_end', name: 'End Date', visible: true },
    { key: 'description', name: 'Description', visible: true },
    { key: 'image_path', name: 'Image', visible: true },
    { key: 'created_by', name: 'Created By', visible: true },
    { key: 'created_at', name: 'Created At', visible: true }
  ];

  key: string = 'branch'; 
  reverse: boolean = false;
  constructor(private fb: FormBuilder, private http: HttpClient, private datePipe: DatePipe, private router: Router) {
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
  }

  ngOnInit() {
    this.loadEvents();
  }
  isColumnVisible(columnKey: string): boolean {
    const column = this.columns.find(col => col.key === columnKey);
    return column ? column.visible : false;
  }
  sort(key: string): void {
    this.reverse = (this.key === key) ? !this.reverse : false;
    this.key = key;
    this.filteredEvents.sort((a, b) => {
      if (a[key] < b[key]) {
        return this.reverse ? 1 : -1;
      } else if (a[key] > b[key]) {
        return this.reverse ? -1 : 1;
      } else {
        return 0;
      }
    });
  }
  loadEvents() {
    this.http.get<Event[]>("http://localhost:8057/api/events")
      .subscribe((resultData) => {
        this.isResultLoaded = true;
        this.EventArray = resultData;
        this.filteredEvents = [...this.EventArray];
      },
      (error) => {
        console.error("Error fetching data:", error);
        this.isResultLoaded = false;
      });
  }
  
  
  onFileChange(event: any) {
    const file = event.target.files[0];
    this.eventForm.patchValue({
      image: file
    });
  }
  PrintPDF(): void {
    const apiUrl = 'http://localhost:8057/api/events';
  
    this.http.get<any[]>(apiUrl).subscribe(
      async (data) => {
        console.log('API Response:', data);
  
        const doc = new jsPDF({
          orientation: 'landscape',
          unit: 'mm',
          format: 'a4',
        });
  
        const headers = ['Branch', 'Title', 'Type', 'Start Date', 'End Date', 'Description', 'Created By','Created At'];
  
        // Fetch images and convert to base64
        const images: { base64: string, index: number }[] = [];
        const body = await Promise.all(data.map(async (item, index) => {
          // const base64Image = await this.getBase64ImageFromURL('http://localhost:8057' + item.image_path);
          // images.push({ base64: base64Image, index: index });
  
          return [
            item.branch,
            item.title,
            item.type,
            item.date_start,
            item.date_end,
            item.description,
            item.created_by,
            item.created_at
            // '' // Placeholder for image column
          ];
        }));
  
        // Create the table
        autoTable(doc, {
          head: [headers],
          body: body,
          headStyles: {
            halign: 'center',
            fillColor: [0, 123, 255],
            textColor: [255, 255, 255],
          },
          styles: {
            font: 'helvetica',
            fontSize: 9,
            cellPadding: 3,
            lineWidth: 0.25,
            lineColor: [150, 150, 150],
          },
          didDrawCell: (data) => {
            // Ensure we're dealing with the correct cell
            if (data.column.index === 7 && data.row.index !== undefined) {
              const imgData = images.find(img => img.index === data.row.index);
              if (imgData) {
                const imgWidth = 20; // Set desired width
                const imgHeight = 20; // Set desired height
                const xOffset = data.cell.x + (data.cell.width - imgWidth) / 2;
                const yOffset = data.cell.y + (data.cell.height - imgHeight) / 2;
  
                // Draw image only if it is the image column
                if (data.row.index !== undefined) {
                  doc.addImage(imgData.base64, 'JPEG', xOffset, yOffset, imgWidth, imgHeight);
                }
              }
            }
          }
        });
  
        doc.autoPrint();
        window.open(doc.output('bloburl'), '_blank');
      },
      (error) => {
        console.error('Error fetching data:', error);
      }
    );
  }
  
  getBase64ImageFromURL(url: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.setAttribute('crossOrigin', 'anonymous');
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0);
        const dataURL = canvas.toDataURL('image/jpeg');
        resolve(dataURL);
      };
      img.onerror = error => reject(error);
      img.src = url;
    });
  }
  
  
  
  

  CopyTable(): void {
    const tableElement = document.querySelector('#httptrace-table') as HTMLTableElement;
  
    if (tableElement) {
      const range = document.createRange();
      range.selectNodeContents(tableElement);
      const selection = window.getSelection();
      if (selection) {
        selection.removeAllRanges();
        selection.addRange(range);
        document.execCommand('copy');
        selection.removeAllRanges();
        Swal.fire({
          icon: 'success',
          title: 'Copied!',
          text: 'Table content copied to clipboard!',
        });
      }
    } else {
      console.error('Table with ID #httptrace-table not found.');
      Swal.fire({
        icon: 'error',
        title: 'Oops...',
        text: 'Table with ID #httptrace-table not found!',
      });
    }
  }

  DownLoadPDF(): void {
    const apiUrl = 'http://localhost:8057/api/events';

    this.http.get(apiUrl).subscribe(
      (data: any) => {
        console.log('API Response:', data);
    
        if (!data || !Array.isArray(data)) {
          console.error('Unexpected data format');
          return;
        }
    
        const doc = new jsPDF({
          orientation: 'landscape',
          unit: 'mm',
          format: 'a4',
        });
    
        const headers = ['Branch', 'Title', 'Type', 'Start Date', 'End Date', 'Description', 'Created By', 'Created At'];
        const body = data.map((item: any) => [
          item.branch,
          item.title,
          item.type,
          item.date_start,
          item.date_end,
          item.description,
          item.created_by,
          item.created_at
        ]);
    
        autoTable(doc, {
          head: [headers],
          body: body,
          headStyles: {
            halign: 'center',
            fillColor: [0, 123, 255],
            textColor: [255, 255, 255],
          },
          styles: {
            font: 'helvetica',
            fontSize: 9,
            cellPadding: 2,
            lineWidth: 0.25,
            lineColor: [150, 150, 150],
          },
        });
    
        doc.save('Event.pdf');
      },
      (error) => {
        console.error('Error fetching data:', error);
      }
    );
    
  }    
  AddEvent() {
    this.router.navigate(['/event']);
  }
  exportTableToExcel(): void {
    const apiUrl = 'http://localhost:8057/api/events';
  
    this.http.get<Event[]>(apiUrl).subscribe(
      (response: Event[]) => {
        if (response && response.length > 0) {
          const tableData = response.map((item: Event) => ({
            'Branch': item.branch,
            'Title': item.title,
            'Type': item.type,
            'Start Date': item.date_start,
            'End Date': item.date_end,
            'Description': item.description,
            'Created By': item.created_by,
            'Created At': item.created_at
          }));
  
          const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(tableData);
          const workbook: XLSX.WorkBook = { Sheets: { 'data': worksheet }, SheetNames: ['data'] };
          const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
          this.saveExcelFile(excelBuffer, 'exported_data.xlsx');
        } else {
          console.error('No data available to export');
        }
      },
      (error) => {
        console.error('Error fetching data:', error);
      }
    );
  }
  
  
  saveExcelFile(buffer: any, fileName: string): void {
    const data: Blob = new Blob([buffer], { type: 'application/octet-stream' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(data);
    link.download = fileName;
    link.click();
  }
toggleColumnMenu(): void {
    this.showColumnMenu = !this.showColumnMenu;
  }

  toggleColumn(columnKey: string): void {
    const column = this.columns.find(col => col.key === columnKey);
    if (column) {
      column.visible = !column.visible;
    }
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

  filterEvent(event: any){
    const searchTerm = event.target.value.toLowerCase();
    if (searchTerm === '') {
      this.filteredEvents = [...this.EventArray];
    } else {
      this.filteredEvents = this.filteredEvents.filter(event =>
        event.title.toLowerCase().includes(searchTerm) ||
        event.created_by.toLowerCase().includes(searchTerm) ||
      event.branch.toLowerCase().includes(searchTerm) 
      );
    }
  }
}
