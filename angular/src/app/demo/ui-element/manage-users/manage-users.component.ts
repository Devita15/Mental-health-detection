import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormGroup, FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { Router, RouterModule } from '@angular/router';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import Swal from 'sweetalert2';
import BreadcrumbComponent from '../breadcrumb/breadcrumb.component';
import { StudentDialogComponent } from '../student-dialog/student-dialog.component';
import * as XLSX from 'xlsx'; 
import 'dropify';
import { AuthService } from 'src/app/services/auth.service';


@Component({
  selector: 'app-manage-users',
  standalone: true,
  imports: [FormsModule,HttpClientModule,CommonModule,ReactiveFormsModule,BreadcrumbComponent,
    RouterModule,MatDialogModule,MatIconModule,StudentDialogComponent,MatPaginatorModule,MatTableModule],
  templateUrl: './manage-users.component.html',
  styleUrl: './manage-users.component.scss',
  providers: [DatePipe, CurrencyPipe]
})
export class ManageUsersComponent implements OnInit {
  date: any;
  courses: string[] = [];
  selectedUser: string = '';
userList: any;
bookTitle: string = '';
currentUser: any;

  getGenderBadgeClass(issued_by: string): string {
    switch (issued_by.toLowerCase()) {
      case 'admin':
        return 'badge badge-solid-blue';
      case 'operator':
        return 'badge badge-solid-pink';
      case 'other':
        return 'badge badge-solid-purple';
      default:
        return 'badge';
    }
  }
  ngAfterViewInit(): void {
    ($('.dropify') as any).dropify();
  }


  onFileChange(event: any): void {
    const file = event.target.files[0];
    if (file) {
      console.log('File selected:', file);
    }
  }
  columns = [
    { key: 'name', name: 'Name', visible: true },
    { key: 'username', name: 'Username', visible: true },
    { key: 'mo_no', name: 'Contact', visible: true },
    { key: 'email', name: 'Email', visible: true },
    { key: 'branch', name: 'Branch', visible: true },
    { key: 'role_name', name: 'Role', visible: true },
  ];
  
  showColumnMenu = false;
  dataSource = new MatTableDataSource<any>([]); 
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  AddUser() {
    this.router.navigate(['/users']);
  }

  ViewStudent(student: { id: any; }) {
    this.router.navigate(['student-detail', student.id]);
  }

  showForm: boolean = false;
  editMode: boolean = false;

  userForm!: FormGroup;
  UserArray: any[] = [];
  userArray:any[] = [];
  isResultLoaded = false;
  currentStudentID = "";
  searchQuery: string = '';
  filteredClients: any[] = [];
  filteredStudents = [...this.userArray];
  userRole!: string;
  profileData: any;
  mo_no!: string; // Unique identifier for the user
  role: string = '';
  roles: any[] = [];

  constructor(
    public dialog: MatDialog,
    public datePipe: DatePipe,
    private http: HttpClient,
    private formBuilder: FormBuilder,
    private router: Router,
    private authService: AuthService,
    
  ) {
    this.filteredStudents = [...this.userArray];
  }

  // ngOnInit(): void {
  //   this.getAllStudent();
  //   this.filteredStudents = [...this.userArray];
  //   this.refreshTableData();
  //   console.log('ProfileComponent Initialized');
  //   this.userRole = this.authService.getUserRole()[0];
  //   this.mo_no = this.authService.currentUserValue.mo_no;
  //   console.log('User Mobile Number (mo_no):', this.mo_no);
  //   if (this.mo_no) {
  //     this.loadProfileData();
  //   } else {
  //     console.error('User mobile number (mo_no) is undefined.');
  //   }
  //   this.http.get('http://localhost:3000/roles').subscribe((data: any) => {
  //     this.roles = data;
  //     console.log(data)
  //   });
  //   this.loadCurrentUser();
  // }
  ngOnInit(): void {
    this.loadCurrentUser();
    this.http.get('http://localhost:3000/roles').subscribe((data: any) => {
        this.roles = data;
        console.log(data);
    });
    
    this.authService.currentUser.subscribe((user: any) => {
        this.currentUser = user; 
        console.log('Current User:', this.currentUser);
        
        if (this.currentUser) {
            console.log('Current User Branch:', this.currentUser.branch || 'Branch not defined');
            this.getAllStudent();
        
        }
    });
}

  loadCurrentUser(): void {
    this.authService.currentUser.subscribe((user: any) => {
        this.currentUser = user; 
        console.log('Current User:', this.currentUser);
    });
}


