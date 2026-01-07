import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from 'src/app/services/auth.service';
import { SharedModule } from 'src/app/theme/shared/shared.module';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule,
    HttpClientModule,
    ReactiveFormsModule,
    RouterModule,
    MatDialogModule,
    SharedModule
  ],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent implements OnInit {
  userRole!: string;
  profileData: any;
  mo_no!: string;
  profile_picture: File | null = null;
  profile_picture_url: string | null = null;
  uploadedImagePath: string | null = null;

  constructor(private authService: AuthService, private http: HttpClient, private router: Router) {
    console.log('ProfileComponent Constructor');
  }
  ngOnInit() {
    console.log('ProfileComponent Initialized');
    this.userRole = this.authService.getUserRole()[0];
    this.mo_no = this.authService.currentUserValue.mo_no;
    console.log('User Mobile Number (mo_no):', this.mo_no);

    if (this.mo_no) {
      console.log('Loading profile data...');
      this.loadProfileData();
    } else {
      console.error('User mobile number (mo_no) is undefined.');
    }
  }
  loadProfileData() {
    const apiUrl = `http://localhost:3000/api/auth/api/users/${this.mo_no}`;
    console.log('API URL:', apiUrl); // Log the API URL
  
    this.http.get(apiUrl).subscribe(
      (data) => {
        console.log('Profile data loaded:', data); // Log the data fetched from the API
        this.profileData = data;
  
        // Ensure the date_of_birth is in the correct format (YYYY-MM-DD)
        if (this.profileData.user.date_of_birth) {
          this.profileData.user.date_of_birth = this.formatDate(this.profileData.user.date_of_birth);
        }
  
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
  
  // Method to format the date in YYYY-MM-DD format
  formatDate(date: string): string {
    const formattedDate = new Date(date);
    const year = formattedDate.getFullYear();
    const month = ('0' + (formattedDate.getMonth() + 1)).slice(-2);
    const day = ('0' + formattedDate.getDate()).slice(-2);
    return `${year}-${month}-${day}`;
  }
  // Form submit logic
  onSubmit() {
    console.log('Form Data:', this.profileData); // Log the form data
    
    const formData = new FormData();
  
    // Flatten profileData (if it's nested)
    const flattenedData = this.flattenObject(this.profileData);
    console.log('Flattened Data:', flattenedData); // Log flattened data
  
    // Add profile picture if available
    if (this.profile_picture) {
      formData.append('profile_picture', this.profile_picture, this.profile_picture.name);
    }
  
    // Check if there are any fields to update
    let dataToSend = false;
  
    // Append profileData fields to formData
    for (const key in flattenedData) {
      if (flattenedData.hasOwnProperty(key) && flattenedData[key]) {
        formData.append(key, flattenedData[key]);
        dataToSend = true;
      }
    }
  
    // If no fields to update, display a message and don't submit
    if (!dataToSend) {
      console.log('No data to update');
      alert('No changes detected.');
      return;
    }
  
    console.log('Submitting form to:', `http://localhost:3000/api/auth/update/${this.mo_no}`);
  
    // Send the request to update the profile (using PUT method)
    this.http.put(`http://localhost:3000/api/auth/update/${this.mo_no}`, formData).subscribe(
      (response) => {
        console.log('Profile updated successfully:', response);
        alert('Profile updated successfully!');
      },
      (error) => {
        console.error('Error updating profile:', error);
        alert('Error updating profile. Please try again.');
      }
    );
  }

  // Helper function to flatten an object (for nested objects)
  flattenObject(obj: Record<string, any>): Record<string, any> {
    const result: Record<string, any> = {};
  
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        // If the key is nested (e.g., user.name), we remove the 'user.' prefix
        if (typeof obj[key] === 'object' && obj[key] !== null) {
          const nestedObject = this.flattenObject(obj[key]);
          for (const nestedKey in nestedObject) {
            result[nestedKey] = nestedObject[nestedKey];
          }
        } else {
          result[key] = obj[key]; // Keep the key as is
        }
      }
    }
  
    return result;
  }
  
  // Handle file changes (profile picture)
  onFileChange(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      console.log('File selected:', file); // Log the selected file
      this.profile_picture = file;
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.uploadedImagePath = file.name;
        this.profile_picture_url = e.target.result; // Display preview URL
        console.log('Profile picture preview URL:', this.profile_picture_url); // Log the preview URL
      };
      reader.readAsDataURL(file);
    }
  }
  // Clear selected profile picture
  clearFile() {
    console.log('Clearing profile picture'); // Log the action
    this.uploadedImagePath = null;
    this.profile_picture_url = null;
    this.profile_picture = null;  // Clear the file input as well
    const input = document.getElementById('profile_picture') as HTMLInputElement;
    if (input) {
      input.value = '';
    }
  }
  openChangePasswordModal() {
    this.router.navigate(['/password']);
  }

  openProfile() {
    this.router.navigate(['/profile']);
  }
}
