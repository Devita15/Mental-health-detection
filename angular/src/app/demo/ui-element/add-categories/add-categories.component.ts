import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatDialogModule } from '@angular/material/dialog';
import BreadcrumbComponent from '../breadcrumb/breadcrumb.component';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-add-categories',
  standalone: true,
  imports: [
    FormsModule,
    HttpClientModule,
    CommonModule,
    ReactiveFormsModule,
    BreadcrumbComponent,
    RouterModule,
    MatDialogModule
  ],
  templateUrl: './add-categories.component.html',
  styleUrls: ['./add-categories.component.scss']
})
export class AddCategoriesComponent implements OnInit {
  categoryForm!: FormGroup;
  categoryArray: any[] = [];
  isResultLoaded = false;
  currentcategoryID: number | null = null;
  editMode = false;

  constructor(
    private http: HttpClient,
    private formBuilder: FormBuilder,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.categoryForm = this.formBuilder.group({
      name: ['', Validators.required],
      description: [''],
    });

    this.getAllCategories();

    this.route.params.subscribe((params) => {
      const categoriesId = params['id'];
      if (categoriesId) {
        this.currentcategoryID = +categoriesId;
        this.editMode = true;
        this.loadCategorieData();
      } else {
        this.editMode = false;
      }
    });
  }

  getAllCategories(): void {
    this.http.get('http://localhost:8099/api/categories').subscribe(
      (resultData: any) => {
        this.isResultLoaded = true;
        this.categoryArray = resultData.data;
        console.log('Fetched category data:', this.categoryArray);
      },
      (error) => {
        console.error('Error fetching data:', error);
        this.isResultLoaded = false;
      }
    );
  }

  loadCategorieData(): void {
    if (this.currentcategoryID) {
      this.http
        .get(`http://localhost:8099/api/categories/${this.currentcategoryID}`)
        .subscribe(
          (resultData: any) => {
            if (resultData.status) {
              this.categoryForm.patchValue(resultData.data[0]);
            }
          },
          (error) => {
            console.error('Error loading categorie data:', error);
          }
        );
    }
  }

  save(): void {
    if (this.categoryForm.valid) {
      const formData = this.categoryForm.value;
      const dataToSend = { ...formData };

      if (this.editMode && this.currentcategoryID) {
        this.http
          .put(`http://localhost:8099/api/categories/update/${this.currentcategoryID}`, dataToSend)
          .subscribe(
            () => {
              Swal.fire({
                icon: 'success',
                title: 'Success',
                text: 'Category updated successfully'
              });
              this.router.navigate(['/categoriesList']);
            },
            (error) => {
              Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Error updating category'
              });
              console.error('Error updating category:', error);
            }
          );
      } else {
        this.http
          .post('http://localhost:8099/api/categories', dataToSend)
          .subscribe(
            () => {
              Swal.fire({
                icon: 'success',
                title: 'Success',
                text: 'Category added successfully'
              });
              this.router.navigate(['/categoriesList']);
            },
            (error) => {
              Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Error adding category'
              });
              console.error('Error adding category:', error);
            }
          );
      }
    } else {
      Swal.fire({
        icon: 'error',
        title: 'Validation Error',
        text: 'Please ensure all required fields are filled in correctly.'
      });
    }
  }

  close(): void {
    Swal.fire({
      icon: 'warning',
      title: 'Are you sure?',
      text: 'Unsaved changes will be lost. Are you sure you want to close?',
      showCancelButton: true,
      confirmButtonText: 'Yes, close it',
      cancelButtonText: 'No, keep it'
    }).then((result) => {
      if (result.isConfirmed) {
        this.categoryForm.reset();
        this.router.navigate(['/categoriesList']);
      }
    });
  }
}
