import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './auth.component.html',
  styleUrls: ['./auth.component.scss']
})
export class AuthComponent {
  activeTab: 'signup' | 'login' = 'signup';
  loading = false;
  error = '';

  // Sign up data
  signupData = {
    email: '',
    password: '',
    confirmPassword: ''
  };

  // Login data
  loginData = {
    email: '',
    password: ''
  };

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  setActiveTab(tab: 'signup' | 'login') {
    this.activeTab = tab;
    this.error = '';
  }

  onSignUp() {
    if (this.signupData.password !== this.signupData.confirmPassword) {
      this.error = 'Passwords do not match';
      return;
    }

    this.loading = true;
    this.error = '';

    this.authService.register({
      email: this.signupData.email,
      name: this.signupData.email.split('@')[0], // Use email prefix as name
      firebase_uid: this.generateUID()
    }).subscribe({
      next: (response) => {
        this.loading = false;
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading = false;
        this.error = err.error?.message || 'Registration failed';
      }
    });
  }

  onLogin() {
    this.loading = true;
    this.error = '';

    this.authService.login(this.loginData).subscribe({
      next: (response) => {
        this.loading = false;
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading = false;
        this.error = err.error?.message || 'Login failed';
      }
    });
  }

  onFacebookAuth() {
    this.error = 'Facebook authentication coming soon!';
  }

  onGoogleAuth() {
    this.error = 'Google authentication coming soon!';
  }

  onForgotPassword(event: Event) {
    event.preventDefault();
    this.router.navigate(['/forgot-password']);
  }

  fillDemoCredentials() {
    this.loginData.email = 'test@example.com';
    this.loginData.password = 'testpassword';
  }

  fillAdminCredentials() {
    this.loginData.email = 'admin@jobmarket.com';
    this.loginData.password = 'password123';
  }

  private generateUID(): string {
    return 'uid_' + Math.random().toString(36).substr(2, 9);
  }
}
