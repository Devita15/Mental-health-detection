import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from 'src/app/services/auth.service';

@Component({
  selector: 'app-branch-admin',
  standalone: true,
  imports: [CommonModule], // Import CommonModule for Angular directives
  templateUrl: './branch-admin.component.html',
  styleUrls: ['./branch-admin.component.scss'],
})
export class BranchAdminComponent {
  enquiriesData: any = null; // Holds the API response
  isLoading: boolean = false; // Show loader during API call
  errorMessage: string = ''; // Display errors if any
  totalCount: number = 0; 

  constructor(
    private authService: AuthService,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.fetchEnquiriesData(); // Fetch enquiries data on component initialization
  }

  fetchEnquiriesData(): void {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    const apiUrl = 'http://localhost:3005/branch-admin/enquiries';

    this.isLoading = true;
    this.http.get(apiUrl, { headers }).subscribe(
      (response: any) => {
        this.enquiriesData = response;
        this.totalCount = response.total_enquiries.total_count; // Assign total count here
        this.isLoading = false;
      },
      (error) => {
        console.error('Error fetching enquiries:', error);
        this.errorMessage = 'Failed to fetch enquiries. Please try again later.';
        this.isLoading = false;
      }
    );
  }
}

