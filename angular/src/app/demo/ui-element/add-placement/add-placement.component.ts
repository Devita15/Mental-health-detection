import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormsModule, FormGroup, FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import BreadcrumbComponent from '../breadcrumb/breadcrumb.component';
import { Router, RouterModule } from '@angular/router';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import * as XLSX from 'xlsx'; 
import Swal from 'sweetalert2';

@Component({
  selector: 'app-add-placement',
  standalone: true,
  imports: [FormsModule, HttpClientModule, CommonModule, ReactiveFormsModule, BreadcrumbComponent,
    RouterModule, MatDialogModule, MatIconModule, MatPaginatorModule],
  templateUrl: './add-placement.component.html',
  styleUrls: ['./add-placement.component.scss'],
  providers: [DatePipe, CurrencyPipe] 

})
export class AddPlacementComponent implements OnInit {
  placementList: any[] = [];
  companies: string[] = [];
  selectedCompany: string = '';
  showColumnMenu = false;
  columns = [
    { key: 'registration_no', name: 'Registration No', visible: true },
    { key: 'student_name', name: 'Student Name', visible: true },
    { key: 'company_name', name: 'Company', visible: true },
    { key: 'job_title', name: 'Job Title', visible: true },
    { key: 'salary', name: 'Salary', visible: true },
    { key: 'placement_date', name: 'Placement Date', visible: true },
    { key: 'offer_letter', name: 'Offer Letter', visible: true }
  ];
  placementForm!: FormGroup;
  placementArray: any[] = [];
  filteredPlacementsArray: any[] = [];
  isResultLoaded = false;
  currentPlacementID = "";
  searchQuery: string = '';
  key = 'id';
  reverse = false;
  showFullCompanyNameIndex: number | null = null;

  constructor(
    public dialog: MatDialog,
    private http: HttpClient,
    private formBuilder: FormBuilder,
    private router: Router,
    private datePipe: DatePipe
  ) { }

  ngOnInit(): void {
    this.getAllPlacements();
  }
  refresh(){
    this.getAllPlacements();
  }
  getAllPlacements(): void {
    const apiUrl = 'http://localhost:8050/placements';
    this.http.get<any[]>(apiUrl).subscribe(
      (data) => {
        this.placementList = data;
        this.placementArray = data;
        this.filteredPlacementsArray = [...this.placementArray];
        this.companies = [...new Set(this.placementArray.map(placement => placement.company_name))];
        this.isResultLoaded = true;
      },
      (error) => {
        console.error('Error fetching placement data:', error);
        this.isResultLoaded = false;
      }
    );
  }

  formatDate(dateString: string): string {
    return this.datePipe.transform(dateString, 'dd/MM/yyyy') || dateString;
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
    return column ? column.visible : false;
  }

  sortData(): void {
    this.filteredPlacementsArray.sort((a, b) => {
      const valA = a[this.key];
      const valB = b[this.key];
      if (valA < valB) return this.reverse ? 1 : -1;
      if (valA > valB) return this.reverse ? -1 : 1;
      return 0;
    });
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

  showFullCompanyName(placementId: number): void {
    this.showFullCompanyNameIndex = this.showFullCompanyNameIndex === placementId ? null : placementId;
  }

  filterPlacements(event: any): void {
    const searchTerm = event.target.value.toLowerCase();
    if (searchTerm === '') {
      this.filteredPlacementsArray = [...this.placementArray];
    } else {
      this.filteredPlacementsArray = this.placementArray.filter(placement =>
        placement.company_name.toLowerCase().includes(searchTerm) ||
        placement.job_title.toLowerCase().includes(searchTerm) ||
        placement.student_name.toLowerCase().includes(searchTerm)
      );
    }
  }

  filterByCompany(event: Event): void {
    const selectElement = event.target as HTMLSelectElement;
    this.selectedCompany = selectElement.value;
    this.applyCompanyFilter();
  }

  applyCompanyFilter(): void {
    if (!this.selectedCompany) {
      this.getAllPlacements();
    } else {
      this.filteredPlacementsArray = this.placementArray.filter(placement =>
        placement.company_name === this.selectedCompany
      );
    }
  }

  PrintPDF(): void {
    const apiUrl = 'http://localhost:8050/placements';
    this.http.get(apiUrl).subscribe(
      (data: any) => {
        const doc = new jsPDF({
          orientation: 'landscape',
          unit: 'mm',
          format: 'a4',
        });

        const headers = ['id', 'Registration No', 'Student Name', 'Company', 'Job Title', 'Salary', 'Placement Date'];
        const body = data.map((item: any, index: number) => [
          index + 1,
          item.registration_no,
          item.student_name,
          item.company_name,
          item.job_title,
          item.salary,
          item.placement_date,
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
    const apiUrl = 'http://localhost:8050/placements';
    this.http.get(apiUrl).subscribe(
      (data: any) => {
        const doc = new jsPDF({
          orientation: 'landscape',
          unit: 'mm',
          format: 'a4',
        });

        const headers = ['id', 'Registration No', 'Student Name', 'Company', 'Job Title', 'Salary', 'Placement Date'];
        const body = data.map((item: any, index: number) => [
          index + 1,
          item.registration_no,
          item.student_name,
          item.company_name,
          item.job_title,
          item.salary,
          item.placement_date,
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

        doc.save('PlacementTable.pdf');
      },
      (error) => {
        console.error('Error fetching data:', error);
      }
    );
  }

  exportTableToExcel(): void {
    const apiUrl = 'http://localhost:8050/placements';

    this.http.get(apiUrl).subscribe(
      (data: any) => {
        const tableData = data.map((item: any, index: number) => ({
          'Sr.No': index + 1,
          'Registration No': item.registration_no,
          'Student Name': item.student_name,
          'Company': item.company_name,
          'Job Title': item.job_title,
          'Salary': item.salary,
          'Placement Date': item.placement_date,
          'Offer Letter': item.offer_letter_path ? 'View' : 'Not Available'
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

  viewOfferLetter(offerLetterPath: string): void {
    if (offerLetterPath) {
      // Construct the correct URL
      const apiUrl = `http://localhost:8050/${offerLetterPath}`;
      window.open(apiUrl, '_blank');
    } else {
      console.error('Offer letter path is undefined or empty');
    }
  }
  
  
  
  
  AddPlacement(){
    this.router.navigate(['/placements']);
  }
  CopyTable(){

  }
  deletePlacement(placement: any): void {
    Swal.fire({
      title: 'Are you sure?',
      text: 'You will not be able to recover this placement data!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!'
    }).then((result) => {
      if (result.isConfirmed) {
        const deleteUrl = `http://localhost:8050/placements/${placement.id}`;
        this.http.delete(deleteUrl).subscribe(
          () => {
            Swal.fire(
              'Deleted!',
              'Placement has been deleted successfully.',
              'success'
            );
            this.getAllPlacements();
          },
          (error) => {
            console.error('Error deleting placement:', error);
            Swal.fire(
              'Error!',
              'Failed to delete placement.',
              'error'
            );
          }
        );
      }
    });
  }
}