import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormsModule, FormGroup, FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import BreadcrumbComponent from '../breadcrumb/breadcrumb.component';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { MatPaginator, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { StudentDialogComponent } from '../student-dialog/student-dialog.component';
import * as XLSX from 'xlsx'; // Import xlsx library

interface Student {
  student_id: number;
  student_type: string;
  name: string | null; // Ensure name can be nullable based on your data
}

interface Batch {
  batch_id: number;
  batch_code: string;
  course_name: string;
  start_date: string;
  time_slot_from: string; 
  time_slot_to: string; 
  branch: string;
  teacher_name: string;
  completed: boolean;
  batch_completion_date: string | null; 
  updated_by: string | null; 
  students: Student[]; 
}


interface BatchDetailResponse {
  batch: Batch;
  students: Student[]; 
}

@Component({
  selector: 'app-batchcompleted',
  standalone: true,
  imports: [FormsModule, HttpClientModule, CommonModule, ReactiveFormsModule, BreadcrumbComponent,
  RouterModule, MatDialogModule, MatIconModule, StudentDialogComponent, MatPaginatorModule],
  templateUrl: './batchcompleted.component.html',
  styleUrls: ['./batchcompleted.component.scss']
})
export class BatchcompletedComponent  implements OnInit {
  displayedColumns: string[] = ['batch_code', 'course_name', 'start_date', 'batch_completion_date', 'updated_by', 'branch', 'teacher_name', 'actions'];
  dataSource = new MatTableDataSource<Batch>([]);
  columns = [
    { key: 'batch_code', name: 'Batch Code', visible: true },
    { key: 'course_name', name: 'Course Name', visible: true },
    { key: 'start_date', name: 'Start Date', visible: true },
    { key: 'batch_completion_date', name: 'End Date', visible: true },
    { key: 'updated_by', name: 'Updated By', visible: true },
    { key: 'branch', name: 'Branch', visible: true },
    { key: 'teacher_name', name: 'Teacher Name', visible: true },
  ];
  completedBatches: Batch[] = [];

  
  showColumnMenu = false;
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  showForm: boolean = false;
  editMode: boolean = false;
  batchForm!: FormGroup;
  BatchArray: any[] = [];
  batchArray: Batch[] = [];
  // selectedBatch: any; 
  // selectedBatch: Batch | null = null; 
  selectedBatch: Batch | null = null;

  students!: any[];
  baseUrl = 'http://localhost:8099'; 

  // batchArray: Batch[] = [];
  isResultLoaded = false;
  currentBatchID = "";
  searchQuery: string = '';
  filteredBatches: Batch[] = [];
  showFullCourseNameIndex: number | null = null;
  reverse: boolean = false;
  key: string = 'batch_code';
  tableView: 'table' | 'grid' = 'table';
  showDetailView = false;

  constructor(public dialog: MatDialog, private http: HttpClient, private formBuilder: FormBuilder, private router: Router,private route: ActivatedRoute) {
    this.batchArray = []; 
    this.filteredBatches = this.batchArray;
  }
  
    ngOnInit(): void {
      // this.getBatchDetails(); 
      this.batchForm = this.formBuilder.group({
        batch_code: ['', Validators.required],
        course_name: ['', Validators.required],
        start_date: ['', Validators.required],
        batch_completion_date: ['', Validators.required],
        updated_by: ['', Validators.required],
        branch: ['', Validators.required],
        teacher_name: ['', Validators.required]
      });
    this.filteredBatches = [...this.batchArray];
    this.refreshTableData();
      this.getAllBatches(); 
      // if (this.batchArray.length > 0) {
      //   this.selectedBatch = this.batchArray[0]; // Set the first batch as selected by default
      //   // this.getBatchDetails(); // Call getBatchDetails after setting selectedBatch
      // }
    
  }
  // toggleBatchView(batch: any): void {
  //   this.selectedBatch = batch;
  //   this.showDetailView = true; 
  // }
  getAllBatches(): void {
    const apiUrl = 'http://localhost:8099/api/batch/getCompletedBatches';
    this.http.get<Batch[]>(apiUrl).subscribe(
      (resultData: Batch[]) => {
        this.batchArray = resultData; 
        this.filteredBatches = [...this.batchArray]; 
        this.dataSource.data = this.batchArray;
        this.isResultLoaded = true;

      },
      (error) => {
        console.error('Error fetching data:', error);
        this.isResultLoaded = false;
      }
    );
  }
  getBatchDetails(batchId: number): void {
    const apiUrl = `http://localhost:8099/api/batch/getBatchDetails/${batchId}`;
    this.http.get<BatchDetailResponse>(apiUrl).subscribe(
      (response) => {
        this.selectedBatch = response.batch;
        this.students = response.students;
        this.showDetailView = true;
      },
      (error) => {
        console.error('Error fetching batch details:', error);
      }
    );
  }
 
    viewBatch(batch: Batch): void {
    if (this.selectedBatch === batch && this.showDetailView) {
      this.showDetailView = false;
    } else {
      this.selectedBatch = batch;
      this.getBatchDetails(batch.batch_id); 
    }
  }
  

  closeBatchView(): void {
    this.showDetailView = false;
    this.selectedBatch = null; 
  }
  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
  }
  // toggleBatchView(batch: Batch): void {
  //   this.selectedBatch = batch;
  //   this.http.get<any>(`http://localhost:6565/getBatchDetails/${batch.batch_id}`).subscribe(
  //     (data) => {
  //       console.log('Batch Details:', data); // Check API response in console
  //       if (data && data.students) {
  //         this.selectedBatch.students = data.students; // Assuming 'students' array exists in your API response
  //         this.showDetailView = true;
  //       } else {
  //         console.error('Invalid response data:', data);
  //         // Handle unexpected data format or missing 'students' array
  //       }
  //     },
  //     (error) => {
  //       console.error('Error fetching batch details:', error);
  //       // Handle error appropriately, e.g., show error message to user
  //     }
  //   );
  // }
  // getBatchDetails(): void {
  //   if (!this.selectedBatch || !this.selectedBatch.batch_id) {
  //     console.error('Selected batch or batch_id is undefined.');
  //     return;
  //   }

  //   const apiUrl = `http://localhost:6565/getBatchDetails/${this.selectedBatch.batch_id}`;

  //   this.http.get<BatchDetailResponse>(apiUrl).subscribe(
  //     (response) => {
  //       console.log('Batch Detail Response:', response); // Log the response to inspect it

  //       this.selectedBatch = response.batch;
  //       this.students = response.students;
  //       this.showDetailView = true;
  //     },
  //     (error) => {
  //       console.error('Error fetching batch details:', error);
  //       // Handle error appropriately, e.g., show error message to user
  //     }
  //   );
  // }

  
  
 toggleView(view: 'table' | 'grid'): void {
    this.tableView = view;
    this.selectedBatch = null; 
  }
  

  filterBatches(event: any): void {
    const query = event.target.value.toLowerCase();
    this.filteredBatches = this.batchArray.filter(batch =>
      batch.batch_code.toLowerCase().includes(query) ||
      batch.course_name.toLowerCase().includes(query) ||
      batch.start_date.toLowerCase().includes(query) ||
      batch.batch_completion_date?.toLowerCase().includes(query) ||
      batch.updated_by?.toLowerCase().includes(query) ||
      batch.branch.toLowerCase().includes(query) ||
      batch.teacher_name.toLowerCase().includes(query)
    );
    this.dataSource.data = this.filteredBatches;
  }

  CopyTable(): void {
    const tableElement = document.querySelector('#batch-table') as HTMLTableElement;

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
      console.error('Table with ID #batch-table not found.');
    }
  }

  PrintPDF(): void {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4',
    });

    const headers = this.displayedColumns.filter(col => col !== 'actions');
    const body = this.filteredBatches.map((batch: Batch) => [
      batch.batch_code ?? '',
      batch.course_name ?? '',
      batch.start_date ?? '',
      batch.batch_completion_date ?? '',
      batch.updated_by ?? '',
      batch.branch ?? '',
      batch.teacher_name ?? ''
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

    const headers = this.displayedColumns.filter(col => col !== 'actions');
    const body = this.filteredBatches.map((batch: Batch) => [
      batch.batch_code ?? '',
      batch.course_name ?? '',
      batch.start_date ?? '',
      batch.batch_completion_date ?? '',
      batch.updated_by ?? '',
      batch.branch ?? '',
      batch.teacher_name ?? ''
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

    doc.save('BatchTable.pdf');
  }

  exportTableToExcel(): void {
    const tableData = this.filteredBatches.map((batch: Batch, index: number) => ({
      'Batch Code': batch.batch_code,
      'Course Name': batch.course_name,
      'Start Date': batch.start_date,
      'Completion Date': batch.batch_completion_date,
      'Updated By': batch.updated_by,
      'Branch': batch.branch,
      'Teacher Name': batch.teacher_name,
    }));

    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(tableData);
    const workbook: XLSX.WorkBook = { Sheets: { 'data': worksheet }, SheetNames: ['data'] };
    const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    this.saveExcelFile(excelBuffer, 'BatchData.xlsx');
  }

  saveExcelFile(buffer: any, fileName: string): void {
    const data: Blob = new Blob([buffer], { type: 'application/octet-stream' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(data);
    link.download = fileName;
    link.click();
  }

  // getAllBatches(): void {
  //   const apiUrl = 'http://localhost:6565/getCompletedBatches';
  //   this.http.get<Batch[]>(apiUrl).subscribe(
  //     (resultData: Batch[]) => {
  //       this.batchArray = resultData; // Assign fetched data to batchArray
  //       this.filteredBatches = [...this.batchArray]; // Update filteredBatches
  //       this.dataSource.data = this.batchArray; // Update dataSource for the table
  //       this.isResultLoaded = true;
  //     },
  //     (error) => {
  //       console.error('Error fetching data:', error);
  //       this.isResultLoaded = false;
  //       // Handle error fetching data
  //     }
  //   );
  // }
  
  
  
  
  
  // getAllBatches(): void {
  //   const apiUrl = 'http://localhost:6565/getCompletedBatches'; // Update the API endpoint as needed
  //   this.http.get(apiUrl).subscribe(
  //     (resultData: any) => {
  //       this.completedBatches = resultData.data;
  //       this.dataSource.data = this.completedBatches;
  //     },
  //     (error) => {
  //       console.error('Error fetching completed batches:', error);
  //     }
  //   );
  // }
  onPageChange(event: PageEvent): void {
    this.getAllBatches();
  }

  AddBatch(): void {
    // Implement add batch logic
  }

  deleteBatch(batch: Batch): void {
    const confirmation = confirm('Are you sure you want to delete this batch?');
    if (confirmation) {
      this.http.delete(`http://localhost:8099/api/batch/api/students/delete/${batch.batch_id}`)
        .subscribe(
          () => {
            alert("Batch Deleted Successfully");
            this.getAllBatches();
          },
          (error) => {
            console.error('Error deleting batch:', error);
            alert('There was an error deleting the batch. Please try again.');
          }
        );
    }
  }

  openDialog(batch: Batch): void {
    const dialogRef = this.dialog.open(StudentDialogComponent, {
      width: '250px',
      data: { batch: batch }
    });

    dialogRef.afterClosed().subscribe(result => {
      console.log('The dialog was closed');
      // Handle the result
    });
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

  refreshTableData(): void {
    this.getAllBatches();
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
  sortData(): void {
    this.filteredBatches.sort((a, b) => {
      const key = this.key as keyof Batch;
      const valA = a[key] ?? '';  // Assuming values can be empty strings
      const valB = b[key] ?? '';
      if (valA < valB) return this.reverse ? 1 : -1;
      if (valA > valB) return this.reverse ? -1 : 1;
      return 0;
    });
    this.dataSource.data = this.filteredBatches;
  }
  

  cancelEdit(): void {
    this.batchForm.reset();
    this.editMode = false;
  }
}
