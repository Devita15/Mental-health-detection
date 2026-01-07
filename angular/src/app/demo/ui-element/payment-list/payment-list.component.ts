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
import { DatePipe } from '@angular/common';


@Component({
  selector: 'app-payment-list',
  standalone: true,
  imports: [FormsModule,HttpClientModule,CommonModule,ReactiveFormsModule,BreadcrumbComponent,
    RouterModule,MatDialogModule,MatIconModule,StudentDialogComponent,MatPaginatorModule],
  templateUrl: './payment-list.component.html',
  styleUrls: ['./payment-list.component.scss'],
  providers: [DatePipe]  // Add DatePipe here
})
export class PaymentListComponent implements OnInit {
  columns =  [
    { key: 'payment_id', name: 'Payment_Id', visible: true },
    { key: 'fee_id', name: 'Fee_Id', visible: true },
    { key: 'payment_date', name: 'Payment_Date', visible: true },
    { key: 'amount', name: 'Amount', visible: true },
    { key: 'description', name: 'Description', visible: true },
    { key: 'status', name: 'Status', visible: true },
    { key: 'payment_method', name: 'Payment_Method', visible: true },
    { key: 'transaction_id', name: 'Transaction_Id', visible: true },
    { key: 'invoice_id', name: 'Invoice_Id', visible: true },
    { key: 'received_by', name: 'received_by', visible: true },
    { key: 'due_date', name: 'Due_Date', visible: true },
    { key: 'payment_category', name: 'Payment_Category', visible: true }
];


  showColumnMenu = false; 
  
