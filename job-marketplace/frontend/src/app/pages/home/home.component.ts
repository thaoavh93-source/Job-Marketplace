import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { JobService } from '../../services/job.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {
  currentUser: any = null;

  // Search properties
  searchQuery = '';
  selectedCategory = '';
  selectedLocation = '';
  selectedPriceRange = '';
  searchResults: any[] = [];
  hasSearched = false;
  allJobs: any[] = [];

  categories = [
    {
      id: 'design',
      name: 'Design & Creative',
      description: 'Logo, UI/UX, Branding, Graphic Design',
      icon: '🎨',
      image: 'https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=400&h=300&fit=crop',
      jobCount: 15,
      avgPrice: '$250-500'
    },
    {
      id: 'development',
      name: 'Web & Mobile Development',
      description: 'Website, Mobile Apps, E-commerce',
      icon: '💻',
      image: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=400&h=300&fit=crop',
      jobCount: 23,
      avgPrice: '$500-2000'
    },
    {
      id: 'writing',
      name: 'Content & Writing',
      description: 'Blog Posts, SEO Content, Copywriting',
      icon: '✍️',
      image: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=400&h=300&fit=crop',
      jobCount: 18,
      avgPrice: '$50-300'
    },
    {
      id: 'video',
      name: 'Video & Animation',
      description: 'Video Editing, Motion Graphics, Animation',
      icon: '🎬',
      image: 'https://images.unsplash.com/photo-1536240478700-b869070f9279?w=400&h=300&fit=crop',
      jobCount: 12,
      avgPrice: '$200-800'
    },
    {
      id: 'marketing',
      name: 'Digital Marketing',
      description: 'Social Media, Ads, SEO, Strategy',
      icon: '📈',
      image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=300&fit=crop',
      jobCount: 20,
      avgPrice: '$300-1200'
    },
    {
      id: 'data',
      name: 'Data & Analytics',
      description: 'Data Analysis, Visualization, BI',
      icon: '📊',
      image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=300&fit=crop',
      jobCount: 8,
      avgPrice: '$400-900'
    }
  ];

  featuredJobs = [
    {
      id: 1,
      title: 'Thiết kế Logo và Branding',
      category: 'Design',
      amount: 350,
      image: 'https://images.unsplash.com/photo-1626785774573-4b799315345d?w=300&h=200&fit=crop',
      client: 'Startup Tech',
      deadline: '5 days'
    },
    {
      id: 2,
      title: 'Phát triển Website E-commerce',
      category: 'Development',
      amount: 1500,
      image: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=300&h=200&fit=crop',
      client: 'Online Store',
      deadline: '3 weeks'
    },
    {
      id: 6,
      title: 'Mobile App Development',
      category: 'Development',
      amount: 2000,
      image: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=300&h=200&fit=crop',
      client: 'Mobile Startup',
      deadline: '1 month'
    }
  ];

  constructor(
    private router: Router,
    private authService: AuthService,
    private jobService: JobService
  ) {}

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    this.loadAllJobs();
  }

  async loadAllJobs() {
    try {
      // Auto login with test user if not logged in
      if (!this.authService.isLoggedIn()) {
        this.autoLogin();
      }
      
      this.allJobs = await this.jobService.getAvailableJobs().toPromise() || [];
    } catch (error) {
      console.error('Error loading jobs:', error);
      // Fallback to mock data if API fails
      this.allJobs = this.getMockJobs();
    }
  }

  autoLogin() {
    try {
      // Set test token directly using email
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem('token', 'test@example.com');
        const testUser = {
          ID: 7,
          name: 'Test User',
          full_name: 'Test User',
          email: 'test@example.com',
          firebase_uid: 'test123',
          role: 'user'
        };
        localStorage.setItem('user', JSON.stringify(testUser));
        this.authService['tokenSubject'].next('test@example.com');
        this.authService['currentUserSubject'].next(testUser);
        this.currentUser = this.authService.getCurrentUser();
      }
    } catch (error) {
      console.error('Error in autoLogin:', error);
    }
  }

  getMockJobs() {
    return [
      {
        id: 1,
        title: 'Thiết kế Logo và Branding cho Startup',
        description: 'Cần thiết kế logo và bộ nhận diện thương hiệu cho startup công nghệ mới. Yêu cầu thiết kế hiện đại, đơn giản và dễ nhớ.',
        category: 'Design',
        location: 'Remote',
        amount: 3500000,
        deadline: '2025-01-15',
        status: 'open'
      },
      {
        id: 2,
        title: 'Phát triển Website E-commerce',
        description: 'Xây dựng website bán hàng online với đầy đủ tính năng: giỏ hàng, thanh toán, quản lý đơn hàng.',
        category: 'Development',
        location: 'Hà Nội',
        amount: 15000000,
        deadline: '2025-02-01',
        status: 'open'
      },
      {
        id: 3,
        title: 'Viết Content Marketing',
        description: 'Viết bài content marketing cho blog công ty, tập trung vào chủ đề công nghệ và startup.',
        category: 'Writing',
        location: 'Remote',
        amount: 800000,
        deadline: '2025-01-20',
        status: 'open'
      },
      {
        id: 4,
        title: 'Mobile App Development',
        description: 'Phát triển ứng dụng mobile cho iOS và Android, tính năng chính là quản lý công việc.',
        category: 'Development',
        location: 'TP. Hồ Chí Minh',
        amount: 20000000,
        deadline: '2025-03-01',
        status: 'open'
      },
      {
        id: 5,
        title: 'Video Marketing Campaign',
        description: 'Sản xuất video quảng cáo cho chiến dịch marketing mùa hè, bao gồm concept, quay phim và edit.',
        category: 'Video',
        location: 'Đà Nẵng',
        amount: 12000000,
        deadline: '2025-01-30',
        status: 'open'
      }
    ];
  }

  onSearchInput() {
    // Real-time search as user types
    if (this.searchQuery.length >= 2) {
      this.performSearch();
    } else if (this.searchQuery.length === 0) {
      this.clearSearch();
    }
  }

  onFilterChange() {
    // Search when filters change
    if (this.searchQuery || this.selectedCategory || this.selectedLocation || this.selectedPriceRange) {
      this.performSearch();
    }
  }

  performSearch() {
    this.hasSearched = true;
    
    let filteredJobs = [...this.allJobs];

    // Filter by search query
    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase();
      filteredJobs = filteredJobs.filter(job => 
        job.title.toLowerCase().includes(query) ||
        job.description.toLowerCase().includes(query) ||
        job.category.toLowerCase().includes(query)
      );
    }

    // Filter by category
    if (this.selectedCategory) {
      filteredJobs = filteredJobs.filter(job => 
        job.category.toLowerCase() === this.selectedCategory.toLowerCase()
      );
    }

    // Filter by location
    if (this.selectedLocation) {
      filteredJobs = filteredJobs.filter(job => 
        job.location.toLowerCase().includes(this.selectedLocation.toLowerCase())
      );
    }

    // Filter by price range
    if (this.selectedPriceRange) {
      const [min, max] = this.selectedPriceRange.split('-').map(Number);
      filteredJobs = filteredJobs.filter(job => {
        if (this.selectedPriceRange === '10000000+') {
          return job.amount >= 10000000;
        }
        return job.amount >= min && job.amount <= max;
      });
    }

    this.searchResults = filteredJobs;
  }

  clearSearch() {
    this.searchQuery = '';
    this.selectedCategory = '';
    this.selectedLocation = '';
    this.selectedPriceRange = '';
    this.searchResults = [];
    this.hasSearched = false;
  }

  exploreCategory(categoryId: string) {
    this.router.navigate(['/dashboard'], { queryParams: { category: categoryId } });
  }

  viewJob(jobId: number) {
    this.router.navigate(['/job', jobId]);
  }

  acceptJob(jobId: number) {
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
        this.loadAllJobs();
      },
      error: (error) => {
        console.error('Error accepting job:', error);
        
        // Show error message
        const errorMessage = error.error?.error || 'Có lỗi xảy ra khi nhận việc';
        this.showNotification(`❌ ${errorMessage}`, 'error');
        
        // Reset button state
        if (acceptButton) {
          acceptButton.disabled = false;
          acceptButton.textContent = 'Nhận việc';
        }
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

  getJobImage(category: string): string {
    const categoryImages: { [key: string]: string } = {
      'Design': 'https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=300&h=200&fit=crop',
      'Development': 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=300&h=200&fit=crop',
      'Writing': 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=300&h=200&fit=crop',
      'Video': 'https://images.unsplash.com/photo-1536240478700-b869070f9279?w=300&h=200&fit=crop',
      'Marketing': 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=300&h=200&fit=crop',
      'Data': 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=300&h=200&fit=crop'
    };
    
    return categoryImages[category] || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=200&fit=crop';
  }

  goToDashboard() {
    this.router.navigate(['/dashboard']);
  }

  login() {
    this.router.navigate(['/login']);
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
