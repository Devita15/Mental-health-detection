import { Component, DoCheck, OnInit, ViewChild, ElementRef, Renderer2 } from '@angular/core';
import { animate, style, transition, trigger } from '@angular/animations';
import { HttpClient } from '@angular/common/http';

import { NgbDropdown } from '@ng-bootstrap/ng-bootstrap';
import { AuthService } from 'src/app/services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-nav-right',
  templateUrl: './nav-right.component.html',
  styleUrls: ['./nav-right.component.scss'],
  providers: [],
  animations: [
    trigger('slideInOutLeft', [
      transition(':enter', [style({ transform: 'translateX(100%)' }), animate('300ms ease-in', style({ transform: 'translateX(0%)' }))]),
      transition(':leave', [animate('300ms ease-in', style({ transform: 'translateX(100%)' }))])
    ]),
    trigger('slideInOutRight', [
      transition(':enter', [style({ transform: 'translateX(-100%)' }), animate('300ms ease-in', style({ transform: 'translateX(0%)' }))]),
      transition(':leave', [animate('300ms ease-in', style({ transform: 'translateX(-100%)' }))])
    ])
  ]
})
export class NavRightComponent implements DoCheck, OnInit {
  visibleUserList: boolean;
  chatMessage: boolean;
  friendId!: number;
  gradientConfig = {
    isRtlLayout: false 
  };
  notifications: any[] = [];
  showAllNotifications: boolean = false;
  apiUrl: string = 'http://localhost:8099/fees';
  dropdownStyle: any = {};
  userName: string = '';
  userRole!: string;
  profileData: any;
  mo_no!: string; // Unique identifier for the user
  role: string = '';
  roles: any[] = [];
  profile_picture: File | null = null; 
  profile_picture_url: string | null = null; 
  uploadedImagePath: string | null = null;

  constructor(private http: HttpClient, private renderer: Renderer2, private el: ElementRef,private authService: AuthService, private router: Router) {
    this.visibleUserList = false;
    this.chatMessage = false;
  }

  onChatToggle(friendID: number) {
    this.friendId = friendID;
    this.chatMessage = !this.chatMessage;
  }

  ngOnInit() {
    this.loadNotifications();
    console.log('ProfileComponent Initialized');
    this.userRole = this.authService.getUserRole()[0];
    this.mo_no = this.authService.currentUserValue.mo_no;
    console.log('User Mobile Number (mo_no):', this.mo_no);
    if (this.mo_no) {
      this.loadProfileData();
    } else {
      console.error('User mobile number (mo_no) is undefined.');
    }
    this.http.get('http://localhost:3000/roles').subscribe((data: any) => {
      this.roles = data;
    });
  }

  ngDoCheck() {
    if (document.querySelector('body')?.classList.contains('elite-rtl')) {
      this.gradientConfig.isRtlLayout = true;
    } else {
      this.gradientConfig.isRtlLayout = false;
    }
  }


  loadNotifications() {
    const today = new Date().toISOString().split('T')[0];
    this.http.get<any>(this.apiUrl).subscribe(
      response => {
        console.log('API Response:', response);

        const data = response.data;
        if (!data || !Array.isArray(data)) {
          console.error('Invalid data format:', data);
          return;
        }

        this.notifications = data.filter((fee: { formatted_installment1_date: string; formatted_installment2_date: string; formatted_installment3_date: string; }) => 
          this.isToday(fee.formatted_installment1_date) || 
          this.isToday(fee.formatted_installment2_date) || 
          this.isToday(fee.formatted_installment3_date)
        ).map((fee: { first_name: any; middle_name: any; last_name: any; fees_to_pay: any; contact_no: any; }) => ({
          name: `${fee.first_name} ${fee.middle_name} ${fee.last_name}`,
          feesToPay: fee.fees_to_pay,
          contact: fee.contact_no,
          installmentDate: today
        }));

        console.log('Filtered Notifications:', this.notifications);
        this.updateDropdownStyle();
      },
      error => {
        console.error('API Error:', error);
      }
    );
  }

  isToday(dateString: string): boolean {
    if (!dateString) return false;
    const date = new Date(dateString).toISOString().split('T')[0];
    const today = new Date().toISOString().split('T')[0];
    return date === today;
  }

  markAsRead(index: number) {
    this.notifications.splice(index, 1);
    this.updateDropdownStyle();
  }

  toggleShowAllNotifications(dropdown: NgbDropdown) {
    this.showAllNotifications = !this.showAllNotifications;
    this.updateDropdownStyle();
    dropdown.open();
  }

  clearAllNotifications() {
    this.notifications = [];
    this.updateDropdownStyle();
  }

  get notificationsToShow() {
    return this.showAllNotifications ? this.notifications : this.notifications.slice(0, 2);
  }

  updateDropdownStyle() {
    setTimeout(() => {
      const notificationCount = this.notificationsToShow.length;
      const baseHeight = 120; 
      const notificationHeight = 80; 
      const footerHeight = 40;

      this.dropdownStyle = {
        maxHeight: `${baseHeight + notificationCount * notificationHeight + footerHeight}px`,
        overflowY: 'auto'
      };
    });
  }
  toggleDropdown(): void {
    this.visibleUserList = !this.visibleUserList;
  }

  viewProfile(): void {
   
    this.router.navigate(['/profile']); 
  }
  openPassword(){
     this.router.navigate(['/password'])
  }
  logout(): void {
    this.authService.logout();
    this.router.navigate(['/auth/signin']); 
  }
  lockScreen() {
    this.router.navigate(['/lock-screen']);
  }
  openProfile() {
    this.router.navigate(['/profile']);
  }
  onFileChange(event: Event) {
    const input = event.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      const reader = new FileReader();
      
      reader.onload = (e: any) => {
        this.uploadedImagePath = file.name;
        this.profile_picture_url = e.target.result; 
      };

      reader.readAsDataURL(file);
    }
  }
  clearFile() {
    this.uploadedImagePath = null; 
    this.profile_picture_url = null;
    const input = document.getElementById('profile_picture') as HTMLInputElement;
    if (input) {
      input.value = ''; 
    }
  }
  loadProfileData() {
    const apiUrl = `http://localhost:3000/api/auth/api/users/${this.mo_no}`;
    console.log('API URL:', apiUrl); // Log the API URL
  
    this.http.get(apiUrl).subscribe(
      (data) => {
        console.log('Profile data loaded:', data); // Log the data fetched from the API
        this.profileData = data;
  
     
  
        // Set the uploaded image path to display the image
        this.uploadedImagePath = this.profileData.user.profile_picture || null;
        
        // Ensure the profile picture URL is correctly formed
        this.profile_picture_url = this.uploadedImagePath 
          ? `http://localhost:3000/uploads/${this.uploadedImagePath}` 
          : null;
  
        console.log('Profile picture URL:', this.profile_picture_url); // Log the profile picture URL
      },
      (error) => {
        console.error('Error fetching profile data:', error);
        this.profileData = null;
      }
    );
  }
  
}
