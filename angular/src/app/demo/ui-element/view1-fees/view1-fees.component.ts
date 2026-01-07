import { Component, Inject, OnInit, Renderer2 } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule } from '@angular/material/paginator';
// import html2pdf from 'html2pdf.js';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface Payment {
  payment_id: string;
  fee_id: string;
  payment_date: string;
  amount: number;
  description: string;
  status: string;
  payment_method: string;
  transaction_id: string;
  invoice_id: string;
  gateway_response: string;
  due_date: string;
  payment_category: string;
  email_id: string;
  course_name: string;
  mobile_no: number;
  [key: string]: any;
}

interface FeeData {
  invoice_id: string;
  fee_id: string;
  registration_no: string;
  course_id: string;
  total_fees: number;
  fees_to_pay: number;
  date: string;
  amount: number;
  payment_date: string;
  payment_id: number;
  status: string;
  payment_method: string;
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
  course_name: string;
  mobile_no: number;
  payments: Payment[];
  [key: string]: string | number | Payment[];
}

@Component({
  selector: 'app-view1-fees',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    HttpClientModule,
    ReactiveFormsModule,
    RouterModule,
    MatDialogModule,
    MatIconModule,
    MatPaginatorModule,
  ],
  templateUrl: './view1-fees.component.html',
  styleUrls: ['./view1-fees.component.scss'],
})
export class View1FeesComponent implements OnInit {
  isLoading = true;
  isError = false;
  student: FeeData;
  installment: number;
  filteredPayments: Payment[] = [];
  totalPaidFee: number = 0;
  remainingFee: number = 0;
  isFixed = false;

  constructor(
    public dialogRef: MatDialogRef<View1FeesComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private renderer: Renderer2,
    private http: HttpClient
  ) {
    this.student = data.student as FeeData;
    this.installment = data.installment;
  }

  ngOnInit(): void {
    console.log('Received student data:', this.student);
    this.filterPaymentsByInstallment();
    this.calculateTotalPaidFee();
    this.isLoading = false; // assuming data is loaded
    this.isFixed = this.shouldFixReceipt();
  }

  filterPaymentsByInstallment(): void {
    const installmentDateField = `installment${this.installment}_date`;
    const installmentDate = this.student[installmentDateField];

    if (!installmentDate) {
      console.error(`Installment ${this.installment} date is not available.`);
      return;
    }

    this.filteredPayments = this.student.payments.filter((payment: Payment) => {
      const paymentDate = new Date(payment.payment_date);
      const installmentDueDate = new Date(installmentDate as string);
      return paymentDate.getTime() === installmentDueDate.getTime();
    });

    console.log('Filtered payments for installment:', this.filteredPayments);
  }

  calculateTotalPaidFee(): void {
    this.totalPaidFee = this.student.payments.reduce(
      (total, payment) => total + payment.amount,
      0
    );
    this.remainingFee = this.student.total_fees - this.totalPaidFee;
  }

  shouldFixReceipt(): boolean {
    return window.scrollY > 100;
  }

