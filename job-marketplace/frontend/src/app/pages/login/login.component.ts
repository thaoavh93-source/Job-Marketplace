import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  showRegister = false;
  showPassword = false;
  
  loginData = {
    email: '',
    password: ''
  };

  registerData = {
    name: '',
    email: '',
    phone: '',
    password: ''
  };
  
  loading = false;
  error = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  onSubmit() {
    if (!this.loginData.email.trim() || !this.loginData.password.trim()) {
      this.error = 'Vui lòng nhập đầy đủ email và mật khẩu';
      return;
    }

    this.loading = true;
    this.error = '';

    console.log('Attempting login with:', this.loginData);

    this.authService.emailLogin(this.loginData).subscribe({
      next: (response) => {
        console.log('Login successful:', response);
        this.loading = false;
        this.router.navigate(['/dashboard']);
      },
      error: (error) => {
        console.error('Login error:', error);
        this.loading = false;
        this.error = error.error?.error || error.error?.message || 'Đăng nhập thất bại. Vui lòng thử lại.';
      }
    });
  }

  onRegister() {
    if (!this.registerData.name.trim() || !this.registerData.email.trim() || 
        !this.registerData.phone.trim() || !this.registerData.password.trim()) {
      this.error = 'Vui lòng nhập đầy đủ thông tin';
      return;
    }

    this.loading = true;
    this.error = '';

    const registerPayload = {
      name: this.registerData.name,
      email: this.registerData.email,
      phone: this.registerData.phone,
      password: this.registerData.password,
      full_name: this.registerData.name,
      firebase_uid: `user_${Date.now()}`
    };

    this.authService.register(registerPayload).subscribe({
      next: (response) => {
        console.log('Registration successful:', response);
        this.loading = false;
        this.router.navigate(['/dashboard']);
      },
      error: (error) => {
        console.error('Registration error:', error);
        this.loading = false;
        this.error = error.error?.error || 'Đăng ký thất bại. Vui lòng thử lại.';
      }
    });
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
    const passwordInput = document.getElementById('password') as HTMLInputElement;
    if (passwordInput) {
      passwordInput.type = this.showPassword ? 'text' : 'password';
    }
  }

  onForgotPassword(event: Event) {
    event.preventDefault();
    alert('Tính năng quên mật khẩu sẽ được phát triển sau.');
  }

  showRegisterForm() {
    this.showRegister = true;
    this.error = '';
  }

  fillDemoCredentials() {
    this.loginData.email = 'user@demo.com';
    this.loginData.password = 'demo123';
    console.log('Filled demo credentials:', this.loginData);
  }

  fillAdminCredentials() {
    this.loginData.email = 'admin@demo.com';
    this.loginData.password = 'admin123';
    console.log('Filled admin credentials:', this.loginData);
  }
}