  // ngAfterViewInit() {
  //   this.dataSource.paginator = this.paginator; 
  // }
  loadProfileData() {
    const apiUrl = `http://localhost:3000/api/users/${this.mo_no}`;
    this.http.get(apiUrl).subscribe(
      (data) => {
        this.profileData = data;

      },
      (error) => {
        console.error('Error fetching profile data:', error);
        this.profileData = null;
      }
    );
}
  
  formatDate(dateString: string): string {
    return this.datePipe ? this.datePipe.transform(dateString, 'dd/MM/yyyy') || dateString : dateString;

    
  }

  DownLoadPDF(): void {
    const apiUrl = 'http://localhost:8099/api/books';

    this.http.get(apiUrl).subscribe(
      (data: any) => {
        const doc = new jsPDF({
          orientation: 'landscape',
          unit: 'mm',
          format: 'a4',
        });

        const headers = [
          'Book ID', 
          'Title', 
          'Purchase Date', 
          'Description', 
          'Total Stock', 
          'Issued Copies', 
          'Remaining Stock'
        ];
        
        const body = data.data.map((book: any) => [
          book.book_id,
          book.title,
          new Date(book.purchase_date).toLocaleDateString(),
          book.description,
          book.total_stock,
          book.issued_copy,
          book.remaining_stock,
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

        doc.save('BookTable.pdf');
      },
      (error) => {
        console.error('Error fetching data:', error);
      }
    );
  } 
  showFullCourseNameIndex:number | null = null;
  showFullCoursename(studentId:number):void{
    this.showFullCourseNameIndex = this.showFullCourseNameIndex === studentId? null: studentId;
  }
  // getAllStudent() {
  //   this.http.get("http://localhost:3000/users").subscribe(
  //     (resultData: any) => {
  //       this.isResultLoaded = true;
  
  //       // Log the entire resultData to inspect its structure
  //       console.log("API Response:", resultData);
  
  //       // Check if resultData is an array
  //       if (Array.isArray(resultData)) {
  //         this.userArray = resultData;
  //         this.filteredStudents = [...this.userArray];
  //         this.dataSource.data = this.userArray; 
  //       } else {
  //         console.error("Unexpected data format:", resultData);
  //         this.userArray = []; 
  //         this.filteredStudents = [];
  //       }
  //     },
  //     (error) => {
  //       console.error("Error fetching data:", error);
  //       this.isResultLoaded = false;
  //     }
  //   );
  // }

  getAllStudent() {
    this.http.get("http://localhost:3000/users").subscribe(
      (resultData: any) => {
        this.isResultLoaded = true;
        console.log("API Response:", resultData);
  
        if (Array.isArray(resultData)) {
          this.userArray = resultData;
          console.log('All Users:', this.userArray);
  
          // Log the current user's role and branch
          console.log('Current User Role:', this.currentUser.role);
          console.log('Current User Branch:', this.currentUser.branch);
  
          if (this.currentUser.role === 'superadmin') {
            this.filteredStudents = [...this.userArray]; 
          } else {
          
            this.filteredStudents = this.userArray.filter(user => user.branch === this.currentUser.branch);
            console.log('Filtered Students:', this.filteredStudents); // Log filtered results
          }
  
          this.dataSource.data = this.filteredStudents;
        } else {
          console.error("Unexpected data format:", resultData);
          this.userArray = [];
          this.filteredStudents = [];
        }
      },
      (error) => {
        console.error("Error fetching data:", error);
        this.isResultLoaded = false;
      }
    );
  }
  
  
  
  refreshTableData() :void{
    this.getAllStudent();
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
    this.filteredStudents.sort((a, b) => {
      const valA = a[this.key];
      const valB = b[this.key];
      if (valA < valB) return this.reverse ? 1 : -1;
      if (valA > valB) return this.reverse ? -1 : 1;
      return 0; 
    });
  }
  deleteUser(mo_no: number): void {
    Swal.fire({
      title: 'Are you sure?',
      text: 'You will not be able to recover this book detail!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'No, keep it'
    }).then((result) => {
      if (result.isConfirmed) {
        this.http.delete(`http://localhost:3000/deleteuser/${mo_no}`)
          .subscribe(
            () => {
              Swal.fire(
                'Deleted!',
                'user has been deleted.',
                'success'
              );
              this.getAllStudent(); 
            },
            (error) => {
              console.error('Error deleting user:', error);
              Swal.fire(
                'Error!',
                'There was an error deleting the user.',
                'error'
              );
            }
          );
      } else if (result.dismiss === Swal.DismissReason.cancel) {
        Swal.fire(
          'Cancelled',
          'Your user is safe :)',
          'info'
        );
      }
    });
  }
  filterStudents(event: any): void {
    const searchTerm = event.target.value.toLowerCase();
    this.dataSource.filter = searchTerm.trim().toLowerCase(); 
  }  
}
