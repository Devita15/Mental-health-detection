import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/theme/shared/shared.module';

@Component({
  selector: 'app-sign-up',
  standalone: true,
  imports: [SharedModule, RouterModule],
  templateUrl: './sign-up.component.html',
  styleUrls: ['./sign-up.component.scss']
})
export default class SignUpComponent implements OnInit {
  changePasswordForm: FormGroup;
  loading = false;
  successMessage: string = '';
  errorMessage: string = '';

  constructor(private fb: FormBuilder, private http: HttpClient, private router: Router) {
    this.changePasswordForm = this.fb.group({
      currentPassword: ['', [Validators.required]],
      newPassword: ['', [Validators.required, Validators.minLength(6)]]
    });
  }
  ngOnInit(): void {
    this.onSubmit();
  }

  get formControls() {
    return this.changePasswordForm.controls;
  }

  onSubmit() {
    if (this.changePasswordForm.invalid) {
      return;
    }

    this.loading = true;
    const passwords = {
      currentPassword: this.changePasswordForm.value.currentPassword.trim(),
      newPassword: this.changePasswordForm.value.newPassword.trim()
    };

    this.http.post<{ message: string }>('http://localhost:3000/change-password', passwords)
      .subscribe({
        next: (response) => {
          this.successMessage = response.message;
          this.errorMessage = '';
          this.loading = false;
          // Optionally redirect or clear the form after success
          // this.router.navigate(['/somewhere']);
        },
        error: (err) => {
          this.errorMessage = err.error?.error || 'Failed to change password.';
          this.successMessage = '';
          this.loading = false;
        }
      });
  }
}