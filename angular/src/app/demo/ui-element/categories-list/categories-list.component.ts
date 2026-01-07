import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import * as XLSX from 'xlsx'; 
 

import { MatIconModule } from '@angular/material/icon';
import { StudentDialogComponent } from '../student-dialog/student-dialog.component';
import BreadcrumbComponent from '../breadcrumb/breadcrumb.component';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface ExpenseCategory {
  id: number;
  name: string;
  description: string;
  status: 'Active' | 'Inactive';
}

@Component({
  selector: 'app-categories-list',
  standalone: true,
  templateUrl: './categories-list.component.html',
  styleUrls: ['./categories-list.component.scss'],
  imports: [
    FormsModule,
    HttpClientModule,
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatIconModule,
    MatPaginatorModule,
    RouterModule,
    MatSnackBarModule // Added MatSnackBarModule to imports

  ]
})
export class CategoriesListComponent  implements OnInit {
AddInquiry() {
  this.router.navigate(['/newCategory']);
}
filterStudents($event: Event) {
throw new Error('Method not implemented.');
}
  columns = [
    { key: 'name', name: 'Category Name', visible: true },
    { key: 'description', name: 'Description', visible: true },
    { key: 'status', name: 'Status', visible: true },
   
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
      alert('Table content copied to clipboard!');
    }
  } else {
    console.error('Table with ID #httptrace-table not found.');
  }
}


PrintPDF(): void {
  const apiUrl = 'http://localhost:8099/api/categories';

  this.http.get(apiUrl).subscribe(
    (data: any) => {
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
      });

      const headers = ['Sr.No', 'Name' ,'Description' ,'Status'];
      const body = data.data.map((item: any, index: number) => [
        index + 1,
        item.name,
        item.description,
        item.status,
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

DownLoadPDF(): void {
  const apiUrl = 'http://localhost:8099/api/categories';

  this.http.get(apiUrl).subscribe(
    (data: any) => {
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
      });

      const headers = ['Sr.No', 'Name' ,'Description' ,'Status'];
      const body = data.data.map((item: any, index: number) => [
        index + 1,
        item.name,
        item.description,
        item.status,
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

exportTableToExcel(): void {
  const apiUrl = 'http://localhost:8099/api/categories';

  this.http.get(apiUrl).subscribe(
    (data: any) => {
      const tableData = data.data.map((item: any, index: number) => ({
        Sr_No:index + 1,
        Categorie:item.name,
        Description:item.description,
        Status:item.status,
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

editStudent(_t43: any) {
throw new Error('Method not implemented.');
}
AddCategorie() {
  this.router.navigate(['/newCategory']);
}


ViewStudent(student: { id: any; }) {
  this.router.navigate(['student-detail', student.id]); 
}
openUpdateForm(student: {id:any}) {
  this.router.navigate(['inquiry',student.id]);
}

  showForm: boolean = false;
  editMode: boolean = false;

  categorieForm!: FormGroup; 
  CategorieArray: any[] = [];
  categorieArray:any[] = [];
  isResultLoaded = false;
  currentClientID = "";
  searchQuery: string = '';
  // filteredCategories: any[] = [];

  
  // categories: ExpenseCategory[] = []; // Assuming this is your original array of categories

  filteredCategories = [...this.categorieArray];
  
  // Assuming CategorieArray is your original array
  // CategorieArray: ExpenseCategory[] = []; 


  constructor(public dialog: MatDialog,private http: HttpClient, private formBuilder: FormBuilder,
    private router: Router,private snackBar: MatSnackBar,    private httpClient: HttpClient
  ) { this.filteredCategories = this.categorieArray;
   // this.dataSource = new MatTableDataSource([]); // Initialize with empty array
  }

  
  toggleCategoryStatus(student: any) {
    const id = student.id; // Assuming student object has an 'id' property
    this.httpClient.put(`http://localhost:8099/api/categories/${id}/toggle`, {}).subscribe(
      (response: any) => {
        this.snackBar.open(response.message, 'Close', {
          duration: 2000, 
        });
        // Update the status locally if needed
        student.status = student.status === 'Active' ? 'Inactive' : 'Active';
      },
      (error) => {
        this.snackBar.open('Error toggling category status.', 'Close', {
          duration: 2000, 
        });
        console.error('Error toggling category status:', error);
      }
    );
  }

 
  ngOnInit(): void {
    this.getAllcategories();

    this. filteredCategories = [...this.CategorieArray]; 
    this.refreshTableData();
  }


  
  
// Your component's TypeScript file
getStatusBadgeClass(status: string): string {
  switch (status.toLowerCase()) {
      case 'active':
          return 'badge badge-solid-blue'; // Blue badge
      case 'inactive':
          return 'badge badge-solid-red'; // Pink badge
      default:
          return 'badge'; // Default badge
  }
}

  
  getAllcategories(): void {
    this.http.get("http://localhost:8099/api/categories")
      .subscribe((resultData: any) => {
        this.isResultLoaded = true;
        this.categorieArray = resultData.data;
        this.filteredCategories = [...this.categorieArray]; 
        console.log("Fetched student data:", this.categorieArray); // Check the data

      },
      (error) =>{
        console.error("Error fetching data:" ,error);
        this.isResultLoaded=false;
      
      });
  }
  
  refreshTableData() :void{
    this.getAllcategories();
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
    this.filteredCategories.sort((a, b) => {
      const valA = a[this.key];
      const valB = b[this.key];
      if (valA < valB) return this.reverse ? 1 : -1;
      if (valA > valB) return this.reverse ? -1 : 1;
      return 0; 
    });
  }
 cancelEdit() {
   
    this.categorieForm.reset();
  
    this.editMode = false;
  }
  
  
  deleteCategories(data: any): void {
    this.http.delete("http://localhost:8099/categories/" + data.id)
      .subscribe((resultData: any) => {
        alert("Categorie Deleted Successfully");
        this.getAllcategories();
      });
  }
 
    
  
    


   // Event handler with proper type assertion
   filterCategories(event: any): void {
    const searchTerm = event.target.value.toLowerCase(); // Convert search term to lowercase
    if (searchTerm === '') {
      this.filteredCategories = [...this.categorieArray]; // Show all students if empty
    } else {
      this.filteredCategories = this.categorieArray.filter(student =>
        student.name.toLowerCase().includes(searchTerm) 
         // If it's a numeric field, use exact match
      );
    }
    console.log("Filtered students:", this.filteredCategories); // Check the filtered results
  }
  

    
}