  printReceipt(): void {
    const doc = new jsPDF('portrait', 'mm', 'a4');

    // Adding title
    doc.setFontSize(18);
    doc.text('Fee Receipt', 105, 20, { align: 'center' });

    // Adding institute details
    doc.setFontSize(12);
    doc.text('From:', 10, 30);
    doc.text('Institute Name: Profound Edutech', 10, 35);
    doc.text('Email: xyz123@gmail.com', 10, 40);
    doc.text('Address: 3184 Spruce Drive Pittsburgh, PA 15201', 10, 45);
    doc.text('Contact No: 012-345-6789', 10, 50);

    // Adding student details
    doc.text('To:', 140, 30);
    doc.text(`Student Name: ${this.student.first_name} ${this.student.middle_name} ${this.student.last_name}`, 140, 35);
    doc.text(`Registration Number: ${this.student.registration_no}`, 140, 40);
    doc.text(`Email: ${this.student.payments.length ? this.student.payments[0].email_id : 'N/A'}`, 140, 45);
    doc.text(`Course ID: ${this.student.course_id}`, 140, 50);
    doc.text(`Course: ${this.student.payments.length ? this.student.payments[0].course_name : 'N/A'}`, 140, 55);
    doc.text(`Contact No: ${this.student.payments.length ? this.student.payments[0].mobile_no : 'N/A'}`, 140, 60);

    // Adding table of payments
    const tableBody = this.student.payments.map((payment: any) => [
      payment.payment_id,
      payment.invoice_id,
      payment.payment_date,
      payment.description,
      payment.payment_method,
      payment.amount
    ]);

    autoTable(doc, {
      head: [['Installment ID', 'Invoice ID', 'Payment Date', 'Description', 'Payment Method', 'Amount']],
      body: tableBody,
      startY: 70,
      headStyles: { fillColor: [0, 123, 255], textColor: [255, 255, 255] },
      styles: { font: 'helvetica', fontSize: 9, cellPadding: 2, lineWidth: 0.25, lineColor: [150, 150, 150] }
    });

    // Adding totals
    const finalY = (doc as any).lastAutoTable.finalY;
    doc.text(`Total Paid Fee: ${this.totalPaidFee}`, 140, finalY + 10);
    doc.text(`Remaining Fee: ${this.remainingFee}`, 140, finalY + 15);

    // Adding authorized signature
    doc.text('Authorized Signature', 140, finalY + 30);

    // Trigger print
    doc.autoPrint();
    window.open(doc.output('bloburl'), '_blank');
  }

  async downloadPDF(): Promise<void> {
    const doc = new jsPDF('portrait', 'mm', 'a4');

    // Adding title
    doc.setFontSize(18);
    doc.text('Fee Receipt', 105, 20, { align: 'center' });

    // Adding institute details
    doc.setFontSize(12);
    doc.text('From:', 10, 30);
    doc.text('Institute Name: Profound Edutech', 10, 35);
    doc.text('Email: xyz123@gmail.com', 10, 40);
    doc.text('Address: 3184 Spruce Drive Pittsburgh, PA 15201', 10, 45);
    doc.text('Contact No: 012-345-6789', 10, 50);

    // Adding student details
    doc.text('To:', 140, 30);
    doc.text(`Student Name: ${this.student.first_name} ${this.student.middle_name} ${this.student.last_name}`, 140, 35);
    doc.text(`Registration Number: ${this.student.registration_no}`, 140, 40);
    doc.text(`Email: ${this.student.payments.length ? this.student.payments[0].email_id : 'N/A'}`, 140, 45);
    doc.text(`Course ID: ${this.student.course_id}`, 140, 50);
    doc.text(`Course: ${this.student.payments.length ? this.student.payments[0].course_name : 'N/A'}`, 140, 55);
    doc.text(`Contact No: ${this.student.payments.length ? this.student.payments[0].mobile_no : 'N/A'}`, 140, 60);

    // Adding table of payments
    const tableBody = this.student.payments.map((payment: any) => [
      payment.payment_id,
      payment.invoice_id,
      payment.payment_date,
      payment.description,
      payment.payment_method,
      payment.amount
    ]);

    autoTable(doc, {
      head: [['Installment ID', 'Invoice ID', 'Payment Date', 'Description', 'Payment Method', 'Amount']],
      body: tableBody,
      startY: 70,
      headStyles: { fillColor: [0, 123, 255], textColor: [255, 255, 255] },
      styles: { font: 'helvetica', fontSize: 9, cellPadding: 2, lineWidth: 0.25, lineColor: [150, 150, 150] }
    });

    // Adding totals
    const finalY = (doc as any).lastAutoTable.finalY;
    doc.text(`Total Paid Fee: ${this.totalPaidFee}`, 140, finalY + 10);
    doc.text(`Remaining Fee: ${this.remainingFee}`, 140, finalY + 15);

    // Adding authorized signature
    doc.text('Authorized Signature', 140, finalY + 30);

    // Save the PDF
    doc.save(`Fee_Receipt_${this.student.registration_no}.pdf`);
}

}
