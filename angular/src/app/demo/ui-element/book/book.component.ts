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
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { StudentDialogComponent } from '../student-dialog/student-dialog.component';
import * as XLSX from 'xlsx'; 
import Swal from 'sweetalert2';




@Component({
  selector: 'app-book',
  standalone: true,
  imports: [FormsModule,HttpClientModule,CommonModule,ReactiveFormsModule,BreadcrumbComponent,
    RouterModule,MatDialogModule,MatIconModule,StudentDialogComponent,MatPaginatorModule,MatTableModule],
  templateUrl: './book.component.html',
  styleUrls: ['./book.component.scss'],
  providers: [DatePipe, CurrencyPipe]
})


export class BookComponent implements OnInit {
  date: any;
  courses: string[] = [];
  selectedCourse: string = '';
courseList: any;
bookTitle: string = '';
  getGenderBadgeClass(issued_by: string): string {
    switch (issued_by.toLowerCase()) {
      case 'admin':
        return 'badge badge-solid-blue';
      case 'operator':
        return 'badge badge-solid-pink';
      case 'other':
        return 'badge badge-solid-purple';
      default:
        return 'badge';
    }
  }
  
  columns = [
    { key: 'book_id', name: 'Book ID', visible: true },
    { key: 'title', name: 'Title', visible: true },
    { key: 'purchase_date', name: 'Purchase Date', visible: true },
    { key: 'description', name: 'Description', visible: true },
    { key: 'total_stock', name: 'Total Stock', visible: true },
    { key: 'issued_copy', name: 'Issued Copies', visible: true },
    { key: 'remaining_stock', name: 'Remaining Stock', visible: true },
  ];
  

   

  showColumnMenu = false;
  dataSource = new MatTableDataSource<any>([]); 
  @ViewChild(MatPaginator) paginator!: MatPaginator;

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
    const apiUrl = 'http://localhost:8099/api/books';

    this.http.get(apiUrl).subscribe(
      (data: any) => {
        const doc = new jsPDF({
          orientation: 'landscape',
          unit: 'mm',
          format: 'a4',
        });

        const headers = [
          'Book ID', 
          'Title', 
          'Purchase Date', 
          'Description', 
          'Total Stock', 
          'Issued Copies', 
          'Remaining Stock'
        ];
        
        const body = data.data.map((book: any) => [
          book.book_id,
          book.title,
          new Date(book.purchase_date).toLocaleDateString(),
          book.description,
          book.total_stock,
          book.issued_copy,
          book.remaining_stock,
        ]);
        
        
        
        // If you need to format the date differently, adjust the date formatting as needed.
        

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
    this.router.navigate(['/addBook']);
  }

  ViewStudent(student: { id: any; }) {
    this.router.navigate(['student-detail', student.id]);
  }

  showForm: boolean = false;
  editMode: boolean = false;

  studentForm!: FormGroup;
  StudentArray: any[] = [];
  bookArray:any[] = [];
  isResultLoaded = false;
  currentStudentID = "";
  searchQuery: string = '';
  filteredClients: any[] = [];
  filteredStudents = [...this.bookArray];

  constructor(
    public dialog: MatDialog,
    public datePipe: DatePipe,
    private http: HttpClient,
    private formBuilder: FormBuilder,
    private router: Router
  ) {
    this.filteredStudents = this.bookArray;
  }

  ngOnInit(): void {
    this.getAllStudent();
    this.filteredStudents = [...this.bookArray];
    this.refreshTableData();
  }
  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;  // Assign paginator after view initialization
  }
  formatDate(dateString: string): string {
    return this.datePipe ? this.datePipe.transform(dateString, 'dd/MM/yyyy') || dateString : dateString;
  }

  DownLoadPDF(): void {
    const apiUrl = 'http://localhost:8099/api/books';

    this.http.get(apiUrl).subscribe(
      (data: any) => {
        const doc = new jsPDF({
          orientation: 'landscape',
          unit: 'mm',
          format: 'a4',
        });

        const headers = [
          'Book ID', 
          'Title', 
          'Purchase Date', 
          'Description', 
          'Total Stock', 
          'Issued Copies', 
          'Remaining Stock'
        ];
        
        const body = data.data.map((book: any) => [
          book.book_id,
          book.title,
          new Date(book.purchase_date).toLocaleDateString(),
          book.description,
          book.total_stock,
          book.issued_copy,
          book.remaining_stock,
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

        doc.save('BookTable.pdf');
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
    this.http.get("http://localhost:8099/api/books")
      .subscribe((resultData: any) => {
        this.isResultLoaded = true;
        this.bookArray = resultData.data;
        this.filteredStudents = [...this.bookArray];
        this.dataSource.data = this.bookArray; 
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
    const apiUrl = 'http://localhost:8099/api/books';

    this.http.get(apiUrl).subscribe(
      (data: any) => {
        const tableData = data.data.map((item: any, index: number) => ({
          'Sr.No': index + 1,
          'Title': item.title,
          'Purchase_Date': new Date(item.purchase_date).toLocaleDateString(),
          'Description': item.description,
          'Total_Stock':item.total_stock,
          'Issued_Copies': item.issued_copy,
          'Remaining_Stock': item.remaining_stock,
        }));
      console.log(tableData);
    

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

  deleteBook(bookId: number): void {
    Swal.fire({
      title: 'Are you sure?',
      text: 'You will not be able to recover this book detail!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'No, keep it'
    }).then((result) => {
      if (result.isConfirmed) {
        this.http.delete(`http://localhost:8099/api/book/${bookId}`)
          .subscribe(
            () => {
              Swal.fire(
                'Deleted!',
                'Book has been deleted.',
                'success'
              );
              this.getAllStudent(); 
            },
            (error) => {
              console.error('Error deleting book:', error);
              Swal.fire(
                'Error!',
                'There was an error deleting the book.',
                'error'
              );
            }
          );
      } else if (result.dismiss === Swal.DismissReason.cancel) {
        Swal.fire(
          'Cancelled',
          'Your book is safe :)',
          'info'
        );
      }
    });
  }
  filterStudents(event: any): void {
    const searchTerm = event.target.value.toLowerCase();
  
    this.dataSource.filter = searchTerm.trim().toLowerCase();  // Apply filter to MatTableDataSource
  }
  
  
}
