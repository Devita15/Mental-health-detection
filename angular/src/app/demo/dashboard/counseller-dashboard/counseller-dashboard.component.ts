import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/services/auth.service';

@Component({
  selector: 'app-counseller-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './counseller-dashboard.component.html',
  styleUrl: './counseller-dashboard.component.scss'
})
export class CounsellerDashboardComponent {
  enquiriesData: any = null; // Holds the API response
  isLoading: boolean = false; // Show loader during API call
  errorMessage: string = ''; // Display errors if any
  totalCount: number = 0;

  followUpEnquiriesForToday: any[] = []; // Initialize as empty array
  overdueFollowUpEnquiries: any[] = []; // Initialize as empty array

  constructor(
    private authService: AuthService,
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.fetchEnquiriesData(); // Fetch enquiries data on component initialization
  }

  fetchEnquiriesData(): void {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    const apiUrl = 'http://localhost:3005/counsellor/enquiries';

    this.isLoading = true;
    this.http.get(apiUrl, { headers }).subscribe(
      (response: any) => {
        console.log('API Response:', response); // Log the API response to the console
        this.enquiriesData = response;
        this.totalCount = response.total_enquiries_taken_by_you.today_count + 
                          response.total_enquiries_taken_by_you.week_count +
                          response.total_enquiries_taken_by_you.month_count;

        // Assign the follow-up enquiries for today and overdue follow-up enquiries
        this.followUpEnquiriesForToday = response.follow_up_enquiries_for_today || [];
        this.overdueFollowUpEnquiries = response.overdue_follow_up_enquiries || [];

        this.isLoading = false;
      },
      (error) => {
        console.error('Error fetching enquiries:', error);
        this.errorMessage = 'Failed to fetch enquiries. Please try again later.';
        this.isLoading = false;
      }
    );
  }

  openFollowUpDetails(enquiryId: number): void {
    this.router.navigate(['/enquiry_details', enquiryId]);
  }
}
