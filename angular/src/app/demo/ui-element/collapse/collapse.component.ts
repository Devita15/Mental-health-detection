import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormsModule, FormGroup, FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import BreadcrumbComponent from '../breadcrumb/breadcrumb.component';
import { Router, RouterModule } from '@angular/router';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { MatPaginator, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { StudentDialogComponent } from '../student-dialog/student-dialog.component';
import * as XLSX from 'xlsx'; 
import Swal from 'sweetalert2';



@Component({
  selector: 'app-collapse',
  standalone: true,
  imports: [FormsModule,HttpClientModule,CommonModule,ReactiveFormsModule,BreadcrumbComponent,
    RouterModule,MatDialogModule,MatIconModule,StudentDialogComponent,MatPaginatorModule],
  templateUrl: './collapse.component.html',
  styleUrls: ['./collapse.component.scss'],
  providers: [DatePipe, CurrencyPipe] 

})
export default class CollapseComponent implements OnInit {
  date: any;
  courses: string[] = [];
  selectedCourse: string = '';
courseList: any;

  getGenderBadgeClass(gender: string): string {
    switch (gender.toLowerCase()) {
      case 'male':
        return 'badge badge-solid-blue';
      case 'female':
        return 'badge badge-solid-pink';
      case 'non-binary':
        return 'badge badge-solid-purple';
      default:
        return 'badge';
    }
  }
  
  columns = [
    { key: 'passport_photo', name: 'Photo', visible: true },
    { key: 'batch_code', name: 'Batch', visible: true },
    { key: 'first_name middle_name last_name', name: 'Name', visible: true },
    { key: 'email_id', name: 'Email', visible: true },
    { key: 'gender', name: 'Gender', visible: true },
    { key: 'mobile_no', name: 'Mobile', visible: true },
    { key: 'date', name: 'Admission Date', visible: true },
    { key: 'course_name', name: 'Course', visible: true },
  ];

  showColumnMenu = false;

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
  

  PrintPDF(): void {
    const apiUrl = 'http://localhost:8099/api/students_registration';

    this.http.get(apiUrl).subscribe(
      (data: any) => {
        const doc = new jsPDF({
          orientation: 'landscape',
          unit: 'mm',
          format: 'a4',
        });

        const headers = ['id', 'Batch', 'Name', 'Email', 'Gender', 'Mobile', 'Admission Date', 'Course'];
        const body = data.data.map((item: any, index: number) => [
          index + 1,
          item.batch_code,
          `${item.first_name} ${item.middle_name} ${item.last_name}`,
          item.email_id,
          item.gender,
          item.mobile_no,
          item.date,
          item.course_name,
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

        doc.autoPrint();
        window.open(doc.output('bloburl'), '_blank');
      },
      (error) => {
        console.error('Error fetching data:', error);
      }
    );
  }

  AddRegistration() {
    this.router.navigate(['/registration']);
  }

  ViewStudent(student: { id: any; }) {
    this.router.navigate(['student-detail', student.id]);
  }

  showForm: boolean = false;
  editMode: boolean = false;

  studentForm!: FormGroup;
  StudentArray: any[] = [];
  studentArray:any[] = [];
  isResultLoaded = false;
  currentStudentID = "";
  searchQuery: string = '';
  filteredClients: any[] = [];
  filteredStudents = [...this.studentArray];

  constructor(
    public dialog: MatDialog,
    public datePipe: DatePipe,
    private http: HttpClient,
    private formBuilder: FormBuilder,
    private router: Router
  ) {
    this.filteredStudents = this.studentArray;
  }

  ngOnInit(): void {
    this.getAllStudent();
    this.filteredStudents = [...this.studentArray];
    this.refreshTableData();
  }

  formatDate(dateString: string): string {
    return this.datePipe ? this.datePipe.transform(dateString, 'dd/MM/yyyy') || dateString : dateString;
  }

  DownLoadPDF(): void {
    const apiUrl = 'http://localhost:8099/api/students_registration';

    this.http.get(apiUrl).subscribe(
      (data: any) => {
        const doc = new jsPDF({
          orientation: 'landscape',
          unit: 'mm',
          format: 'a4',
        });

        const headers = ['id', 'Batch', 'Name', 'Email', 'Gender', 'Mobile', 'Admission Date', 'Course'];
        const body = data.data.map((item: any, index: number) => [
          index + 1,
          item.batch_code,
          `${item.first_name} ${item.middle_name} ${item.last_name}`,
          item.email_id,
          item.gender,
          item.mobile_no,
          item.date,
          item.course_name,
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

        doc.save('StudentTable.pdf');
      },
      (error) => {
        console.error('Error fetching data:', error);
      }
    );
  }
  
  showFullCourseNameIndex:number | null = null;
  showFullCoursename(studentId:number):void{
    this.showFullCourseNameIndex = this.showFullCourseNameIndex === studentId? null: studentId;
  }
  
  getAllStudent() {
    this.http.get("http://localhost:8099/api/students_registration")
      .subscribe((resultData: any) => {
        this.isResultLoaded = true;
        this.studentArray = resultData.data;
        this.filteredStudents = [...this.studentArray];
        this.courses = [...new Set(this.studentArray.map(student => student.course_name))]; 
        console.log("Fetched student_regi data:", this.studentArray);
      },
      (error) => {
        console.error("Error fetching data:", error);
        this.isResultLoaded = false;
      });
  }
  
  refreshTableData() :void{
    this.getAllStudent();
  }
  
  key='id';
  reverse:boolean=false;
  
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

  exportTableToExcel(): void {
    const apiUrl = 'http://localhost:8099/api/students_registration';

    this.http.get(apiUrl).subscribe(
      (data: any) => {
        const tableData = data.data.map((item: any, index: number) => ({
          'Sr.No': index + 1,
          'Name': item.first_name + ' ' + item.middle_name + ' ' + item.last_name,
          'Email': item.email_id,
          'Gender': item.gender,
          'Mobile': item.mobile_no,
          'Admission Date': item.date,
          'Course': item.course_name,
        }));

        const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(tableData);
        const workbook: XLSX.WorkBook = { Sheets: { 'data': worksheet }, SheetNames: ['data'] };
        const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
        this.saveExcelFile(excelBuffer, 'exported_data.xlsx');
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

  deleteStudent(data: any): void {
    Swal.fire({
      title: 'Are you sure?',
      text: 'You will not be able to recover this student data!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!'
    }).then((result) => {
      if (result.isConfirmed) {
        this.http.delete(`http://localhost:8099/api/students_registration/delete/${data.registration_no}`)
          .subscribe((resultData: any) => {
            Swal.fire(
              'Deleted!',
              'Student inquiry has been deleted.',
              'success'
            );
            this.getAllStudent();
          });
      }
    });
  }
  filterStudents(event: any){
    const searchTerm = event.target.value.toLowerCase();
    if (searchTerm === '') {
      this.filteredStudents = [...this.studentArray];
    } else {
      this.filteredStudents = this.studentArray.filter(student =>
        student.first_name.toLowerCase().includes(searchTerm) ||
        student.middle_name.toLowerCase().includes(searchTerm) ||
        student.last_name.toLowerCase().includes(searchTerm) ||
        student.email_id.toLowerCase().includes(searchTerm) ||
        student.course_name.toLowerCase().includes(searchTerm)
      );
    }
  
  }

  filterByCourse(event: Event): void {
    const selectElement = event.target as HTMLSelectElement;
    this.selectedCourse = selectElement.value;
    this.applyCourseFilter();
  }

  applyCourseFilter(): void {
    if (!this.selectedCourse) {
      
      this.getAllStudent();
    } else {
     
      this.filteredStudents = this.filteredStudents.filter(student =>
        student.course_name === this.selectedCourse
      );
    }
  }
}
