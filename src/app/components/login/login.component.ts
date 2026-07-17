import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { FormsModule } from '@angular/forms';
import { NgIf } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink, NgIf],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  email = '';
  password = '';
  errorMessage = signal<string | null>(null);

  private authService = inject(AuthService);
  private router = inject(Router);

  onSubmit() {
    this.errorMessage.set(null);
    const success = this.authService.login(this.email, this.password);
    if (success) {
      this.redirectByRole();
    } else {
      this.errorMessage.set('อีเมลหรือรหัสผ่านไม่ถูกต้อง');
    }
  }

  quickLogin(email: string, pass: string) {
    this.email = email;
    this.password = pass;
    this.onSubmit();
  }

  private redirectByRole() {
    const role = this.authService.userRole();
    if (role === 'admin') {
      this.router.navigate(['/admin']);
    } else if (role === 'officer') {
      this.router.navigate(['/officer']);
    } else {
      this.router.navigate(['/reporter']);
    }
  }
}