  CopyTable(): void {
    const tableElement = document.querySelector('#httptrace-table') as HTMLTableElement;
  
    if (tableElement) {
      const tableClone = tableElement.cloneNode(true) as HTMLTableElement;
  
      const rowsArray = Array.from(tableClone.rows);
        rowsArray.forEach((row) => {
        row.deleteCell(-1); 
      });
  
      const tableHTML = tableClone.outerHTML;
  
      const tempTextarea = document.createElement('textarea');
      tempTextarea.value = tableHTML; 
      document.body.appendChild(tempTextarea); 
      tempTextarea.select(); 
      document.execCommand('copy'); 
      document.body.removeChild(tempTextarea); 
  
      alert('Table content copied to clipboard!'); 
    } else {
      console.error('Table with ID #httptrace-table not found.'); 
    }
  }

PrintPDF(): void {
  const apiUrl = 'http://localhost:8088/payments'; 

  // Fetch the data from the API
  this.http.get(apiUrl).subscribe(
    (data: any) => {
      const doc = new jsPDF({
        orientation: 'landscape', 
        unit: 'mm', 
        format: 'a4', 
      });

      const headers = [
        'Payment_Id',
        'Fee_Id',
        'Payment_Date',
        'Amount',
        'Description',
        'Status',
        'Payment_Method',
        'Transaction_Id',
        'Invoice_Id',
        'Gateway_Response',
        'Due_Date',
        'Payment_Category'
    ];
          const body = data.data.map((item: any, index: number) => [
        index + 1, // Sr.No
        item.fee_id,
        item.payment_id,
        item.amount,
        item.description,
        item.status,
        item.payment_method,
        item.transaction_id,
        item.invoice_id,
        item.gateway_response,
        item.due_date,
        item.payment_category,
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
editStudent(_t43: any) {
throw new Error('Method not implemented.');
}
AddInquiry() {
  this.router.navigate(['/newPayment']);
}


ViewStudent(student: { id: any; }) {
  this.router.navigate(['student-detail', student.id]); 
}
openUpdateForm(student: {id:any}) {
  this.router.navigate(['inquiry',student.id]);
}

  showForm: boolean = false;
  editMode: boolean = false;

  paymentForm!: FormGroup; 
  PaymentArray: any[] = [];
  paymentArray:any[] = [];
  isResultLoaded = false;
  currentClientID = "";
  searchQuery: string = '';
  // filteredFees: any[] = [];

  
  filteredPayment = [...this.paymentArray];

  constructor(public dialog: MatDialog,private http: HttpClient, private formBuilder: FormBuilder,private router: Router, private datePipe: DatePipe ) { this.filteredPayment = this.paymentArray;
   // this.dataSource = new MatTableDataSource([]); // Initialize with empty array
  }

  
  
  
 
  ngOnInit(): void {
    this.getAllPayment();

    this.filteredPayment = [...this.paymentArray]; 
    this.refreshTableData();
  }

  DownLoadPDF() {
    const doc = new jsPDF();
    const tableElement = document.querySelector('#httptrace-table') as HTMLTableElement;
  
    if (tableElement) {
      const extractedData = [];
  
      // Extract the header row and skip the last column
      const headers = Array.from(tableElement.rows[0].cells)
                           .slice(0, -1) // Exclude the last column
                           .map(cell => cell.innerText);
  
      extractedData.push(headers); // Add headers to the extracted data
  
      // Iterate through the rows to get the table content
      for (let i = 1; i < tableElement.rows.length; i++) {
        const row = Array.from(tableElement.rows[i].cells)
                         .slice(0, -1) // Exclude the last column
                         .map(cell => cell.innerText);
        extractedData.push(row);
      }
  
      autoTable(doc, {
        head: [extractedData[0]], 
        body: extractedData.slice(1), // Data rows excluding headers
        headStyles: {
          halign: 'center', // Center align the header text
          fillColor: [0, 123, 255], // Blue background for headers
          textColor: [255, 255, 255], // White text for headers
        },
        styles: {
          font: 'helvetica', // Font for the table
          fontSize: 9, // Font size for the table
          cellPadding: 2, // Padding inside each cell for better spacing
          lineWidth: 0.25, 
          lineColor: [150, 150, 150], 
        },
        columnStyles: {
          0: { halign: 'right', cellWidth: 10 }, // Center-align and set width for Sr.No
          1: { halign: 'left', cellWidth: 35 }, // Set width for Name column
          2: { halign: 'left', cellWidth: 35 },
          3: { halign: 'center', cellWidth: 25 },
          4: { halign: 'left', cellWidth: 20 }, 
          5: { halign: 'center', cellWidth: 15 }, 
          6: { halign: 'left', cellWidth: 35 }, 
          7: { halign: 'center', cellWidth: 15 }, 
        },
        tableWidth: 'wrap', 
      });
  
      doc.save("InquiryTable");
    } else {
      console.error("Table element not found");
    }
  }
  getAllPayment(): void {
    this.http.get("http://localhost:8088/payments")
      .subscribe(
        (resultData: any) => {
          this.isResultLoaded = true;
          this.paymentArray = resultData.data.map((item: any) => {
            // item.payment_date = item.payment_date ? this.datePipe.transform(new Date(item.payment_date), 'dd/MM/yyyy') : '';
            // item.due_date = item.due_date ? this.datePipe.transform(new Date(item.due_date), 'dd/MM/yyyy') : '';            
            return item;
          });
          this.filteredPayment = [...this.paymentArray];
        },
        (error) => {
          console.error("Error fetching data:", error);
          this.isResultLoaded = false;
        }
      );
  }
  
  
  
  refreshTableData() :void{
    this.getAllPayment();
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
    this.filteredPayment.sort((a, b) => {
      const valA = a[this.key];
      const valB = b[this.key];
      if (valA < valB) return this.reverse ? 1 : -1;
      if (valA > valB) return this.reverse ? -1 : 1;
      return 0; 
    });
  }
  public exportTableToExcel(): void {
    const dataType = 'application/vnd.ms-excel'; 
    const table = document.getElementById('httptrace-table'); 
  
    if (table) {
      const tableClone = table.cloneNode(true) as HTMLTableElement;
  
      const rows = tableClone.rows;
      for (let i = 0; i < rows.length; i++) {
        rows[i].deleteCell(-1); 
      }
  
      const tableHtml = encodeURIComponent(tableClone.outerHTML); 
      const dataUrl = `data:${dataType},${tableHtml}`; 
  
      
      const downloadLink = document.createElement('a');
      downloadLink.href = dataUrl;
      downloadLink.download = 'exported_data.xls'; 
  
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink); 
    } else {
      console.error("Table with ID 'httptrace-table' not found."); 
    }
  }
  
  
  cancelEdit() {
   
    this.paymentForm.reset();
  
    this.editMode = false;
  }
  
  
  deletePayment(data: any): void {
    this.http.delete("http://localhost:8088/payments" + data.payment_id)
      .subscribe((resultData: any) => {
        alert("Student Fees Deleted Successfully");
        this.getAllPayment();
      });
  }
 // Event handler with proper type assertion
   filterPayment(event: any): void {
    const searchTerm = event.target.value.toLowerCase(); // Convert search term to lowercase
    if (searchTerm === '') {
      this.filteredPayment = [...this.paymentArray]; // Show all students if empty
    } else {
      this.filteredPayment = this.paymentArray.filter(student =>
        student.full_name.toLowerCase().includes(searchTerm) ||
        student.email_id.toLowerCase().includes(searchTerm) ||
        student.course_interested_in.toLowerCase().includes(searchTerm) // If it's a numeric field, use exact match
      );
    }
    console.log("Filtered students:", this.filteredPayment); // Check the filtered results
  }
  

    
}

