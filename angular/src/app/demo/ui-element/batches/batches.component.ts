import { CommonModule } from '@angular/common';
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
import { AuthService } from 'src/app/services/auth.service';

interface Student {
  student_id: number;
  student_type: string;
  name: string;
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
  batch_completion_date?: string; 
  updated_by?: string; 
}

interface BatchDetailResponse {
  batch: Batch;
  students: Student[];
}

@Component({
  selector: 'app-batches',
  standalone: true,
  imports: [FormsModule, HttpClientModule, CommonModule, ReactiveFormsModule, BreadcrumbComponent,
    RouterModule, MatDialogModule, MatIconModule, StudentDialogComponent, MatPaginatorModule],
  templateUrl: './batches.component.html',
  styleUrls: ['./batches.component.scss']
})
export class BatchesComponent implements OnInit {
// exportTableToExcel() {
// throw new Error('Method not implemented.');
// }
students!: any[];

  showTable: boolean = true;
  completionFormData: any = {
    batch_completion_date: '',
    updated_by: ''
  };
  batches: Batch[] = [];
  filteredBatches: Batch[] = [];
  showAddForm: boolean = false;
  newBatch: any = {}; 
  showCompletionForm: boolean = false;
  selectedBatch: Batch | null = null;
  completionForm: FormGroup;
  showColumnMenu = false;
  selectedBatchId: number | null = null;
  showDetailView = false;
  columns = [
    { key: 'batch_code', name: 'Batch Code', visible: true },
    { key: 'course_name', name: 'Course Name', visible: true },
    { key: 'start_date', name: 'Start Date', visible: true },
    { key: 'time_slot_from', name: 'Time Slot From', visible: true },
    { key: 'branch', name: 'Branch', visible: true },
    { key: 'teacher_name', name: 'Teacher', visible: true }
  ];
  reverse = false;
  key = '';
  tableView: 'table' | 'grid' = 'table';
  userRole: string[] = [];
  constructor(private fb: FormBuilder, private http: HttpClient, private dialog: MatDialog, private router: Router,private authService: AuthService) {
    this.completionForm = this.fb.group({
      batchId: ['', Validators.required],
      completionDate: ['', Validators.required],
      updated_by: ['']
    });
  }
  isTeacher(): boolean {
    return this.userRole.includes('teacher');  // Check if 'teacher' is in the array
  }
  dropdownOpen: boolean = false;
  ngOnInit(): void {
    this.fetchBatches();
    this.userRole = this.authService.getUserRole();
  }
  toggleAddForm() {
    this.showAddForm = !this.showAddForm;
  }

  submitBatch(): void {
    this.http.post<any>('http://localhost:8099/api/batch/createBatch', this.newBatch).subscribe(
      (response) => {
        Swal.fire('Success', 'Batch added successfully', 'success');
        this.fetchBatches();
        this.showAddForm = false;
        this.newBatch = {};
      },
      (error) => {
        Swal.fire('Error', 'Error adding batch', 'error');
        console.error('Error adding batch:', error);
      }
    );
  }
  closeBatchView(): void {
    this.showDetailView = false;
    this.selectedBatch = null;
  }
  selectBatch(batch: Batch): void {
    this.selectedBatch = batch;
  }

  fetchBatches(): void {
    const url = 'http://localhost:8099/api/batch/getBatches';
    this.http.get<Batch[]>(url).subscribe(
      (data) => {
        this.batches = data;
        this.filteredBatches = [...this.batches];
      },
      (error) => {
        Swal.fire('Error', 'Error fetching batches', 'error');
        console.error('Error fetching batches:', error);
      }
    );
  }

  filterBatches(event: Event): void {
    const searchText = (event.target as HTMLInputElement).value.toLowerCase();
    this.filteredBatches = this.batches.filter(batch =>
      batch.batch_code.toLowerCase().includes(searchText) ||
      batch.course_name.toLowerCase().includes(searchText) ||
      batch.branch.toLowerCase().includes(searchText) ||
      batch.teacher_name.toLowerCase().includes(searchText)
    );
  }

  toggleColumnMenu(): void {
    this.showColumnMenu = !this.showColumnMenu;
  }

  toggleColumn(key: string): void {
    const column = this.columns.find(col => col.key === key);
    if (column) {
      column.visible = !column.visible;
    }
  }

  isColumnVisible(key: string): boolean {
    const column = this.columns.find(col => col.key === key);
    return !!column && column.visible;
  }

  toggleView(view: 'table' | 'grid'): void {
    this.tableView = view;
  }

