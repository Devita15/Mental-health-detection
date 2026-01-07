import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule } from '@angular/material/paginator';
import { Router, RouterModule } from '@angular/router';
import BreadcrumbComponent from '../breadcrumb/breadcrumb.component';
import { StudentDialogComponent } from '../student-dialog/student-dialog.component';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { CurrencyPipe, DatePipe } from '@angular/common';
import * as XLSX from 'xlsx'; // Import xlsx library
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import {  MatSnackBar } from '@angular/material/snack-bar';






@Component({
  selector: 'app-typography',
  standalone: true,
  imports: [FormsModule,HttpClientModule,CommonModule,ReactiveFormsModule,BreadcrumbComponent,
    RouterModule,MatDialogModule,MatIconModule,StudentDialogComponent,MatPaginatorModule],
  templateUrl: './typography.component.html',
  styleUrls: ['./typography.component.scss'],
  providers: [DatePipe, CurrencyPipe] // Provide the pipes here

})
export default class TypographyComponent implements OnInit {
  columns = [
    { key: 'expense_id', name: 'Sr. No', visible: true },
    { key: 'expense_date', name: 'Date', visible: true },
    { key: 'category', name: 'Category', visible: true },
    { key: 'reference_no', name: 'Reference No', visible: true },
    { key: 'expense_for', name: 'expense for', visible: true },
    { key: 'amount', name: 'amount', visible: true },
    { key: 'note', name: 'note', visible: true },
    { key: 'created_by', name: 'created by', visible: true },
  ];

  totalAmount: number = 0; // Variable to store the total amount
  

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
        alert('Table content copied to clipboard!');
      }
    } else {
      console.error('Table with ID #httptrace-table not found.');
    }
  }


