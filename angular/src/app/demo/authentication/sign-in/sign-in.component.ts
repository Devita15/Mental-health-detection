import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/theme/shared/shared.module';

@Component({
  selector: 'app-sign-in',
  standalone: true,
  imports: [SharedModule, RouterModule],
  templateUrl: './sign-in.component.html',
  styleUrls: ['./sign-in.component.scss']
})
export default class SignInComponent {
  signInForm: FormGroup;
  isSubmitted = false;
  loading = false;
  errorMessage: string = '';
  currentUserProfile: any; // Variable to hold user profile

  constructor(private fb: FormBuilder, private http: HttpClient, private router: Router) {
    this.signInForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  get formControls() {
    return this.signInForm.controls;
  }

  onSubmit() {
    this.isSubmitted = true;

    // If the form is invalid, stop the submission
    if (this.signInForm.invalid) {
      console.log('Form is invalid');
      return;
    }

    this.loading = true;
    const credentials = {
      email: this.signInForm.value.email.trim(),
      password: this.signInForm.value.password.trim()
    };

    console.log('Credentials being sent:', credentials);

    this.http.post<{ success: string, token: string, role: string, mo_no: string, branch: string, id: number }>(
      'http://localhost:3000/api/auth/login', credentials)
      .subscribe({
        next: (response) => {
          console.log('Response from server:', response);

          if (response.success === 'Login successful') {
            const role = response.role;
            const mo_no = response.mo_no; 
            const branch = response.branch; 
            const token = response.token;
            const id = response.id; // Ensure id is of type 'number' in response
            console.log("IIDDD",id);

            // Store user data in localStorage
            localStorage.setItem('token', token);
            localStorage.setItem('currentUser', JSON.stringify(response)); // Store the full response (including id)

            // Fetch user profile using `mo_no` or `id`
            this.fetchUserProfile(mo_no);

            // Navigate based on role
            if (role === 'Doctor') {
              this.router.navigate(['/analytics']);
            } else if (role === 'Admin') {
              this.router.navigate(['/branch-admin']);
            } else {
              this.router.navigate(['/access-denied']);
            }

            this.displaySuccessMessage();
          } else {
            this.handleLoginError('Invalid email or password');
          }
        },
        error: (err) => {
          console.error('Error occurred during login:', err);
          this.handleLoginError('Login failed. Please try again.');
        }
      });
  }

  fetchUserProfile(mo_no: string) {
    this.http.get<any>(`http://localhost:3000/api/auth/api/users/${mo_no}`).subscribe({
      next: (userProfile) => {
        console.log('Fetched User Profile:', userProfile); // Log entire userProfile
        this.currentUserProfile = userProfile; // Store user profile
      },
      error: (err) => {
        console.error('Failed to fetch user profile', err);
      }
    });
  }

  handleLoginError(message: string) {
    this.errorMessage = message;
    this.loading = false;
  }
  displaySuccessMessage() {
    localStorage.setItem('showSuccessMessage', 'true');
  }
  navigateToSignUp() {
    this.router.navigate(['/auth/signup']);
  }
}
