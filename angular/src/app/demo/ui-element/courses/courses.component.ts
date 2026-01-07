import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormsModule, FormGroup, FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import BreadcrumbComponent from '../breadcrumb/breadcrumb.component';
import { Router, RouterModule } from '@angular/router';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { StudentDialogComponent } from '../student-dialog/student-dialog.component';
import { MatIconModule } from '@angular/material/icon';
import * as XLSX from 'xlsx'; 
import Swal from 'sweetalert2';
import { AuthService } from 'src/app/services/auth.service';

@Component({
  selector: 'app-courses',
  standalone: true,
  imports: [FormsModule, HttpClientModule, CommonModule, ReactiveFormsModule, BreadcrumbComponent,
    RouterModule, MatDialogModule, MatIconModule, StudentDialogComponent, MatPaginatorModule],
  templateUrl: './courses.component.html',
  styleUrls: ['./courses.component.scss']
})
export class CoursesComponent implements OnInit {
  filterStudents($event: Event) {
    throw new Error('Method not implemented.');
  }
  columns = [
    { key: 'course_id', name: 'Course_ID', visible: true },
    { key: 'course_name', name: 'Course_Name', visible: true },
    { key: 'course_fee', name: 'Course_Fee', visible: true },
    { key: 'course_duration', name: 'Course Duration', visible: true },
  ];
  CourseArray: any[] = [];
  courseArray: any[] = [];
  showColumnMenu = false; 
  filteredCourses = [...this.courseArray];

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
        Swal.fire('Success', 'Table content copied to clipboard!', 'success');
      }
    } else {
      console.error('Table with ID #httptrace-table not found.');
      Swal.fire('Error', 'Table with ID #httptrace-table not found.', 'error');
    }
  }

  PrintPDF(): void {
    const apiUrl = 'http://localhost:8099/courses';

    this.http.get(apiUrl).subscribe(
      (data: any) => {
        const doc = new jsPDF({
          orientation: 'landscape',
          unit: 'mm',
          format: 'a4',
        });

        const headers = ['Sr.No', 'Course Name', 'Course_Fee','Course Duration'];
        const body = data.data.map((item: any, index: number) => [
          index + 1,
          item.course_name,
          item.course_fee,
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
        Swal.fire('Error', 'Error fetching data', 'error');
      }
    );
  }

  editStudent(_t43: any) {
    throw new Error('Method not implemented.');
  }

  AddInquiry() {
    this.router.navigate(['/addcourses']);
  }

  ViewStudent(student: { id: any; }) {
    this.router.navigate(['student-detail', student.id]); 
  }

  openUpdateForm(student: { id: any }) {
    this.router.navigate(['inquiry', student.id]);
  }

  showForm: boolean = false;
  editMode: boolean = false;
  courseForm!: FormGroup; 
  FeesArray: any[] = [];
  feesArray: any[] = [];
  isResultLoaded = false;
  currentClientID = "";
  searchQuery: string = '';
  // filteredCourses = [...this.courseArray]; 
  userRole: string[] = [];
  constructor(public dialog: MatDialog, private http: HttpClient, private formBuilder: FormBuilder, private router: Router,private authService: AuthService) {
    this.filteredCourses = this.courseArray;
  }
 

  getAllCourses(): void {
    this.http.get("http://localhost:8099/courses")
      .subscribe((resultData: any) => {
        this.isResultLoaded = true;
        this.courseArray = resultData.data;
        this.filteredCourses = [...this.courseArray]; 
        console.log("Fetched courses data:", this.courseArray); 
      },
      (error) => {
        console.error("Error fetching data:", error);
        this.isResultLoaded = false;
        Swal.fire('Error', 'Error fetching courses data', 'error');
      });
  }

  ngOnInit(): void {
    this.getAllCourses();
    this.filteredCourses = [...this.courseArray]; 
    this.refreshTableData();
    this.userRole = this.authService.getUserRole();
  }
  isTeacher(): boolean {
    return this.userRole.includes('teacher');  // Check if 'teacher' is in the array
  }

  DownLoadPDF(): void {
    const apiUrl = 'http://localhost:8099/courses';

    this.http.get(apiUrl).subscribe(
      (data: any) => {
        const doc = new jsPDF({
          orientation: 'landscape',
          unit: 'mm',
          format: 'a4',
        });

        const headers = ['Sr.No', 'Course Name', 'Course_Fee','Course Duration'];
        const body = data.data.map((item: any, index: number) => [
          index + 1,
          item.course_name,
          item.course_fee,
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

        doc.save('CoursesTable.pdf');
        Swal.fire('Success', 'PDF downloaded successfully', 'success');
      },
      (error) => {
        console.error('Error fetching data:', error);
        Swal.fire('Error', 'Error fetching data for PDF download', 'error');
      }
    );
  }

  refreshTableData(): void {
    this.getAllCourses();
  }

  key = 'id';
  reverse: boolean = false;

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
    this.filteredCourses.sort((a, b) => {
      const valA = a[this.key];
      const valB = b[this.key];
      if (valA < valB) return this.reverse ? 1 : -1;
      if (valA > valB) return this.reverse ? -1 : 1;
      return 0; 
    });
  }

  exportTableToExcel(): void {
    const apiUrl = 'http://localhost:8099/courses';

    this.http.get(apiUrl).subscribe(
      (data: any) => {
        const tableData = data.data.map((item: any, index: number) => ({
          'Sr.No': index + 1,
          'Course_name': item.course_name,
          'Course_fee': item.course_fee,
        }));

        const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(tableData);
        const workbook: XLSX.WorkBook = { Sheets: { 'data': worksheet }, SheetNames: ['data'] };
        const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
        this.saveExcelFile(excelBuffer, 'exported_data.xlsx');
        Swal.fire('Success', 'Data exported to Excel successfully', 'success');
      },
      (error) => {
        console.error('Error fetching data:', error);
        Swal.fire('Error', 'Error fetching data for Excel export', 'error');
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

  cancelEdit() {
    this.courseForm.reset();
    this.editMode = false;
  }

  deleteCourse(course: any): void {
    Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!'
    }).then((result) => {
      if (result.isConfirmed) {
        this.http.delete("http://localhost:8099/courses/" + course.course_id)
          .subscribe(
            () => {
              Swal.fire('Deleted!', 'Course has been deleted.', 'success');
              this.getAllCourses(); // Refresh the course list after deletion
            },
            (error) => {
              console.error("Error deleting course:", error);
              Swal.fire('Error', 'Failed to delete course. Please try again.', 'error');
            }
          );
      }
    });
  }

  filterCourses(event: any): void {
    const searchTerm = event.target.value.toLowerCase(); 
    if (searchTerm === '') {
      this.filteredCourses = [...this.courseArray]; 
    } else {
      this.filteredCourses = this.courseArray.filter(course =>
        Object.values(course).some(value =>
          typeof value === 'string' && value.toLowerCase().includes(searchTerm)
        )
      );
    }
    console.log("Filtered courses:", this.filteredCourses); 
  }
}

