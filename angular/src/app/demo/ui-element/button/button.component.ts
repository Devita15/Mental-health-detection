import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormsModule, FormGroup, FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import BreadcrumbComponent from '../breadcrumb/breadcrumb.component';
import { Router, RouterModule } from '@angular/router';
import { HttpClient, HttpHeaders ,HttpClientModule } from '@angular/common/http';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { MatPaginator, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { StudentDialogComponent } from '../student-dialog/student-dialog.component';
import * as XLSX from 'xlsx'; 
import Swal from 'sweetalert2';
// import { IconModule } from '@coreui/icons-angular'; 
import { cilCopy } from '@coreui/icons'; 
@Component({
  selector: 'app-button',
  templateUrl: './button.component.html',
  styleUrls: ['./button.component.scss'],
  standalone: true,
  imports: [FormsModule, HttpClientModule, CommonModule, ReactiveFormsModule, BreadcrumbComponent,
    RouterModule, MatDialogModule,  MatIconModule,StudentDialogComponent, MatPaginatorModule ,MatIconModule],
})
export class ButtonComponent implements OnInit {
  displayedColumns: string[] = ['srl_no', 'full_name', 'mobile_no', 'course_interested', 'enquiry_date', 'next_follow_up_date', 'enquiry_status', 'actions'];
  dataSource = new MatTableDataSource<any>([]);
  
  // Assuming you have a method to format the data to include 'full_name'
  columns = [
    { key: 'srl_no', name: 'Sl', visible: true },
    { key: 'full_name', name: 'Name', visible: true },
    { key: 'mobile_no', name: 'Mobile No', visible: true },
    { key: 'course_interested', name: 'Course Interested', visible: true },
    { key: 'enquiry_date', name: 'Enquiry Date', visible: true },
    { key: 'next_follow_up_date', name: 'Next Follow Up Date', visible: true },
    { key: 'enquiry_status', name: 'Status', visible: true },
  ];
  icons = { cilCopy };
   showColumnMenu = false;
   @ViewChild(MatPaginator) paginator!: MatPaginator;
  showForm: boolean = false;
  editMode: boolean = false;
  studentForm!: FormGroup;
  StudentArray: any[] = [];
  studentArray: any[] = [];
  isResultLoaded = false;
  currentClientID = "";
  searchQuery: string = '';
  filteredClients: any[] = [];
  filteredStudents = [...this.studentArray];
  showFullCourseNameIndex: number | null = null;
  reverse: any;
  key: any;
  enquiries: any[] = [];
  tableView: 'table' | 'grid' = 'table';
  constructor(public dialog: MatDialog, private http: HttpClient, private formBuilder: FormBuilder, private router: Router) {
    this.filteredStudents = this.studentArray;
  }
  ngOnInit(): void {
    this.getEnquiries();
    this.filteredStudents = [...this.studentArray];
    this.refreshTableData();
  }
  toggleView(view: 'table' | 'grid'): void {
    this.tableView = view;
  }
  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
  }
  getEnquiries() {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    
    this.http.get<any>('http://localhost:3005/Allenquiries', { headers }).subscribe(
      (response) => {
        console.log('API Response:', response); 
        if (response.enquiries) {
          // Map the API response to match the expected structure
          this.enquiries = response.enquiries.map((enquiry: any) => ({
            srl_no: enquiry.srlNo,
            full_name: `${enquiry.firstName} ${enquiry.lastName}`,
            mobile_no: enquiry.mobileNo,
            course_interested: enquiry.courseInterested,
            enquiry_date: enquiry.enquiryDate,
            next_follow_up_date: enquiry.nextFollowUpDate,
            enquiry_status: enquiry.enquiryStatus,
            ...enquiry, // Include all other original properties if needed
          }));
          this.dataSource.data = this.enquiries; // Assign to dataSource
          this.filteredStudents = [...this.enquiries]; // Update filteredStudents for the table
        } else {
          console.error('No enquiries found');
        }
      },
      (error) => {
        console.error('Error fetching enquiries:', error);
      }
    );
  }
  
  

  onPageChange(event: PageEvent) {
    const pageIndex = event.pageIndex;
    const pageSize = event.pageSize;
  
    console.log("Page Index:", pageIndex);
    console.log("Page Size:", pageSize);
  
    this.sliceDataForPage(event.pageIndex, event.pageSize);
    
  }
  sliceDataForPage(pageIndex: number = 0, pageSize: number = 10): void {
    const startIndex = pageIndex * pageSize;
    const endIndex = startIndex + pageSize;
    this.filteredStudents = this.studentArray.slice(startIndex, endIndex);
    this.dataSource.data = this.filteredStudents; // Update the dataSource with the sliced data
  }

  showFullCourseName(studentId: number): void {
    this.showFullCourseNameIndex = this.showFullCourseNameIndex === studentId ? null : studentId;
  }
  refreshTableData(): void {
    this.getEnquiries();
  }

  sort(key: string): void {
    if (this.key === key) {
      this.reverse = !this.reverse;
    } else {
      this.key = key;
      this.reverse = false;
    }
    this.sortData();
  }

  toggleColumnMenu(): void {
    this.showColumnMenu = !this.showColumnMenu;
  }

  toggleColumn(key: string): void {
    const column = this.columns.find((col) => col.key === key);
    if (column) {
      column.visible = !column.visible;
    }
  }

  isColumnVisible(key: string): boolean {
    const column = this.columns.find((col) => col.key === key);
    return column ? column.visible : false;
  }

  sortData(): void {
    this.filteredStudents.sort((a, b) => {
      const valA = a[this.key];
      const valB = b[this.key];
      if (valA < valB) return this.reverse ? 1 : -1;
      if (valA > valB) return this.reverse ? -1 : 1;
      return 0;
    });
  }

  cancelEdit() {
    this.studentForm.reset();
    this.editMode = false;
  }
  Seedetails(enquiryId: number) {
    // Navigate to 'enquiry_details' with the enquiry_id as a route parameter
    this.router.navigate(['/enquiry_details', enquiryId]);
  }
  
  AddInquiry() {
    this.router.navigate(['/inquiry']);
  }
  ViewStudent(student: { id: any; }) {
    this.router.navigate(['student-detail', student.id]);
  }
  addEnquiry(){
    this.router.navigate(['/inquiry']);
  }
  EnquiriesList(){

  }
  openUpdateForm(student: { id: any }) {
    this.router.navigate(['inquiry', student.id]);
  }
}
