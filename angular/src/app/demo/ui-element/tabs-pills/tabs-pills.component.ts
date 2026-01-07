import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import BreadcrumbComponent from '../breadcrumb/breadcrumb.component';
import { MatSnackBar } from '@angular/material/snack-bar';


@Component({
  selector: 'app-tabs-pills',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, CommonModule, BreadcrumbComponent, MatDialogModule,HttpClientModule],
  templateUrl: './tabs-pills.component.html',
  styleUrls: ['./tabs-pills.component.scss'],
  providers: [DatePipe]
})
export default class TabsPillsComponent implements OnInit {
  expenseForm!: FormGroup;
  expenseArray: any[] = [];
  isResultLoaded = false;
  currentExpenseID: number | null = null;
  editMode = false;
  categories: any;

  constructor(
    private http: HttpClient,
    private formBuilder: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private datePipe: DatePipe, private snackBar: MatSnackBar,
  ) {}

  ngOnInit(): void {
    this.expenseForm = this.formBuilder.group({
      expense_date: ['', Validators.required],
      category: ['', Validators.required],
      expense_for: ['', Validators.required],
      amount: ['', [Validators.required, Validators.pattern(/^\d+(\.\d{1,2})?$/)]],
      reference_no: [''],
      note: [''],
      created_by: ['', Validators.required],
    });

    this.getAllCategories();
    this.route.params.subscribe((params) => {
      const expenseId = params['expense_id'];
      if (expenseId) {
        this.currentExpenseID = +expenseId;
        this.editMode = true;
        this.loadExpenseData();
      } else {
        this.editMode = false;
      }
    });
  }

  getAllCategories(): void {
    this.http.get('http://localhost:8099/api/categories').subscribe(
      (resultData: any) => {
        this.categories = resultData.data;
        this.getAllExpenses();
      },
      (error) => {
        console.error('Error fetching categories:', error);
      }
    );
  }

  getAllExpenses(): void {
    this.http.get('http://localhost:8099/api/expenses').subscribe(
      (resultData: any) => {
        this.isResultLoaded = true;
        this.expenseArray = resultData.data.map((expense: any) => ({
          ...expense,
          category: this.getCategoryName(expense.category),
        }));
        console.log('Fetched expense data:', this.expenseArray);
      },
      (error) => {
        console.error('Error fetching data:', error);
        this.isResultLoaded = false;
      }
    );
  }

  getCategoryName(categoryId: string): string {
    const category = this.categories.find((cat: any) => cat.id === categoryId);
    return category ? category.name : '';
  }

  loadExpenseData(): void {
    if (this.currentExpenseID) {
      this.http
        .get(`http://localhost:8099/api/expenses/${this.currentExpenseID}`)
        .subscribe(
          (resultData: any) => {
            if (resultData.status) {
              const expenseDate = this.datePipe.transform(resultData.data[0].expense_date, 'yyyy-MM-dd');
              resultData.data[0].expense_date = expenseDate;
              this.expenseForm.patchValue(resultData.data[0]);
            }
          },
          (error) => {
            console.error('Error loading expense data:', error);
          }
        );
    }
  }
  showEditNotification(): void {
    this.snackBar.open('Expense edited successfully', 'Close', {
      duration: 300000, // Duration in milliseconds
      panelClass: ['edit-toast'], // Custom CSS class for edit notification
    });
  }
  
  showSaveNotification(): void {
    this.snackBar.open('Expense added successfully', 'Close', {
      duration: 3000, // Duration in milliseconds
      panelClass: ['save-toast'], // Custom CSS class for save notification
    });
  }
  

  save(): void {
    if (this.expenseForm.valid) {
      const formData = this.expenseForm.value;
      const dataToSend = {
        ...formData,
        category: formData.category, // Send category ID
      };

      if (this.editMode && this.currentExpenseID) {
        this.http.put(`http://localhost:8099/api/expenses/update/${this.currentExpenseID}`, dataToSend)
          .subscribe(
            () => {
              this.showEditNotification(); 

              this.router.navigate(['/expensesList']);
            },
            (error) => {
              console.error('Error updating expense:', error);
            }
          );
      } else {
        this.http.post('http://localhost:8099/api/expenses/add', dataToSend)
          .subscribe(
            () => {
              this.showSaveNotification();
              this.router.navigate(['/expensesList']);
            },
            (error) => {
              console.error('Error adding expense:', error);
            }
          );
      }
    } else {
      alert('Please ensure all required fields are filled in correctly.');
    }
  }

  close(): void {
    this.router.navigate(['/expensesList']);
  }
}
