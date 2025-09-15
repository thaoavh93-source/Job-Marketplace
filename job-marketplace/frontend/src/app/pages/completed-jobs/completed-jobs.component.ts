import { Component, OnInit } from '@angular/core';
import { JobService } from '../../services/job.service';
import { Job } from '../../models/job.model';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';

@Component({
  selector: 'app-completed-jobs',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './completed-jobs.component.html',
  styleUrls: ['./completed-jobs.component.scss']
})
export class CompletedJobsComponent implements OnInit {
  completedJobs: Job[] = [];
  loading = false;
  error: string | null = null;

  constructor(
    private jobService: JobService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadCompletedJobs();
  }

  loadCompletedJobs(): void {
    this.loading = true;
    this.error = null;

    this.jobService.getCompletedPaidJobs().subscribe({
      next: (jobs) => {
        this.completedJobs = jobs;
        this.loading = false;
        console.log('Completed jobs loaded:', jobs);
      },
      error: (error) => {
        console.error('Error loading completed jobs:', error);
        this.error = 'Không thể tải danh sách công việc đã hoàn thành';
        this.loading = false;
      }
    });
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'completed':
        return 'status-completed';
      case 'pending_payment':
        return 'status-pending';
      case 'in_progress':
        return 'status-progress';
      default:
        return 'status-default';
    }
  }

  getStatusText(status: string): string {
    switch (status) {
      case 'completed':
        return 'Đã hoàn thành';
      case 'pending_payment':
        return 'Chờ thanh toán';
      case 'in_progress':
        return 'Đang thực hiện';
      default:
        return status;
    }
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  }

  formatDate(dateString: string | undefined): string {
    if (!dateString) {
      return 'N/A';
    }
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  goToRatings(job: Job): void {
    // Store job info in sessionStorage for pre-filling the rating form
    sessionStorage.setItem('selectedJobForRating', JSON.stringify(job));
    this.router.navigate(['/ratings']);
  }
}
