import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { jsPDF } from 'jspdf'; 
import 'jspdf-autotable'; 
import {  Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import autoTable from 'jspdf-autotable';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule } from '@angular/material/paginator';
import BreadcrumbComponent from '../breadcrumb/breadcrumb.component';
import { StudentDialogComponent } from '../student-dialog/student-dialog.component';


interface ExpenseData {
  expense_id: string; 
  expense_date: Date;
  category: string;
  reference_no: string; 
  expense_for: string;
  amount: number;
  note: string;
  created_by: string;
}

@Component({
  selector: 'app-view-expenses',
  standalone: true,
  imports: [CommonModule,FormsModule, HttpClientModule, CommonModule, ReactiveFormsModule, BreadcrumbComponent,
    RouterModule, MatDialogModule, MatIconModule, StudentDialogComponent, MatPaginatorModule],
  templateUrl: './view-expenses.component.html',
  styleUrls: ['./view-expenses.component.scss']
})
export class ViewExpensesComponent  {
  isLoading = true;
  isError = false;
  expense_id: string = ''; 
  expenseData: ExpenseData | null = null; 

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      this.expense_id = params['expense_id']; 
      this.fetchExpenseData();
    });
  }

  fetchExpenseData(): void {
    const apiUrl = `http://localhost:8099/api/expenses/${this.expense_id}`;
  
    this.http.get<{ status: boolean; data: ExpenseData[] }>(apiUrl).subscribe(
      (response) => {
        if (response.status && response.data.length > 0) {
          const expense = response.data[0];
          if (typeof expense.expense_date === 'string') {
            expense.expense_date = new Date(expense.expense_date); 
          }
  
          this.expenseData = expense;
          this.isLoading = false;
        } else {
          this.isError = true;
          this.isLoading = false;
        }
      },
      (error) => {
        console.error('Error fetching expense data:', error);
        this.isError = true;
        this.isLoading = false;
      }
    );
  }
  

  cancel(): void {
    this.router.navigate(['/expensesList']); 
  }

  downloadPdf(): void {
    if (!this.expenseData) {
      console.error('No expense data available to generate PDF.');
      return; 
    }

    const pdf = new jsPDF();

    pdf.setFontSize(12);

    pdf.text('Expense Details', 20, 20); 
    pdf.text(`Expense ID: ${this.expenseData.expense_id}`, 20, 40);
    pdf.text(`Expense Date: ${this.expenseData.expense_date.toLocaleDateString()}`, 20, 50);
    pdf.text(`Category: ${this.expenseData.category}`, 20, 60);
    pdf.text(`Reference Number: ${this.expenseData.reference_no}`, 20, 70);
    pdf.text(`Expense For: ${this.expenseData.expense_for}`, 20, 80);
    pdf.text(`Amount: $${this.expenseData.amount.toFixed(2)}`, 20, 90);
    pdf.text(`Note: ${this.expenseData.note}`, 20, 100);
    pdf.text(`Created By: ${this.expenseData.created_by}`, 20, 110);

    pdf.save('expense-details.pdf');
  }
}