import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-lock-screen',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './lock-screen.component.html',
  styleUrl: './lock-screen.component.scss'
})
export class LockScreenComponent {
  password: string = '';

  constructor(private authService: AuthService, private router: Router) {}

  unlock() {
    if (this.authService.validatePassword(this.password)) {
      this.router.navigate(['/analytics']); 
    } else {
      alert('Incorrect password');
    }
  }

}
