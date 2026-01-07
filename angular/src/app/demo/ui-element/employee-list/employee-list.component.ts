import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginator, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { Router, RouterModule } from '@angular/router';
import BreadcrumbComponent from '../breadcrumb/breadcrumb.component';
import { StudentDialogComponent } from '../student-dialog/student-dialog.component';
import { MatTableDataSource } from '@angular/material/table';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import Swal from 'sweetalert2'; 
import { AuthService } from 'src/app/services/auth.service';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [FormsModule, HttpClientModule, CommonModule, ReactiveFormsModule, BreadcrumbComponent,
    RouterModule, MatDialogModule, MatIconModule, StudentDialogComponent, MatPaginatorModule],
  templateUrl: './employee-list.component.html',
  styleUrls: ['./employee-list.component.scss']
})
export class EmployeeListComponent implements OnInit {
  displayedColumnsEmployees: string[] = ['id', 'name', 'email', 'mobile_no', 'joining_date', 'department', 'designation', 'actions'];
  dataSourceEmployees = new MatTableDataSource<any>([]);
  filteredEmployees: any[] = [];
  showColumnMenu: boolean = false;
  columns: any[] = [
    { key: 'id', name: 'Sr. No', visible: true },
    { key: 'name', name: 'Full Name', visible: true },
    { key: 'email', name: 'Email', visible: true },
    { key: 'mobile_no', name: 'Mobile Number', visible: true },
    { key: 'joining_date', name: 'Joining Date', visible: true },
    { key: 'department', name: 'Department', visible: true },
    { key: 'designation', name: 'Designation', visible: true },
  ];
  tableView: string = 'table';
  employees: any[] = [];
  reverse: boolean = false;
  key: string = '';

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  filteredStudents: any;
  studentArray: any;

  constructor(public dialog: MatDialog, private http: HttpClient, private formBuilder: FormBuilder, private router: Router,private authService: AuthService) {
    this.filteredStudents = this.studentArray;
  }
  userRole: string[] = [];
  ngOnInit(): void {
    this.fetchEmployees();
    this.userRole = this.authService.getUserRole();
  }
  isTeacher(): boolean {
    return this.userRole.includes('teacher');  // Check if 'teacher' is in the array
  }
  fetchEmployees(): void {
    this.http.get<any[]>('http://localhost:8099/employees')
      .subscribe(
        (data) => {
          this.employees = data;
          this.dataSourceEmployees.data = data;
          this.filteredEmployees = data;
        },
        (error) => {
          console.error('Error fetching employees:', error);
          Swal.fire({
            icon: 'error',
            title: 'Error!',
            text: 'Failed to fetch employees. Please try again later.',
          });
        }
      );
  }

  filterEmployees(event: any): void {
    const searchTerm = event.target.value.toLowerCase();
    if (searchTerm === '') {
      this.filteredEmployees = [...this.employees];
    } else {
      this.filteredEmployees = this.employees.filter(employee =>
        employee.name.toLowerCase().includes(searchTerm) ||
        employee.email.toLowerCase().includes(searchTerm) ||
        employee.department.toLowerCase().includes(searchTerm)
      );
    }
  }

  toggleView(view: string): void {
    this.tableView = view;
  }

  toggleColumnMenu(): void {
    this.showColumnMenu = !this.showColumnMenu;
  }

  toggleColumn(key: string): void {
    const column = this.columns.find(c => c.key === key);
    if (column) {
      column.visible = !column.visible;
    }
  }

  CopyTable(): void {
    const tableElement = document.querySelector('#employee-table') as HTMLTableElement;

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
          text: 'Table content copied to clipboard.',
        });
      }
    } else {
      console.error('Table with ID #employee-table not found.');
    }
  }

  PrintPDF(): void {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4',
    });

    const headers = ['Sr.No', 'Name', 'Email', 'Mobile Number', 'Joining Date', 'Department', 'Designation'];
    const body = this.filteredEmployees.map((employee, index) => [
      index + 1,
      employee.name,
      employee.email,
      employee.mobile_no,
      employee.joining_date,
      employee.department,
      employee.designation,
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
  }

  DownLoadPDF(): void {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4',
    });

    const headers = ['Sr.No', 'Name', 'Email', 'Mobile Number', 'Joining Date', 'Department', 'Designation'];
    const body = this.filteredEmployees.map((employee, index) => [
      index + 1,
      employee.name,
      employee.email,
      employee.mobile_no,
      employee.joining_date,
      employee.department,
      employee.designation,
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

    doc.save('EmployeeTable.pdf');
  }

  AddEmployee(): void {
    this.router.navigate(['/employee/registration']);
  }

  exportTableToExcel(): void {
    const tableData = this.filteredEmployees.map(employee => ({
      'Sr.No': employee.id,
      'Name': employee.name,
      'Email': employee.email,
      'Mobile Number': employee.mobile_no,
      'Joining Date': employee.joining_date,
      'Department': employee.department,
      'Designation': employee.designation,
    }));

    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(tableData);
    const workbook: XLSX.WorkBook = { Sheets: { 'data': worksheet }, SheetNames: ['data'] };
    const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    this.saveExcelFile(excelBuffer, 'exported_data.xlsx');
  }

  saveExcelFile(buffer: any, fileName: string): void {
    const data: Blob = new Blob([buffer], { type: 'application/octet-stream' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(data);
    link.download = fileName;
    link.click();
  }

  deleteEmployee(employee: any): void {
    Swal.fire({
      icon: 'question',
      title: 'Are you sure?',
      text: 'Do you really want to delete this employee?',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'No, keep it'
    }).then((result) => {
      if (result.isConfirmed) {
        // Assuming endpoint for deleting employee is http://localhost:8009/employees/delete/{id}
        this.http.delete(`http://localhost:8009/employees/${employee.id}`)
          .subscribe(
            () => {
              Swal.fire({
                icon: 'success',
                title: 'Deleted!',
                text: 'Employee deleted successfully.',
              });
              this.fetchEmployees(); 
            },
            (error) => {
              console.error('Error deleting employee:', error);
              Swal.fire({
                icon: 'error',
                title: 'Error!',
                text: 'Failed to delete employee. Please try again later.',
              });
            }
          );
      } else if (result.dismiss === Swal.DismissReason.cancel) {
        Swal.fire({
          title: 'Cancelled',
          icon: 'info',
          text: 'Deletion cancelled.',
        });
      }
    });
  }

  onPageChange(event: PageEvent): void {
    // Pagination logic
    const startIndex = event.pageIndex * event.pageSize;
    const endIndex = startIndex + event.pageSize;
    this.filteredEmployees = this.employees.slice(startIndex, endIndex);
  }

  isColumnVisible(key: string): boolean {
    const column = this.columns.find(c => c.key === key);
    return column ? column.visible : false;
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

  private sortData(): void {
    this.filteredEmployees.sort((a, b) => {
      const valA = a[this.key];
      const valB = b[this.key];
      if (valA < valB) return this.reverse ? 1 : -1;
      if (valA > valB) return this.reverse ? -1 : 1;
      return 0;
    });
  }
}
