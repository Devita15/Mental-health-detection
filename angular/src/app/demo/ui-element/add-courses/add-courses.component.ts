import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-add-courses',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule,HttpClientModule],
  templateUrl: './add-courses.component.html',
  styleUrls: ['./add-courses.component.scss']
})
export class AddCoursesComponent implements OnInit {
  studentForm!: FormGroup;
  StudentArray: any[] = [];
  isResultLoaded = false;
  currentcourse_id: number | null = null;
  editMode = false;

  constructor(
    private http: HttpClient,
    private formBuilder: FormBuilder,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    this.getAllCourses(); 
    this.initializeForm();
    this.route.params.subscribe((params) => {
      const course_id = params['course_id'];
      console.log('Navigated with ID:', course_id);
      if (course_id) {
        this.currentcourse_id = +course_id;
        this.editMode = true;
        this.loadCourseData(); 
      } else {
        this.editMode = false;
      }
    });
  }

  initializeForm(): void {
    this.studentForm = this.formBuilder.group({
      course_id: [''],
      course_name: ['', Validators.required],
      course_fee: ['', Validators.required],
      course_duration: ['', Validators.required],
    });
  }

  loadCourseData(): void {
    if (this.currentcourse_id) {
      console.log('Loading data for ID:', this.currentcourse_id);
      this.http
        .get(`http://localhost:8099/courses/${this.currentcourse_id}`)
        .subscribe(
          (resultData: any) => {
            console.log('Course data:', resultData); 
            if (resultData.status) {
              this.studentForm.patchValue(resultData.data[0]);
            }
          },
          (error) => {
            console.error('Error loading course data:', error); 
            Swal.fire('Error', 'Error loading course data.', 'error');
          }
        );
    }
  }

  save(): void {
    if (this.studentForm.valid) {
      const formData = this.studentForm.value;
      const dataToSend = {
        ...formData
      };

      if (this.editMode && this.currentcourse_id) {
        this.http.put(`http://localhost:8099/courses/${this.currentcourse_id}`, dataToSend).subscribe(
          () => {
            Swal.fire('Success', 'Course Updated Successfully', 'success');
            this.router.navigate(['/courses']);
          },
          (error) => {
            console.error('Error updating course:', error);
            Swal.fire('Error', 'Error updating course.', 'error');
          }
        );
      } else {
        this.http.post('http://localhost:8099/courses', dataToSend).subscribe(
          () => {
            Swal.fire('Success', 'Course Added Successfully', 'success');
            this.router.navigate(['/courses']);
          },
          (error) => {
            console.error('Error adding course:', error);
            Swal.fire('Error', 'Error adding course.', 'error');
          }
        );
      }
    } else {
      Swal.fire('Warning', 'Please ensure all required fields are filled in correctly.', 'warning');
    }
  }

  getAllCourses(): void { // Renamed from getAllStudents_inquiry
    this.http.get('http://localhost:8099/courses').subscribe(
      (data: any) => {
        this.StudentArray = data.data;
      },
      (error) => {
        console.error('Error fetching courses:', error);
        Swal.fire('Error', 'Error fetching courses.', 'error');
      }
    );
  }

  close(): void {
    this.studentForm.reset();
    this.router.navigate(['/courses']);
  }
}
