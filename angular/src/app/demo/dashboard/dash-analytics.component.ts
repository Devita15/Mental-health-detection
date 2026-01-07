// angular import
import { Component, HostListener, ViewChild } from '@angular/core';
import { CUSTOM_ELEMENTS_SCHEMA, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { HttpClientModule, HttpClient, HttpHeaders } from '@angular/common/http';
import { CalendarModule, DateAdapter } from 'angular-calendar';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { FullCalendarModule } from '@fullcalendar/angular';
import dayGridPlugin from '@fullcalendar/daygrid';
import { Router } from '@angular/router';
import { adapterFactory } from 'angular-calendar/date-adapters/date-fns';
import interactionPlugin from '@fullcalendar/interaction'; 

// project import
import { SharedModule } from 'src/app/theme/shared/shared.module';
import { ApexTheme, NgApexchartsModule } from 'ng-apexcharts';
import { ProductSaleComponent } from './product-sale/product-sale.component';

import {
  ChartComponent,
  ApexAxisChartSeries,
  ApexNonAxisChartSeries,
  ApexChart,
  ApexXAxis,
  ApexDataLabels,
  ApexStroke,
  ApexYAxis,
  ApexLegend,
  ApexFill,
  ApexGrid,
  ApexPlotOptions,
  ApexTooltip,
  ApexMarkers
} from 'ng-apexcharts';
import { MatTableModule } from '@angular/material/table';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { CalendarOptions } from '@fullcalendar/core';
import Swal from 'sweetalert2';
// import { on } from 'events';
import { has } from 'lodash';
import { AuthService } from 'src/app/services/auth.service';
interface Birthday {
  type: string;
  id: number;
  name: string;
  date_of_birth: Date;
}
export type ChartOptions = {
  series: ApexAxisChartSeries | ApexNonAxisChartSeries;
  chart: ApexChart;
  xaxis: ApexXAxis;
  stroke: ApexStroke;
  dataLabels: ApexDataLabels;
  plotOptions: ApexPlotOptions;
  yaxis: ApexYAxis;
  tooltip: ApexTooltip;
  labels: string[];
  colors: string[];
  legend: ApexLegend;
  fill: ApexFill;
  grid: ApexGrid;
  markers: ApexMarkers;
  theme: ApexTheme;
};
interface BranchEnquiry {
  branch_name: string;
  total_count: number;
  today_count:number;
}

interface EnquiryResponse {
  total_enquiries: number;
  branch_enquiries: BranchEnquiry[];
}
@Component({
  selector: 'app-dash-analytics',
  standalone: true,
  imports: [SharedModule, NgApexchartsModule, ProductSaleComponent,CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule,MatIconModule,
    MatNativeDateModule, MatDatepickerModule, MatTableModule, CalendarModule, FullCalendarModule,MatButtonModule,HttpClientModule],
  templateUrl: './dash-analytics.component.html',
  styleUrls: ['./dash-analytics.component.scss'],
  providers: [DatePipe, CurrencyPipe],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export default class DashAnalyticsComponent implements OnInit{
  // public props
  @ViewChild('chart') chart!: ChartComponent;
  @ViewChild('customerChart') customerChart!: ChartComponent;
  chartOptions!: Partial<ChartOptions>;
  chartOptions_1!: Partial<ChartOptions>;
  chartOptions_2!: Partial<ChartOptions>;
  chartOptions_3!: Partial<ChartOptions>;
  calendarOptions: CalendarOptions;
  selectedDate: Date | undefined;
  analyticsData: any = {};
  viewDate: Date = new Date();
  eventForm: FormGroup;
  events: any[] = [];
  showForm: boolean = false;
  showDetailView: boolean = false;
  currentEventId: number | null = null;
  currentEventDetails: any = null;
  editMode: boolean = false;
  lowStockBooks: any[] = [];
  activeSection: string | null = null;
  birthdays: any[] = [];
  studentBirthdays: Birthday[] = [];
  employeeBirthdays: Birthday[] = [];
  successMessage: string = '';

 
  combinedMessages: string[] = [];
  constructor(  private fb: FormBuilder,private authService: AuthService,
    private http: HttpClient,
    private datePipe: DatePipe) {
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
        eventClick: this.handleEventClick.bind(this) // Handle event click
      };
    this.chartOptions = {
      chart: {
        height: 205,
        type: 'line',
        toolbar: {
          show: false
        }
      },
      dataLabels: {
        enabled: false
      },
      stroke: {
        width: 2,
        curve: 'smooth'
      },
      series: [
        {
          name: 'Arts',
          data: [20, 50, 30, 60, 30, 50]
        },
        {
          name: 'Commerce',
          data: [60, 30, 65, 45, 67, 35]
        }
      ],
      legend: {
        position: 'top'
      },
      xaxis: {
        type: 'datetime',
        categories: ['1/11/2000', '2/11/2000', '3/11/2000', '4/11/2000', '5/11/2000', '6/11/2000'],
        axisBorder: {
          show: false
        }
      },
      yaxis: {
        show: true,
        min: 10,
        max: 70
      },
      colors: ['#73b4ff', '#59e0c5'],
      fill: {
        type: 'gradient',
        gradient: {
          shade: 'light',
          gradientToColors: ['#4099ff', '#2ed8b6'],
          shadeIntensity: 0.5,
          type: 'horizontal',
          opacityFrom: 1,
          opacityTo: 1,
          stops: [0, 100]
        }
      },
      grid: {
        borderColor: '#cccccc3b'
      }
    };
    this.chartOptions_1 = {
      chart: {
        height: 150,
        type: 'donut'
      },
      dataLabels: {
        enabled: false
      },
      plotOptions: {
        pie: {
          donut: {
            size: '75%'
          }
        }
      },
      labels: ['New', 'Return'],
      series: [39, 10],
      legend: {
        show: false
      },
      tooltip: {
        theme: 'dark'
      },
      grid: {
        padding: {
          top: 20,
          right: 0,
          bottom: 0,
          left: 0
        }
      },
      colors: ['#4680ff', '#2ed8b6'],
      fill: {
        opacity: [1, 1]
      },
      stroke: {
        width: 0
      }
    };
    this.chartOptions_2 = {
      chart: {
        height: 150,
        type: 'donut'
      },
      dataLabels: {
        enabled: false
      },
      plotOptions: {
        pie: {
          donut: {
            size: '75%'
          }
        }
      },
      labels: ['New', 'Return'],
      series: [20, 15],
      legend: {
        show: false
      },
      tooltip: {
        theme: 'dark'
      },
      grid: {
        padding: {
          top: 20,
          right: 0,
          bottom: 0,
          left: 0
        }
      },
      colors: ['#fff', '#2ed8b6'],
      fill: {
        opacity: [1, 1]
      },
      stroke: {
        width: 0
      }
    };
    this.chartOptions_3 = {
      chart: {
        type: 'area',
        height: 145,
        sparkline: {
          enabled: true
        }
      },
      dataLabels: {
        enabled: false
      },
      colors: ['#ff5370'],
      fill: {
        type: 'gradient',
        gradient: {
          shade: 'dark',
          gradientToColors: ['#ff869a'],
          shadeIntensity: 1,
          type: 'horizontal',
          opacityFrom: 1,
          opacityTo: 0.8,
          stops: [0, 100, 100, 100]
        }
      },
      stroke: {
        curve: 'smooth',
        width: 2
      },
      series: [
        {
          data: [45, 35, 60, 50, 85, 70]
        }
      ],
      yaxis: {
        min: 5,
        max: 90
      },
      tooltip: {
        fixed: {
          enabled: false
        },
        x: {
          show: false
        },
        marker: {
          show: false
        }
      }
    };
  }
  ngOnInit(): void {
    this.getEnquiries();
    console.log('ProfileComponent Initialized');
    this.userRole = this.authService.getUserRole()[0];
    this.mo_no = this.authService.currentUserValue.mo_no;
    console.log('User Mobile Number (mo_no):', this.mo_no);
    if (this.mo_no) {
      this.loadProfileData();
    } else {
      console.error('User mobile number (mo_no) is undefined.');
    }
    this.http.get('http://localhost:3000/roles').subscribe((data: any) => {
      this.roles = data;
    });
    this.loadBatches();
    this.successMessage = localStorage.getItem('roleMessage') || '';
    if (this.successMessage) {
      setTimeout(() => {
        this.successMessage = '';
      }, 3000); 
    }
    localStorage.removeItem('roleMessage');
    this.loadAnalyticsData();
    this.loadEvents();
    this.fetchLowStockBooks();
    this.upcommingevents();
    this.fetchDueFees();
    this.fetchTotalRemainingFees();
  }

  getEnquiries(): void {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    
    this.http.get<any>('http://localhost:3005/enquiries', { headers }).subscribe(
      (response) => {
        this.totalEnquiries = response.total_enquiries;
        this.branchEnquiries = response.branch_enquiries;
        this.totalBranches = this.branchEnquiries.length;
      },
      (error) => {
        console.error('Error fetching enquiries:', error);
      }
    );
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
      this.showDetailView = true; // Show the detail view
      this.editMode = true;
    }, error => {
      console.error('Error fetching event details:', error);
    });
  }

  handleDateClick(arg: any) {
    this.eventForm.reset();
    this.eventForm.patchValue({ date_start: arg.dateStr });
    this.showForm = true;
    this.showDetailView = false;
    this.editMode = false;
  }

  dueFees: any[] = [];
apiUrl: string = 'http://localhost:8099/api/fees/due';

fetchTotalRemainingFees(): void {
  this.http.get<any>('http://localhost:8099/total-remaining-fees')
    .subscribe(
      data => {
        if (data.status) {
          this.analyticsData.totalRemainingFees = data.totalRemainingFees;
        } else {
          console.error('Failed to fetch total remaining fees');
        }
      },
      error => {
        console.error('Error fetching total remaining fees', error);
      }
    );
}
userRole!: string;
  profileData: any;
  mo_no!: string; // Unique identifier for the user
  role: string = '';
  roles: any[] = [];
loadProfileData() {
  const apiUrl = `http://localhost:3000/api/auth/api/users/${this.mo_no}`;
  this.http.get(apiUrl).subscribe(
    (data) => {
      this.profileData = data;

      // Ensure the date_of_birth is in correct format
      if (this.profileData.date_of_birth) {
        this.profileData.date_of_birth = this.formatDate(this.profileData.date_of_birth);
      }
    },
    (error) => {
      console.error('Error fetching profile data:', error);
      this.profileData = null;
    }
  );
}

  fetchLowStockBooks() {
    this.http.get<any[]>('http://localhost:8008/low-stock-books').subscribe(
      data => {
        this.lowStockBooks = data;
      },
      error => {
        console.error('Error fetching low stock books:', error);
      }
    );
  }

  loadAnalyticsData() {
    this.http.get<any>('http://localhost:8099/api/analytics').subscribe(
      (data) => {
        this.analyticsData = data;
      },
      (error) => {
        console.error('Error fetching analytics data', error);
      }
    );
  }
  cards = [
    {
      background: 'bg-c-blue',
      title: '',
      icon: 'icon-shopping-cart',
      text: 'Completed Orders',
      number: '486',
      no: '351'
    },
    {
      background: 'bg-c-green',
      title: 'Total Sales',
      icon: 'icon-tag',
      text: 'This Month',
      number: '1641',
      no: '213'
    },
    {
      background: 'bg-c-yellow',
      title: 'Revenue',
      icon: 'icon-repeat',
      text: 'This Month',
      number: '$42,56',
      no: '$5,032'
    },
    {
      background: 'bg-c-red',
      title: 'Total Profit',
      icon: 'icon-shopping-cart',
      text: 'This Month',
      number: '$9,562',
      no: '$542'
    }
  ];

  images = [
    {
      src: 'assets/images/gallery-grid/img-grd-gal-1.jpg',
      title: 'Old Scooter',
      size: 'PNG-100KB'
    },
    {
      src: 'assets/images/gallery-grid/img-grd-gal-2.jpg',
      title: 'Wall Art',
      size: 'PNG-150KB'
    },
    {
      src: 'assets/images/gallery-grid/img-grd-gal-3.jpg',
      title: 'Microphone',
      size: 'PNG-150KB'
    }
  ];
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
  ngAfterViewInit(): void {
    this.startMarqueeAnimation();
  }
  startMarqueeAnimation(): void {
    const marqueeContent = document.querySelector('.marquee-content') as HTMLElement;
    if (marqueeContent) {
      // Restart the animation
      marqueeContent.style.animation = 'none';
      marqueeContent.offsetHeight; // Trigger reflow
      marqueeContent.style.animation = '';
    }
  }
  upcommingevents(){
    this.http.get<any[]>('http://localhost:8099/api/upcoming-events')
    .subscribe((data: any[]) => {
      this.events = data;
    }, (error) => {
      console.error('Error fetching upcoming events', error);
    });
}


viewEvent(eventId: number) {
    this.currentEventId = eventId;
    if (isNaN(this.currentEventId)) {
      console.error('Invalid event ID:', eventId);
      return;
    }

    this.http.get<any>(`http://localhost:8057/api/events/${eventId}`).subscribe(event => {
      this.currentEventDetails = event;
      this.showDetailView = true;
      this.showForm = false;
    }, error => {
      console.error('Error fetching event details:', error);
    });
  }

  apiUrl1 = 'http://localhost:8099/todays-birthdays';

  fetchBirthdays(): void {
    this.http.get<Birthday[]>(this.apiUrl1).subscribe(
      data => {
        this.birthdays = data.map(item => ({
          ...item,
          date_of_birth: new Date(item.date_of_birth)
        }));
        console.log('Fetched birthdays:', this.birthdays);
  
        const today = new Date();
        const todayDate = today.getDate();
        const todayMonth = today.getMonth();
        const todayYear = today.getFullYear();
  
        this.studentBirthdays = this.birthdays.filter(b => {
          const birthday = new Date(b.date_of_birth);
          return b.type === 'Student' &&
                 birthday.getDate() === todayDate &&
                 birthday.getMonth() === todayMonth &&
                 birthday.getFullYear() === todayYear;
        });
  
        this.employeeBirthdays = this.birthdays.filter(b => {
          const birthday = new Date(b.date_of_birth);
          return b.type === 'Employee' &&
                 birthday.getDate() === todayDate &&
                 birthday.getMonth() === todayMonth &&
                 birthday.getFullYear() === todayYear;
        });
  
        console.log('Students with birthdays today:', this.studentBirthdays);
        console.log('Employees with birthdays today:', this.employeeBirthdays);
      },
      error => {
        console.error('Error fetching birthdays:', error);
      }
    );
  }
  onFileChange(event: any) {
    const file = event.target.files[0];
    this.eventForm.patchValue({
      image: file
    });
  }
  private formatDate(date: Date): string {
    return this.datePipe.transform(date, 'yyyy-MM-dd') || '';
  }
  isToday(date: Date): boolean {
    const today = new Date();
    return date.getDate() === today.getDate() &&
           date.getMonth() === today.getMonth() &&
           date.getFullYear() === today.getFullYear();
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
  apiFeesUrl: string = 'http://localhost:8099/api/fees/due';

  fetchDueFees(): void {
    console.log('Fetching due fees from:', this.apiFeesUrl);
    this.http.get<{ status: boolean, data: any[] }>(this.apiFeesUrl)
      .subscribe({
        next: (response) => {
          console.log('API Response:', response);
          if (response.status) {
            this.dueFees = response.data;
            this.updateMessages();
          } else {
            console.error('Failed to fetch due fees, status:', response.status);
          }
        },
        error: (error) => {
          console.error('Error fetching due fees:', error);
        }
      });
  }
  

  showSection(section: string): void {
    this.activeSection = section;
  }

  updateMessages(): void {
    this.combinedMessages = [];

    // Low Stock Books Messages
    this.lowStockBooks.forEach(book => {
      this.combinedMessages.push(`The book "${book.title}" has only ${book.remaining_stock} copies remaining in stock.`);
    });

    // Upcoming Events Messages
    this.events.forEach(event => {
      const startDate = this.datePipe.transform(event.date_start, 'short');
      const endDate = this.datePipe.transform(event.date_end, 'short');
      this.combinedMessages.push(`Upcoming Event: "${event.title}" at ${event.branch} from ${startDate} to ${endDate}.`);
    });

    // Missed Payment Notifications
    this.dueFees.forEach(student => {
      if (this.isMissedPayment(student)) {
        const missedDate = this.datePipe.transform(student.installment1_date, 'shortDate');
        this.combinedMessages.push(`${student.first_name} ${student.middle_name} ${student.last_name} has missed a fee payment due on ${missedDate}.`);
      }
      if (this.isApproachingDueDate(student)) {
        const dueDate = this.datePipe.transform(student.installment1_date, 'shortDate');
        this.combinedMessages.push(`${student.first_name} ${student.middle_name} ${student.last_name} has a fee installment due on ${dueDate}.`);
      }
    });
  }

  isMissedPayment(student: any): boolean {
    const today = new Date();
    const missedInstallment1 = new Date(student.installment1_date);
    return missedInstallment1 < today && student.installment1_status === 'Pending';
  }

  isApproachingDueDate(student: any): boolean {
    const today = new Date();
  
    const checkDueDate = (dueDate: string, status: string): boolean => {
      const due = new Date(dueDate);
      const timeDiff = due.getTime() - today.getTime();
      const dayDiff = timeDiff / (1000 * 3600 * 24);
      return dayDiff <= 2 && dayDiff >= 0 && status === 'Pending';
    };
  
    return (
      checkDueDate(student.installment1_date, student.installment1_status) ||
      checkDueDate(student.installment2_date, student.installment2_status) ||
      checkDueDate(student.installment3_date, student.installment3_status)
    );
  }
  @HostListener('window:scroll', [])
  onWindowScroll() {
    const backToTopButton = document.getElementById('back-to-top');
    if (window.pageYOffset > 10) { 
      backToTopButton!.style.display = 'block';
    } else {
      backToTopButton!.style.display = 'none';
    }
  }
  scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  batches: any[] = [];
  students: any[] = [];
  attendanceRecords: any[] = [];
  selectedBatch: string = '';
  fileToUpload: File | null = null;
  loadBatches(): void {
    this.http.get('http://localhost:8099/api/batches').subscribe(
      (data: any) => this.batches = data,
      error => console.error('Error loading batches', error)
    );
  }

  loadStudents(batchId: string): void {
    this.http.get(`http://localhost:8099/api/batches/${batchId}/students`).subscribe(
      (data: any) => this.students = data,
      error => console.error('Error loading students', error)
    );
  }

  loadAttendance(batchId: string): void {
    this.http.get(`http://localhost:8099/api/batches/${batchId}/attendance`).subscribe(
      (data: any) => this.attendanceRecords = data,
      error => console.error('Error loading attendance', error)
    );
  }

  onBatchChange(event: any): void {
    const batchId = event.target.value;
    this.selectedBatch = batchId;
    this.loadStudents(batchId);
    this.loadAttendance(batchId);
  }

  onFileChange1(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.fileToUpload = file;
    }
  }

  uploadFile(): void {
    if (this.fileToUpload && this.selectedBatch) {
      const formData = new FormData();
      formData.append('attendance', this.fileToUpload, this.fileToUpload.name);

      this.http.post(`http://localhost:8099/api/batches/${this.selectedBatch}/attendance/upload`, formData).subscribe(
        response => console.log('File uploaded successfully', response),
        error => console.error('Error uploading file', error)
      );
    } else {
      console.error('No file selected or batch not selected');
    }
  }

  downloadSpreadsheet(): void {
    this.http.get(`http://localhost:8099/api/batches/${this.selectedBatch}/spreadsheet`, { responseType: 'blob' }).subscribe(
      (data: Blob) => {
        const url = window.URL.createObjectURL(data);
        const a = document.createElement('a');
        a.href = url;
        a.download = `attendance_${this.selectedBatch}.xlsx`;
        a.click();
        window.URL.revokeObjectURL(url);
      },
      error => console.error('Error downloading spreadsheet', error)
    );
  }
  isDarkTheme = false;

  toggleTheme() {
    this.isDarkTheme = !this.isDarkTheme;
    document.body.classList.toggle('dark-theme', this.isDarkTheme);
  }
  totalEnquiries: number = 0;
  branchEnquiries: BranchEnquiry[] = [];

  // Example placeholders for statistics that might not come from the API
  totalBranches: number = 0; 
  totalAdmissions: number = 0; 
  totalRevenue: string = "$0"; 

}