PrintPDF(): void {
  const apiUrl = 'http://localhost:8099/api/expenses';

  this.http.get(apiUrl).subscribe(
    (data: any) => {
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
      });

      const headers = ['Sr.No', 'Date', 'Category', 'Reference No', 'expense for', 'amount', 'note', 'created_by'];
      const body = data.data.map((item: any, index: number) => [
        index + 1, // Sr.No
        item.expense_date ,
        item.category,
        item.reference_no,
        item.expense_for,
        item.amount,
        item.note,
        item.created_by,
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
AddInquiry() {
  this.router.navigate(['/newExpenses']);
}


ViewStudent(student: { id: any; }) {
  this.router.navigate(['student-detail', student.id]); 
}
openUpdateForm(student: {id:any}) {
  this.router.navigate(['inquiry',student.id]);
}

  showForm: boolean = false;
  editMode: boolean = false;

  studentForm!: FormGroup; 
  StudentArray: any[] = [];
  studentArray:any[] = [];
  isResultLoaded = false;
  currentClientID = "";
  searchQuery: string = '';
  filteredClients: any[] = [];

  
  filteredStudents = [...this.studentArray];

  constructor(public dialog: MatDialog, private http: HttpClient, private formBuilder: FormBuilder,
    private router: Router, public datePipe: DatePipe, public currencyPipe: CurrencyPipe,
    private snackBar: MatSnackBar) { this.filteredStudents = this.studentArray;
  }

  

  
 
  ngOnInit(): void {
    this.getAllStudent();

    this.filteredStudents = [...this.studentArray]; 
    this.refreshTableData();
  }

  DownLoadPDF(): void {
    const apiUrl = 'http://localhost:8099/api/expenses';

  this.http.get(apiUrl).subscribe(
    (data: any) => {
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
      });

      const headers = ['Sr.No', 'Date', 'Category', 'Reference No', 'expense for', 'amount', 'note', 'created_by'];
      const body = data.data.map((item: any, index: number) => [
        index + 1, // Sr.No
        item.expense_date ,
        item.category,
        item.reference_no,
        item.expense_for,
        item.amount,
        item.note,
        item.created_by,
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

        doc.save('InquiryTable.pdf');
      },
      (error) => {
        console.error('Error fetching data:', error);
      }
    );
  }
  
  
  
  getAllStudent(): void {
    this.http.get("http://localhost:8099/api/expenses")
      .subscribe((resultData: any) => {
        this.isResultLoaded = true;
        this.studentArray = resultData.data;
        this.filteredStudents = [...this.studentArray]; 
        this.calculateTotalAmount();
        console.log("Fetched student data:", this.studentArray); // Check the data

      },
      (error) =>{
        console.error("Error fetching data:" ,error);
        this.isResultLoaded=false;
      
      });
  }
  calculateTotalAmount(): void {
    if (this.studentArray && this.studentArray.length > 0) {
      this.totalAmount = this.studentArray.reduce((total, item) => {
        const amount = parseFloat(item.amount) || 0;
        return total + amount;
      }, 0);
    }
  }
  
  formatDate(dateString: string): string {
    return this.datePipe ? this.datePipe.transform(dateString, 'dd/MM/yyyy') || dateString : dateString; // Handle possible undefined
  }
  
  refreshTableData() :void{
    this.getAllStudent();
  }
  key='id';
  reverse:boolean=false;
  sort(key: string): void {
    if (this.key === key) {
      this.reverse = !this.reverse; // Toggle sort direction
    } else {
      this.key = key; // Change sorting key
      this.reverse = false; // Reset to ascending
    }
    this.sortData(); // Apply sorting to data
  }

 
  toggleColumnMenu(): void {
    this.showColumnMenu = !this.showColumnMenu; // Toggle dropdown visibility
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
    const apiUrl = 'http://localhost:8099/api/expenses';

    this.http.get(apiUrl).subscribe(
      (data: any) => {
        const tableData = data.data.map((item: any, index: number) => ({
          Sr_No:index + 1, // Sr.No
          Expense_Date:item.expense_date ,
          Categorie: item.category,
          Reference_No:item.reference_no,
          Expense_For:item.expense_for,
          Amount:item.amount,
          Note:item.note,
          Created_By:item.created_by,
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
  
  
  cancelEdit() {
   
    this.studentForm.reset();
  
    this.editMode = false;
  }
  filterStudents(event: any): void {
    const searchTerm = event.target.value.toLowerCase(); // Convert search term to lowercase
    if (searchTerm === '') {
      this.filteredStudents = [...this.studentArray]; // Show all students if empty
    } else {
      this.filteredStudents = this.studentArray.filter(student =>
        student.category.toLowerCase().includes(searchTerm) ||
        student.expense_for.toLowerCase().includes(searchTerm) ||
        student.created_by.toLowerCase().includes(searchTerm) // If it's a numeric field, use exact match
      );
    }
    console.log("Filtered students:", this.filteredStudents); // Check the filtered results
  }
 
  
  // deleteStudent(data: any): void {
  //   this.http.delete("http://localhost:8081/api/expenses/delete/" + data.expense_id)
  //     .subscribe((resultData: any) => {
  //       alert("Expenses Deleted Successfully");
  //       this.getAllStudent();
  //     });
  // }
 
  deleteStudent(data: any): void {
    const dialogRef = this.dialog.open(ConfirmDeleteDialog);
  
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.http.delete("http://localhost:8099/api/expenses/delete/" + data.expense_id)
          .subscribe(
            () => {
              this.getAllStudent(); // Refresh the list after deletion
              this.snackBar.open('Expense deleted successfully', 'Close', {
                duration: 3000, // Toast duration in milliseconds
                horizontalPosition: 'end',
                verticalPosition: 'bottom'
              });
            },
            (error) => {
              console.error('Error deleting expense:', error);
            }
          );
      }
    });
  }
  
  

  close(): void {
    this.router.navigate(['/expensesList']);
  }
}

@Component({
  selector: 'confirm-delete-dialog',
  standalone:true,
  imports:[MatButtonModule,  MatDialogModule],
  template: `
   <h1 mat-dialog-title>Confirm Deletion</h1>
<div mat-dialog-content>
  <p>Are you sure you want to delete this expense?</p>
</div>
<div mat-dialog-actions>
  <button mat-button (click)="onNoClick()">No</button>
  <button mat-button [mat-dialog-close]="true">Yes</button>
</div>

  `,
})
export class ConfirmDeleteDialog {
  constructor(public dialogRef: MatDialogRef<ConfirmDeleteDialog>) {}

  onNoClick(): void {
    this.dialogRef.close();
  }
}

  
    


   // Event handler with proper type assertion
  
  // getAllExpenses(): void {
  //   this.http.get("http://localhost:8080/api/expenses")
  //     .subscribe((resultData: any) => {
  //       this.isResultLoaded = true;
  //       this.studentArray = resultData.data;
  //       this.filteredStudents = [...this.studentArray]; 
  //       console.log("Fetched student_regi data:", this.studentArray); // Check the data
        

  //     },
      
  //     (error) =>{
  //       console.error("Error fetching data:" ,error);
  //       this.isResultLoaded=false;
      
  //     });
  
    

