import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { JobService } from '../../services/job.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-create-job',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './create-job.component.html',
  styleUrls: ['./create-job.component.scss']
})
export class CreateJobComponent {
  job = {
    title: '',
    description: '',
    category: '',
    location: '',
    amount: 0
  };

  categories = [
    'Design',
    'Development', 
    'Writing',
    'Marketing',
    'Data',
    'Video',
    'Education'
  ];

  loading = false;
  error = '';

  constructor(
    private jobService: JobService,
    private authService: AuthService,
    private router: Router
  ) {
    // Auto login with test user if not logged in
    if (!this.authService.isLoggedIn()) {
      this.autoLogin();
    }
  }

  autoLogin() {
    // Use email as token for SimpleAuthMiddleware
    const testEmail = 'test@example.com';
    const testUser = {
      ID: 5,
      name: 'test',
      full_name: '',
      email: 'test@example.com',
      firebase_uid: 'test123',
      role: 'user'
    };
    
    localStorage.setItem('token', testEmail);
    localStorage.setItem('user', JSON.stringify(testUser));
    this.authService['tokenSubject'].next(testEmail);
    this.authService['currentUserSubject'].next(testUser);
  }

  onSubmit() {
    if (this.validateForm()) {
      this.loading = true;
      this.createJob();
    }
  }

  validateForm(): boolean {
    if (!this.job.title.trim()) {
      this.error = 'Vui lòng nhập tiêu đề công việc';
      return false;
    }
    if (!this.job.description.trim()) {
      this.error = 'Vui lòng nhập mô tả công việc';
      return false;
    }
    if (!this.job.category) {
      this.error = 'Vui lòng chọn danh mục';
      return false;
    }
    if (this.job.amount <= 0) {
      this.error = 'Vui lòng nhập ngân sách hợp lệ';
      return false;
    }
    this.error = '';
    return true;
  }

  createJob() {
    // Prepare simple job data without images
    const jobData = {
      title: this.job.title,
      description: this.job.description,
      location: this.job.location || 'Hà Nội',
      category: this.job.category,
      amount: this.job.amount,
      deadline: '',
      requirements: [],
      skills_required: [],
      images: [] // Empty array for now
    };

    console.log('=== DEBUG JOB CREATION ===');
    console.log('Sending job data:', jobData);
    console.log('Current user:', this.authService.getCurrentUserValue());
    console.log('Auth headers:', this.authService.getAuthHeaders_());
    console.log('========================');

    this.jobService.createJob(jobData).subscribe({
      next: (response) => {
        console.log('✅ Job created successfully:', response);
        this.loading = false;
        this.router.navigate(['/dashboard']);
      },
      error: (error) => {
        console.error('❌ Error creating job:', error);
        console.error('Error details:', error.error);
        console.error('Error status:', error.status);
        console.error('Error message:', error.message);
        console.error('Error response:', error);
        
        // More detailed error handling
        let errorMessage = 'Có lỗi xảy ra khi tạo công việc';
        if (error.error?.error) {
          errorMessage += ': ' + error.error.error;
        } else if (error.error?.message) {
          errorMessage += ': ' + error.error.message;
        } else if (error.message) {
          errorMessage += ': ' + error.message;
        } else if (error.status === 0) {
          errorMessage += ': Không thể kết nối đến server';
        } else if (error.status === 401) {
          errorMessage += ': Không có quyền truy cập';
        } else if (error.status === 500) {
          errorMessage += ': Lỗi server';
        } else {
          errorMessage += ': Lỗi không xác định';
        }
        
        this.error = errorMessage;
        this.loading = false;
      }
    });
  }

  goBack() {
    this.router.navigate(['/dashboard']);
  }
}