  sort(key: string): void {
    this.key = key;
    this.reverse = !this.reverse;
    this.filteredBatches.sort((a, b) => {
      const x = a[key as keyof Batch] as string;
      const y = b[key as keyof Batch] as string;
      return this.reverse ? x.localeCompare(y) : y.localeCompare(x);
    });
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
  viewBatchDetails(batch: Batch): void {
    this.selectedBatch = batch;
  }
  openCompletionForm(batchId: number) {
    this.http.get<Batch>(`http://localhost:8099/api/batch/getBatchById/${batchId}`).subscribe(
      (batch) => {
        this.selectedBatch = batch;
        this.completionForm.patchValue({
          batchId: batch.batch_id,
          completionDate: batch.batch_completion_date || '',
          updated_by: batch.updated_by || ''
        });
        this.showCompletionForm = true;
        this.isTableVisible = false;
        this.updateFormValidators();
      },
      (error) => {
        Swal.fire('Error', 'Error fetching batch details', 'error');
        console.error('Error fetching batch details:', error);
      }
    );
  }
  

  toggleCompletionForm() {
    this.showCompletionForm = !this.showCompletionForm;
    this.isTableVisible = !this.isTableVisible; 
    this.updateFormValidators();
  }

  updateFormValidators() {
    if (this.showCompletionForm) {
      this.completionForm.get('batchId')?.setValidators(Validators.required);
      this.completionForm.get('completionDate')?.setValidators(Validators.required);
    } else {
      this.completionForm.get('batchId')?.clearValidators();
      this.completionForm.get('completionDate')?.clearValidators();
    }
    this.completionForm.get('batchId')?.updateValueAndValidity();
    this.completionForm.get('completionDate')?.updateValueAndValidity();
  }

  submitCompletion(): void {
    this.completionForm.markAllAsTouched();
    this.completionForm.updateValueAndValidity();
  
    if (this.completionForm.invalid) {
      Swal.fire('Error', 'Please fill in all required fields.', 'error');
      return;
    }
  
    const completionData = {
      batch_id: this.selectedBatchId, 
      batch_completion_date: this.completionForm.value.completionDate,
      updated_by: this.completionForm.value.updated_by
    };
  
    const url = 'http://localhost:8099/api/batch/completeBatchDetails';
    this.http.post<any>(url, completionData).subscribe(
      (response) => {
        Swal.fire('Success', 'Batch marked as completed successfully', 'success');
        this.fetchBatches();
        this.closeCompletionForm();
      },
      (error) => {
        Swal.fire('Error', 'Error marking batch as completed', 'error');
        console.error('Error marking batch as completed:', error);
      }
    );
  }
  toggleDropdown(event: Event): void {
    event.stopPropagation();
    this.dropdownOpen = !this.dropdownOpen;
  }
  isTableVisible = true;
  closeCompletionForm() {
    this.showCompletionForm = false;
    this.isTableVisible = true;
    this.updateFormValidators();
    this.selectedBatchId = null;
  }
  addBatch(): void {
    this.router.navigate(['/batch']);
  }
  deleteBatch(batchToDelete: Batch): void {
    Swal.fire({
      title: 'Are you sure?',
      text: 'Do you want to delete this batch?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'No, keep it'
    }).then((result) => {
      if (result.isConfirmed) {
        const url = `http://localhost:8099/api/batch/batches/${batchToDelete.batch_id}`;
        this.http.delete(url, { responseType: 'text' }).subscribe(
          (response) => {
            Swal.fire('Deleted!', 'Batch has been deleted.', 'success');
            this.fetchBatches();
          },
          (error) => {
            Swal.fire('Error', 'Error deleting batch', 'error');
            console.error('Error deleting batch:', error);
          }
        );
      } else if (result.dismiss === Swal.DismissReason.cancel) {
        Swal.fire('Cancelled', 'Batch is safe', 'info');
      }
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
        Swal.fire(
          'Copied!',
          'Table content copied to clipboard.',
          'success'
        );
      }
    } else {
      console.error('Table with ID #httptrace-table not found.');
    }
  }

  printPDF(): void {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4'
    });

    const headers = ['Batch Code', 'Course Name', 'Start Date', 'Time Slot From', 'Branch', 'Teacher'];
    const data = this.filteredBatches.map(batch => [
      batch.batch_code,
      batch.course_name,
      batch.start_date,
      batch.time_slot_from,
      batch.branch,
      batch.teacher_name
    ]);

    autoTable(doc, {
      head: [headers],
      body: data,
      didDrawPage: (dataArg) => {
        const pageCount = doc.getNumberOfPages();
        doc.setFontSize(10);
        doc.text(`Page ${dataArg.pageNumber} of ${pageCount}`, dataArg.settings.margin.left, doc.internal.pageSize.height - 10);
      }
    });

    doc.save('batches.pdf');
  }
  downloadPDF() {
    const apiUrl = 'http://localhost:8099/api/batch/getBatches';

    this.http.get(apiUrl).subscribe(
      (data: any) => {
        // Initialize jsPDF document
        const doc = new jsPDF({
          orientation: 'landscape',
          unit: 'mm',
          format: 'a4',
        });
        const headers = ['Batch Code', 'Course Name', 'Start Date', 'Time Slot From', 'Branch', 'Teacher'];
        const tableData = this.filteredBatches.map(batch => [
          batch.batch_code,
          batch.course_name,
          batch.start_date,
          batch.time_slot_from,
          batch.branch,
          batch.teacher_name
        ]);
        autoTable(doc, {
          head: [headers],
          body: tableData,
          didDrawPage: (dataArg) => {
            // Add page number
            const pageCount = doc.getNumberOfPages();
            doc.setFontSize(10);
            doc.text(`Page ${dataArg.pageNumber} of ${pageCount}`, dataArg.settings.margin.left, doc.internal.pageSize.height - 10);
          }
        });
        doc.save('BatchTable.pdf');
      },
      (error) => {
        console.error('Error fetching data for PDF:', error);
        alert('Failed to fetch data for PDF. Please try again.');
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
  exportTableToExcel(): void {
    const apiUrl = 'http://localhost:8099/api/batch/getBatches';
  
    this.http.get(apiUrl).subscribe(
      (data: any) => {
        // Adjust according to the actual structure
        const tableData = data.map((item: any, index: number) => ({
          'Sr.No': index + 1,
          'Batch Code': item.batch_code,
          'Course Name': item.course_name,
          'Start Date': item.start_date,
          'Time Slot From': item.time_slot_from,
          'Branch': item.branch,
          'Teacher Name': item.teacher_name,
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
  closeDropdown(): void {
    this.dropdownOpen = false;
  }
}

