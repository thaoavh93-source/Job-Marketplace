import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { JobService } from '../../services/job.service';
import { WalletService } from '../../services/wallet.service';
import { User } from '../../models/user.model';
import { Job } from '../../models/job.model';
import { WalletInfo } from '../../models/wallet.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  currentUser: User | null = null;
  walletInfo: WalletInfo | null = null;
  availableJobs: Job[] = [];
  myJobs: Job[] = [];
  receivedJobs: Job[] = [];
  loading = {
    user: false,
    wallet: false,
    jobs: false
  };
  private isLoadingJobs = false;

  constructor(
    private authService: AuthService,
    private jobService: JobService,
    private walletService: WalletService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadCurrentUser();
    this.loadWalletInfo();
    this.loadJobs();
    
    // Debug: Check if user is logged in
    console.log('Dashboard initialized, user logged in:', this.authService.isLoggedIn());
    console.log('Current user:', this.authService.getCurrentUserValue());
  }

  loadCurrentUser(): void {
    this.loading.user = true;
    this.authService.getCurrentUser().subscribe({
      next: (user) => {
        this.currentUser = user;
        this.loading.user = false;
      },
      error: (error) => {
        console.error('Error loading user:', error);
        this.loading.user = false;
      }
    });
  }

  loadWalletInfo(): void {
    this.loading.wallet = true;
    this.walletService.getWalletInfo().subscribe({
      next: (wallet) => {
        this.walletInfo = wallet;
        this.loading.wallet = false;
      },
      error: (error) => {
        console.error('Error loading wallet:', error);
        this.loading.wallet = false;
      }
    });
  }

  loadJobs(): void {
    if (this.isLoadingJobs) {
      console.log('Jobs are already loading, skipping...');
      return;
    }
    
    this.isLoadingJobs = true;
    this.loading.jobs = true;
    
    let completedRequests = 0;
    const totalRequests = 3;
    
    const checkLoadingComplete = () => {
      completedRequests++;
      console.log(`Completed requests: ${completedRequests}/${totalRequests}`);
      if (completedRequests >= totalRequests) {
        console.log('All requests completed, setting loading to false');
        this.loading.jobs = false;
        this.isLoadingJobs = false;
      }
    };
    
    // Fallback timeout to prevent infinite loading
    setTimeout(() => {
      if (this.loading.jobs) {
        console.warn('Loading timeout reached, forcing loading to complete');
        this.loading.jobs = false;
      }
    }, 5000); // 5 seconds timeout
    
    // Load available jobs
    this.jobService.getAvailableJobs().subscribe({
      next: (jobs) => {
        console.log('Available jobs loaded:', jobs);
        this.availableJobs = jobs || [];
        checkLoadingComplete();
      },
      error: (error) => {
        console.error('Error loading available jobs:', error);
        this.availableJobs = [];
        checkLoadingComplete();
      }
    });

    // Load my created jobs (exclude completed ones)
    this.jobService.getMyJobs().subscribe({
      next: (jobs) => {
        console.log('My jobs loaded:', jobs);
        // Filter out completed jobs
        this.myJobs = (jobs || []).filter(job => job.status !== 'completed');
        checkLoadingComplete();
      },
      error: (error) => {
        console.error('Error loading my jobs:', error);
        this.myJobs = [];
        checkLoadingComplete();
      }
    });

    // Load received jobs (exclude completed ones)
    this.jobService.getReceivedJobs().subscribe({
      next: (jobs) => {
        console.log('Received jobs loaded:', jobs);
        // Filter out completed jobs
        this.receivedJobs = (jobs || []).filter(job => job.status !== 'completed');
        checkLoadingComplete();
      },
      error: (error) => {
        console.error('Error loading received jobs:', error);
        this.receivedJobs = [];
        checkLoadingComplete();
      }
    });
  }

  acceptJob(jobId: number): void {
    // Show loading state
    const acceptButton = document.querySelector(`[data-job-id="${jobId}"] .btn-accept`) as HTMLButtonElement;
    if (acceptButton) {
      acceptButton.disabled = true;
      acceptButton.textContent = 'Đang xử lý...';
    }

    this.jobService.acceptJob(jobId).subscribe({
      next: (response) => {
        console.log('Job accepted:', response);
        
        // Show success message
        this.showNotification('🎉 Nhận việc thành công!', 'success');
        
        // Reload jobs to update UI
        this.loadJobs();
        
        // Reload wallet to show updated balance
        this.loadWalletInfo();
      },
      error: (error) => {
        console.error('Error accepting job:', error);
        
        // Show error message with better handling
        let errorMessage = 'Có lỗi xảy ra khi nhận việc';
        if (error.error?.error) {
          errorMessage = error.error.error;
        } else if (error.error) {
          errorMessage = error.error;
        } else if (error.message) {
          errorMessage = error.message;
        }
        
        // Translate common error messages
        if (errorMessage.includes('already accepted')) {
          errorMessage = 'Công việc này đã được người khác nhận';
        } else if (errorMessage.includes('not found')) {
          errorMessage = 'Không tìm thấy công việc';
        } else if (errorMessage.includes('insufficient balance')) {
          errorMessage = 'Số dư không đủ để nhận việc';
        }
        
        this.showNotification(`❌ ${errorMessage}`, 'error');
        
        // Reset button state
        if (acceptButton) {
          acceptButton.disabled = false;
          acceptButton.textContent = 'Nhận việc';
        }
      }
    });
  }

  completeJob(jobId: number): void {
    // Show loading state
    const completeButton = document.querySelector(`[data-job-id="${jobId}"] .btn-complete`) as HTMLButtonElement;
    if (completeButton) {
      completeButton.disabled = true;
      completeButton.innerHTML = '<i class="icon">⏳</i> Đang xử lý...';
    }

    this.jobService.completeJobByDoer(jobId).subscribe({
      next: (response) => {
        console.log('Job completed:', response);
        
        // Show success message
        this.showNotification('✅ Hoàn thành công việc thành công!', 'success');
        
        // Reload jobs to update UI
        this.loadJobs();
      },
      error: (error) => {
        console.error('Error completing job:', error);
        
        // Show error message with better handling
        let errorMessage = 'Có lỗi xảy ra khi hoàn thành công việc';
        if (error.error?.error) {
          errorMessage = error.error.error;
        } else if (error.error) {
          errorMessage = error.error;
        } else if (error.message) {
          errorMessage = error.message;
        }
        
        // Translate common error messages
        if (errorMessage.includes('not found')) {
          errorMessage = 'Không tìm thấy công việc';
        } else if (errorMessage.includes('not authorized')) {
          errorMessage = 'Bạn không có quyền hoàn thành công việc này';
        }
        
        this.showNotification(`❌ ${errorMessage}`, 'error');
        
        // Reset button state
        if (completeButton) {
          completeButton.disabled = false;
          completeButton.innerHTML = '<i class="icon">✅</i> Hoàn thành công việc';
        }
      }
    });
  }

  confirmJob(jobId: number): void {
    console.log('Confirm job clicked for ID:', jobId);
    
    // Show loading state - try multiple selectors
    let confirmButton = document.querySelector(`[data-job-id="${jobId}"] .btn-confirm`) as HTMLButtonElement;
    
    if (!confirmButton) {
      // Try alternative selectors
      confirmButton = document.querySelector(`button[data-job-id="${jobId}"]`) as HTMLButtonElement;
    }
    
    if (!confirmButton) {
      // Try finding by text content
      const buttons = document.querySelectorAll('button');
      confirmButton = Array.from(buttons).find(btn => 
        btn.textContent?.includes('Xác nhận & Thanh toán')
      ) as HTMLButtonElement;
    }
    
    if (confirmButton) {
      confirmButton.disabled = true;
      confirmButton.textContent = 'Đang xử lý...';
      console.log('Button state updated');
    } else {
      console.error('Confirm button not found for job ID:', jobId);
    }

    this.jobService.confirmJobDone(jobId).subscribe({
      next: (response) => {
        console.log('Job confirmed:', response);
        
        // Show success message
        this.showNotification('💰 Thanh toán thành công!', 'success');
        
        // Reload jobs to update UI
        this.loadJobs();
        
        // Reload wallet to show updated balance
        this.loadWalletInfo();
      },
      error: (error) => {
        console.error('Error confirming job:', error);
        
        // Show error message with better handling
        let errorMessage = 'Có lỗi xảy ra khi xác nhận công việc';
        if (error.error?.error) {
          errorMessage = error.error.error;
        } else if (error.error) {
          errorMessage = error.error;
        } else if (error.message) {
          errorMessage = error.message;
        }
        
        // Translate common error messages
        if (errorMessage.includes('not found')) {
          errorMessage = 'Không tìm thấy công việc';
        } else if (errorMessage.includes('not authorized')) {
          errorMessage = 'Bạn không có quyền xác nhận công việc này';
        } else if (errorMessage.includes('insufficient balance')) {
          errorMessage = 'Số dư không đủ để thanh toán. Vui lòng nạp tiền vào ví!';
        }
        
        this.showNotification(`❌ ${errorMessage}`, 'error');
        
        // Reset button state
        if (confirmButton) {
          confirmButton.disabled = false;
          confirmButton.textContent = '✅ Xác nhận & Thanh toán';
        }
      }
    });
  }

  confirmPayment(jobId: number): void {
    console.log('Confirm payment clicked for ID:', jobId);
    
    this.jobService.confirmPayment(jobId).subscribe({
      next: (response) => {
        console.log('Payment confirmed:', response);
        
        // Show success message
        this.showNotification('💰 Thanh toán thành công! Công việc đã được chuyển vào danh sách hoàn thành.', 'success');
        
        // Reload jobs to update UI
        this.loadJobs();
        
        // Reload wallet to show updated balance
        this.loadWalletInfo();
        
        // Auto redirect to completed jobs page after 2 seconds
        setTimeout(() => {
          this.router.navigate(['/completed-jobs']);
        }, 2000);
      },
      error: (error) => {
        console.error('Error confirming payment:', error);
        let errorMessage = 'Có lỗi khi xác nhận thanh toán!';
        if (error.error?.error) {
          errorMessage = error.error.error;
        } else if (error.error) {
          errorMessage = error.error;
        }
        this.showNotification(`❌ ${errorMessage}`, 'error');
      }
    });
  }

  setJobPendingPayment(jobId: number): void {
    console.log('Set pending payment clicked for ID:', jobId);
    
    this.jobService.setJobPendingPayment(jobId).subscribe({
      next: (response) => {
        console.log('Job status updated:', response);
        this.showNotification('🔄 Đã cập nhật trạng thái job thành pending_payment!', 'success');
        this.loadJobs();
      },
      error: (error) => {
        console.error('Error updating job status:', error);
        this.showNotification('❌ Có lỗi khi cập nhật trạng thái job!', 'error');
      }
    });
  }

  addBalance(): void {
    const amount = prompt('Nhập số tiền muốn nạp (USD):');
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      this.showNotification('❌ Số tiền không hợp lệ!', 'error');
      return;
    }

    const addBalanceData = {
      amount: Number(amount),
      description: 'Nạp tiền vào ví',
      firebase_uid: this.currentUser?.firebase_uid || ''
    };

    this.walletService.addBalance(addBalanceData).subscribe({
      next: (response) => {
        console.log('Balance added:', response);
        this.showNotification(`💰 Đã nạp $${amount} vào ví!`, 'success');
        this.loadWalletInfo(); // Reload wallet info
      },
      error: (error) => {
        console.error('Error adding balance:', error);
        this.showNotification('❌ Có lỗi khi nạp tiền!', 'error');
      }
    });
  }

  showNotification(message: string, type: 'success' | 'error' | 'info'): void {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
      <div class="notification-content">
        <span class="notification-message">${message}</span>
        <button class="notification-close" onclick="this.parentElement.parentElement.remove()">×</button>
      </div>
    `;
    
    // Add to page
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
      if (notification.parentElement) {
        notification.remove();
      }
    }, 5000);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  viewJobDetail(jobId: number) {
    this.router.navigate(['/job', jobId]);
  }

  getJobImage(category: string): string {
    const imageMap: { [key: string]: string } = {
      'Design': 'https://images.unsplash.com/photo-1626785774573-4b799315345d?w=400&h=250&fit=crop',
      'Development': 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=400&h=250&fit=crop',
      'Writing': 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=400&h=250&fit=crop',
      'Video': 'https://images.unsplash.com/photo-1536240478700-b869070f9279?w=400&h=250&fit=crop',
      'Marketing': 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=250&fit=crop',
      'Data': 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=250&fit=crop'
    };
    
    return imageMap[category] || 'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=400&h=250&fit=crop';
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'open': return 'status-open';
      case 'in_progress': return 'status-progress';
      case 'pending_confirmation': return 'status-pending';
      case 'completed': return 'status-completed';
      case 'cancelled': return 'status-cancelled';
      default: return 'status-default';
    }
  }

  getVietnameseStatus(status: string): string {
    switch (status) {
      case 'open': return 'Đang mở';
      case 'in_progress': return 'Đang thực hiện';
      case 'pending_confirmation': return 'Chờ xác nhận';
      case 'completed': return 'Đã hoàn thành';
      case 'cancelled': return 'Đã hủy';
      default: return 'Không xác định';
    }
  }

  getVietnameseCategory(category: string): string {
    switch (category) {
      case 'Design': return 'Thiết kế';
      case 'Development': return 'Lập trình';
      case 'Writing': return 'Viết lách';
      case 'Video': return 'Video';
      case 'Marketing': return 'Marketing';
      case 'Data': return 'Dữ liệu';
      case 'Education': return 'Giáo dục';
      default: return 'Khác';
    }
  }

  scrollToAvailableJobs(): void {
    const element = document.querySelector('.jobs-section h2');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  isAdmin(): boolean {
    return this.currentUser?.role === 'admin' || this.currentUser?.email === 'admin@jobmarket.com';
  }

  isJobCreator(job: any): boolean {
    if (!this.currentUser || !job) {
      return false;
    }
    
    // Kiểm tra cả ID và creator_id
    const isCreator = job.creator_id === this.currentUser.ID || 
                     job.Creator?.ID === this.currentUser.ID;
    
    return isCreator;
  }
}
