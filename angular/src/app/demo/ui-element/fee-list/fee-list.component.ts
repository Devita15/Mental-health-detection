import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule, HttpParams } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormsModule, FormGroup, FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import BreadcrumbComponent from '../breadcrumb/breadcrumb.component';
import { Router, RouterModule } from '@angular/router';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { StudentDialogComponent } from '../student-dialog/student-dialog.component';
import { MatIconModule } from '@angular/material/icon';
import { ViewExpensesComponent } from '../view-expenses/view-expenses.component';
import { View1FeesComponent } from '../view1-fees/view1-fees.component';
import * as XLSX from 'xlsx'; // Import xlsx library


interface FeeData {
  fee_id: string;
  registration_no: string;
  course_id: string;
  total_fees: number;
  fees_to_pay: number;
  date: string;
  installment1_date: string;
  installment1_status: string;
  installment2_date: string;
  installment2_status: string;
  installment3_date: string;
  installment3_status: string;
  contact_no: string;
  first_name: string;
  middle_name: string;
  last_name: string;
  branch: string;
  email_id: string;
  mobile_no: number;
  payment_category: string;
  payment_method: string;
  payment_date: string;
  amount: number;
  payments: any[]; 
  [key: string]: string | number | any[]; 

}

@Component({
  selector: 'app-fee-list',
  standalone: true,
  imports: [FormsModule, HttpClientModule, CommonModule, ReactiveFormsModule, BreadcrumbComponent,
    RouterModule, MatDialogModule, MatIconModule, StudentDialogComponent, MatPaginatorModule, ViewExpensesComponent],
  templateUrl: './fee-list.component.html',
  styleUrls: ['./fee-list.component.scss']
})
export class FeeListComponent implements OnInit {

PrintPDF(): void {
  const apiUrl = 'http://localhost:8091/fees';

  this.http.get(apiUrl).subscribe(
    (data: any) => {
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
      });
      const headers = ['ID', 'Course_Id', 'Date', 'Total_Fees', 'Fees_to_Pay', 'Installments_Status', 'Contact', 'Name'];

      const body = data.data.map((student: any) => [
        student.fee_id,
        student.course_id,
        student.date,
        student.total_fees,
        student.fees_to_pay,
        `${student.installment1_date} - ${student.installment1_status}\n
        ${student.installment2_date} - ${student.installment2_status}\n
        ${student.installment3_date} - ${student.installment3_status}`,
        student.contact_no,
        `${student.first_name} ${student.middle_name} ${student.last_name}`,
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
DownLoadPDF(): void {
  const apiUrl = 'http://localhost:8091/fees';

  this.http.get(apiUrl).subscribe(
    (data: any) => {
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
      });

      const headers = ['ID', 'Course_Id', 'Date', 'Total_Fees', 'Fees_to_Pay', 'Installments_Status', 'Contact', 'Name'];

      const body = data.data.map((student: any) => [
        student.fee_id,
        student.course_id,
        student.date,
        student.total_fees,
        student.fees_to_pay,
        `${student.installment1_date} - ${student.installment1_status}\n
        ${student.installment2_date} - ${student.installment2_status}\n
        ${student.installment3_date} - ${student.installment3_status}`,
        student.contact_no,
        `${student.first_name} ${student.middle_name} ${student.last_name}`,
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
AddInquiry() {
  this.router.navigate(['/addFees']);

}
exportTableToExcel(): void {
  const apiUrl = 'http://localhost:8091/fees';

  this.http.get(apiUrl).subscribe(
    (data: any) => {
      const tableData = data.data.map((item: any, index: number) => ({
        'Sr.No': index + 1,
        'CourseId': item.course_id,
        'Date': item.date,
        'Total_Fees': item.total_fees,
        'Fees_To_Pay': item.fees_to_pay,
        'Installments_Status'	:`${item.installment1_date} - ${item.installment1_status}\n
        ${item.installment2_date} - ${item.installment2_status}\n
        ${item.installment3_date} - ${item.installment3_status}`,
        'Contact_No': item.contact_no,
        'Interested Course': item.course_interested_in,
        'Name': `${item.first_name} ${item.middle_name} ${item.last_name}`,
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
  columns = [
    { key: 'fee_id', name: 'Fees_Id', visible: true },
    { key: 'registration_no', name: 'Registration_No', visible: true },
    { key: 'course_id', name: 'Course_Id', visible: true },
    { key: 'total_fees', name: 'Total_Fees', visible: true },
    { key: 'fees_to_pay', name: 'Fees_To_Pay', visible: true },
    { key: 'date', name: 'Date', visible: true },
    { key: 'installment1_date installment1_status installment2_date installment2_status installment3_date installment3_status', name: 'Installments_Status', visible: true },
    { key: 'contact_no', name: 'Contact', visible: true },
    { key: 'first_name middle_name last_name', name: 'Name', visible: true },
  ];
  StudentArray: any[] = [];
  studentArray: any[] = [];
  showColumnMenu = false;
  filteredStudents = [...this.studentArray];
  feesArray: FeeData[]=[];

  filteredFees = [...this.feesArray];
  isResultLoaded: boolean | undefined;
  datePipe: any;

  constructor(public dialog: MatDialog,  private http: HttpClient, private formBuilder: FormBuilder, private router: Router  ) {
    this.filteredFees = this.feesArray;
  }
  
  ngOnInit(): void {
    this.getAllFees();
    this.getAllStudent(); 
    this.filteredStudents = [...this.studentArray];
  }

  getAllFees(): void {
    this.http.get("http://localhost:8091/fees")
      .subscribe(
        (resultData: any) => {
          console.log("Fetched fees data:", resultData);
          this.isResultLoaded = true;
          this.feesArray = resultData.data;
          this.filteredFees = [...this.feesArray];
          this.feesArray.forEach(fee => this.fetchPaymentDetails(fee.fee_id));
        },
        (error) => {
          console.error("Error fetching fees data:", error);
          this.isResultLoaded = false;
        }
      );
  }
  
  fetchPaymentDetails(feeId: string): void {
    console.log(`Fetching payment details for fee ID: ${feeId}`);
    this.http.get(`http://localhost:8091/api/fees/details/${feeId}`)
      .subscribe(
        (paymentData: any) => {
          console.log(`Fetched payment details for fee ID ${feeId}:`, paymentData);
          const student = this.feesArray.find(fee => fee.fee_id === feeId);
          if (student) {
            student.payments = paymentData.data;
            console.log(`Assigned payment details to student with fee ID ${feeId}`, student);
          }
        },
        (error) => {
          console.error(`Error fetching payment details for fee ID ${feeId}:`, error);
        }
      );
  }
  
  formatDate(dateString: string): string {
    return this.datePipe ? this.datePipe.transform(dateString, 'dd/MM/yyyy') || dateString : dateString; // Handle possible undefined
  }
  
  


  getAllStudent(): void {
    this.http.get("http://localhost:8091/api/students_registration")
      .subscribe((resultData: any) => {
        this.isResultLoaded = true;
        this.studentArray = resultData.data;
        this.filteredStudents = [...this.studentArray];
      },
      (error) => {
        console.error("Error fetching data:", error);
        this.isResultLoaded = false;
      });
  }

  refreshTableData(): void {
    this.getAllFees();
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
    this.filteredFees.sort((a, b) => {
      const valA = a[this.key as keyof FeeData];
      const valB = b[this.key as keyof FeeData];
      if (valA < valB) return this.reverse ? 1 : -1;
      if (valA > valB) return this.reverse ? -1 : 1;
      return 0;
    });
  }

  // filterStudents(event: Event): void {
  //   const searchTerm = (event.target as HTMLInputElement).value.toLowerCase().trim();
  //   if (searchTerm === '') {
  //     this.filteredStudents = [...this.studentArray];
  //   } else {
  //     this.filteredStudents = this.studentArray.filter(student =>
  //       `${student.first_name} ${student.middle_name} ${student.last_name}`.toLowerCase().includes(searchTerm)
  //     );
  //   }
  // }
  
  filterStudents(event: any): void {
    const searchTerm = event.target.value.toLowerCase().trim();
    console.log("Search term:", searchTerm);
    console.log("Original student array:", this.studentArray);
    
    if (searchTerm === '') {
      this.filteredFees = [...this.feesArray];
    } else {
      this.filteredStudents = this.studentArray.filter(student =>
        student.first_name.toLowerCase().includes(searchTerm) ||
        student.middle_name.toLowerCase().includes(searchTerm) ||
        student.last_name.toLowerCase().includes(searchTerm)
      );
    }
    
    console.log("Filtered students:", this.filteredStudents);
  }
  searchCriteria: any = {};
  filterFees(): void {
    const { registration_no, student_name, date } = this.searchCriteria;

    let params = new HttpParams();
    if (registration_no) params = params.set('registration_no', registration_no);
    if (student_name) params = params.set('student_name', student_name);
    if (date) params = params.set('date', date);

    this.http.get<any[]>('http://localhost:8091/api/fees/search', { params })
      .subscribe(data => {
        this.filteredFees = data;
      }, error => {
        console.error('Error fetching fees:', error);
      });
}
  

  viewReceipt(student: FeeData, installmentNumber: number): void {
    console.log(`Viewing receipt for student:`, student);
    const dialogRef = this.dialog.open(View1FeesComponent, {
      data: {
        student,
        installment: installmentNumber
      }
    });
  }

  isPendingInstallment(student: FeeData, installmentNumber: number): boolean {
    const status = student[`installment${installmentNumber}_status`] as string;
    return status !== 'Completed' || student.fees_to_pay > 0;
  }
  
}
  
