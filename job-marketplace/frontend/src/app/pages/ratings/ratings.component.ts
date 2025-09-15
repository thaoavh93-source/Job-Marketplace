import { Component, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RatingService, Rating } from '../../services/rating.service';
import { AuthService } from '../../services/auth.service';
import { JobService } from '../../services/job.service';
import { Job } from '../../models/job.model';

@Component({
  selector: 'app-ratings',
  standalone: true,
  imports: [CommonModule, FormsModule, CurrencyPipe],
  templateUrl: './ratings.component.html',
  styleUrls: ['./ratings.component.scss']
})
export class RatingsComponent implements OnInit {
  ratings: Rating[] = [];
  currentUser: any = null;
  showCreateForm = false;
  newRating: Partial<Rating> = {
    job_id: 0,
    rating: 5,
    comment: ''
  };
  availableJobs: any[] = [];
  selectedJob: any = null;

  constructor(
    private ratingService: RatingService,
    private authService: AuthService,
    private jobService: JobService
  ) {}

  ngOnInit() {
    this.loadCurrentUser();
    this.loadRatings();
    this.loadAvailableJobs();
    this.checkForPreSelectedJob();
  }

  loadCurrentUser() {
    this.authService.getCurrentUser().subscribe({
      next: (user) => {
        this.currentUser = user;
      },
      error: (error) => {
        console.error('Error loading current user:', error);
      }
    });
  }

  loadRatings() {
    this.ratingService.getRatings().subscribe({
      next: (ratings: Rating[]) => {
        this.ratings = ratings;
        console.log('Ratings loaded:', ratings);
      },
      error: (error) => {
        console.error('Error loading ratings:', error);
      }
    });
  }

  loadAvailableJobs() {
    this.jobService.getCompletedPaidJobs().subscribe({
      next: (jobs: any[]) => {
        console.log('Raw jobs from API:', jobs);
        
        // Check if jobs array is empty
        if (!jobs || jobs.length === 0) {
          console.log('No completed jobs available for rating');
          this.availableJobs = [];
          return;
        }
        
        // Map the jobs to ensure correct structure
        this.availableJobs = jobs.map(job => ({
          id: job.ID || job.id,
          title: job.Title || job.title,
          description: job.Description || job.description,
          amount: job.Amount || job.amount,
          creator_id: job.CreatorID || job.creator_id,
          doer_id: job.DoerID || job.doer_id,
          status: job.Status || job.status
        }));
        console.log('Mapped available jobs for rating:', this.availableJobs);
      },
      error: (error) => {
        console.error('Error loading available jobs:', error);
        this.availableJobs = [];
      }
    });
  }

  toggleCreateForm() {
    this.showCreateForm = !this.showCreateForm;
    if (this.showCreateForm) {
      this.resetForm();
    }
  }

  onJobSelect(jobId: number) {
    console.log('onJobSelect called with jobId:', jobId);
    console.log('Available jobs in onJobSelect:', this.availableJobs);
    this.selectedJob = this.availableJobs.find(job => job.id === jobId);
    this.newRating.job_id = jobId;
    console.log('Selected job:', this.selectedJob);
    console.log('newRating.job_id set to:', this.newRating.job_id);
  }

  createRating() {
    if (!this.newRating.job_id || this.newRating.rating === 0) {
      this.showNotification('Vui lòng chọn công việc và đánh giá số sao.', 'error');
      return;
    }

    // Check if there are any available jobs
    if (!this.availableJobs || this.availableJobs.length === 0) {
      this.showNotification('Không có công việc đã hoàn thành để đánh giá.', 'error');
      return;
    }

    console.log('Creating rating with job_id:', this.newRating.job_id);
    console.log('Available jobs:', this.availableJobs);
    console.log('Current user:', this.currentUser);

    // Determine rated_id based on the selected job and current user
    const selectedJob = this.availableJobs.find(job => job.id === this.newRating.job_id);
    console.log('Selected job found:', selectedJob);
    
    if (selectedJob) {
      if (selectedJob.creator_id === this.currentUser.ID) {
        // Current user is creator, rating the doer
        if (selectedJob.doer_id) {
          this.newRating.rated_id = selectedJob.doer_id;
        } else {
          this.showNotification('Không có người thực hiện để đánh giá.', 'error');
          return;
        }
      } else if (selectedJob.doer_id === this.currentUser.ID) {
        // Current user is doer, rating the creator
        this.newRating.rated_id = selectedJob.creator_id;
      } else {
        this.showNotification('Bạn không tham gia vào công việc này để đánh giá.', 'error');
        return;
      }
    } else {
      console.error('Job not found in availableJobs. Job ID:', this.newRating.job_id);
      console.error('Available job IDs:', this.availableJobs.map(job => job.id));
      this.showNotification('Không tìm thấy công việc đã chọn. Vui lòng chọn lại công việc.', 'error');
      return;
    }

    this.ratingService.createRating(this.newRating as Rating).subscribe({
      next: (rating) => {
        this.showNotification('Tạo đánh giá thành công!', 'success');
        this.loadRatings();
        this.toggleCreateForm();
        this.resetForm();
      },
      error: (error) => {
        console.error('Error creating rating:', error);
        this.showNotification('Lỗi khi tạo đánh giá: ' + (error.error?.error || 'Unknown error'), 'error');
      }
    });
  }

  resetForm() {
    this.newRating = {
      job_id: 0,
      rating: 5,
      comment: ''
    };
    this.selectedJob = null;
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('vi-VN');
  }

  checkForPreSelectedJob() {
    const selectedJobData = sessionStorage.getItem('selectedJobForRating');
    if (selectedJobData) {
      try {
        const job = JSON.parse(selectedJobData);
        this.selectedJob = job;
        this.newRating.job_id = job.id;
        this.showCreateForm = true;
        console.log('Pre-selected job loaded:', job);
        // Clear the stored data
        sessionStorage.removeItem('selectedJobForRating');
      } catch (error) {
        console.error('Error parsing selected job data:', error);
      }
    }
  }

  getStarArray(rating: number): string[] {
    return Array(5).fill('★').map((_, i) => i < rating ? '★' : '☆');
  }

  showNotification(message: string, type: 'success' | 'error') {
    if (type === 'success') {
      alert('✅ ' + message);
    } else {
      alert('❌ ' + message);
    }
  }
}
