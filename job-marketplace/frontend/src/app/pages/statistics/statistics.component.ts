import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { Chart, ChartConfiguration, ChartData } from 'chart.js';

@Component({
  selector: 'app-statistics',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './statistics.component.html',
  styleUrls: ['./statistics.component.scss']
})
export class StatisticsComponent implements OnInit, OnDestroy {
  currentUser: any = null;
  loading = false;
  
  // Thống kê tổng quan
  totalIncome = 0;
  totalJobs = 0;
  completedJobs = 0;
  pendingJobs = 0;
  averageJobValue = 0;
  
  // Dữ liệu biểu đồ
  monthlyIncome: any[] = [];
  jobCategories: any[] = [];
  incomeTrend: any[] = [];
  
  // Chart instances
  incomeChart: Chart | null = null;
  categoryChart: Chart | null = null;
  trendChart: Chart | null = null;
  
  // Mock data cho demo
  mockStatistics = {
    totalIncome: 2850,
    totalJobs: 8,
    completedJobs: 5,
    pendingJobs: 3,
    averageJobValue: 356,
    monthlyIncome: [
      { month: 'T1', income: 0 },
      { month: 'T2', income: 0 },
      { month: 'T3', income: 0 },
      { month: 'T4', income: 0 },
      { month: 'T5', income: 0 },
      { month: 'T6', income: 0 },
      { month: 'T7', income: 1850 },
      { month: 'T8', income: 1000 },
      { month: 'T9', income: 0 },
      { month: 'T10', income: 0 },
      { month: 'T11', income: 0 },
      { month: 'T12', income: 0 }
    ],
    jobCategories: [
      { category: 'Thiết kế', count: 3, income: 1200 },
      { category: 'Lập trình', count: 2, income: 900 },
      { category: 'Viết lách', count: 1, income: 300 },
      { category: 'Video', count: 1, income: 400 },
      { category: 'Marketing', count: 1, income: 50 }
    ],
    incomeTrend: [
      { date: '2025-07-01', income: 0 },
      { date: '2025-07-15', income: 350 },
      { date: '2025-07-20', income: 800 },
      { date: '2025-07-25', income: 1200 },
      { date: '2025-07-30', income: 1850 },
      { date: '2025-08-05', income: 2100 },
      { date: '2025-08-10', income: 2500 },
      { date: '2025-08-15', income: 2850 }
    ]
  };

  constructor(private authService: AuthService) {}

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUserValue();
    this.loadStatistics();
    
    // Lắng nghe sự kiện job được nhận
    this.listenForJobAcceptance();
  }

  listenForJobAcceptance() {
    // Lắng nghe sự kiện từ localStorage hoặc custom event
    window.addEventListener('storage', (event) => {
      if (event.key === 'acceptedJobs') {
        this.updateStatisticsFromAcceptedJobs();
      }
    });
    
    // Lắng nghe custom event khi job được nhận
    window.addEventListener('jobAccepted', () => {
      this.updateStatisticsFromAcceptedJobs();
    });
  }

  updateStatisticsFromAcceptedJobs() {
    const acceptedJobs = JSON.parse(localStorage.getItem('acceptedJobs') || '[]');
    
    // Cập nhật thống kê dựa trên accepted jobs
    this.totalJobs = acceptedJobs.length;
    this.completedJobs = Math.floor(acceptedJobs.length * 0.6); // Giả sử 60% hoàn thành
    this.pendingJobs = this.totalJobs - this.completedJobs;
    
    // Tính toán thu nhập dựa trên job amounts
    this.calculateIncomeFromAcceptedJobs(acceptedJobs);
    
    // Re-render charts
    setTimeout(() => {
      this.renderCharts();
    }, 100);
  }

  calculateIncomeFromAcceptedJobs(acceptedJobIds: number[]) {
    // Mock job amounts - trong thực tế sẽ lấy từ API
    const jobAmounts: { [key: number]: number } = {
      1: 350, 2: 1500, 3: 600, 4: 800, 5: 1200, 6: 2000, 7: 900, 8: 450, 9: 300, 10: 400, 11: 800, 12: 600, 13: 200, 14: 700
    };
    
    this.totalIncome = acceptedJobIds.reduce((sum, jobId) => {
      return sum + (jobAmounts[jobId] || 0);
    }, 0);
    
    this.averageJobValue = this.totalJobs > 0 ? Math.round(this.totalIncome / this.totalJobs) : 0;
    
    // Cập nhật monthly income
    this.updateMonthlyIncome();
  }

  updateMonthlyIncome() {
    const currentMonth = new Date().getMonth(); // 0-11
    this.monthlyIncome[currentMonth].income = this.totalIncome;
  }

  loadStatistics() {
    this.loading = true;
    
    // Simulate API call
    setTimeout(() => {
      this.totalIncome = this.mockStatistics.totalIncome;
      this.totalJobs = this.mockStatistics.totalJobs;
      this.completedJobs = this.mockStatistics.completedJobs;
      this.pendingJobs = this.mockStatistics.pendingJobs;
      this.averageJobValue = this.mockStatistics.averageJobValue;
      this.monthlyIncome = this.mockStatistics.monthlyIncome;
      this.jobCategories = this.mockStatistics.jobCategories;
      this.incomeTrend = this.mockStatistics.incomeTrend;
      
      this.loading = false;
      this.renderCharts();
    }, 1000);
  }

  renderCharts() {
    this.renderIncomeChart();
    this.renderCategoryChart();
    this.renderTrendChart();
  }

  renderIncomeChart() {
    const canvas = document.getElementById('incomeChart') as HTMLCanvasElement;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Destroy existing chart if exists
    if (this.incomeChart) {
      this.incomeChart.destroy();
    }

    const data = this.monthlyIncome;
    
    this.incomeChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: data.map(item => item.month),
        datasets: [{
          label: 'Thu nhập ($)',
          data: data.map(item => item.income),
          backgroundColor: data.map(item => item.income > 0 ? '#4CAF50' : '#E0E0E0'),
          borderColor: '#4CAF50',
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: function(value) {
                return '$' + value;
              }
            }
          }
        }
      }
    });
  }

  renderCategoryChart() {
    const canvas = document.getElementById('categoryChart') as HTMLCanvasElement;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Destroy existing chart if exists
    if (this.categoryChart) {
      this.categoryChart.destroy();
    }

    const data = this.jobCategories;
    const colors = ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF'];
    
    this.categoryChart = new Chart(ctx, {
      type: 'pie',
      data: {
        labels: data.map(item => item.category),
        datasets: [{
          data: data.map(item => item.count),
          backgroundColor: colors.slice(0, data.length),
          borderWidth: 2,
          borderColor: '#fff'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              padding: 20,
              usePointStyle: true
            }
          }
        }
      }
    });
  }

  renderTrendChart() {
    const canvas = document.getElementById('trendChart') as HTMLCanvasElement;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Destroy existing chart if exists
    if (this.trendChart) {
      this.trendChart.destroy();
    }

    const data = this.incomeTrend;
    
    this.trendChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: data.map(item => item.date),
        datasets: [{
          label: 'Thu nhập tích lũy ($)',
          data: data.map(item => item.income),
          borderColor: '#2196F3',
          backgroundColor: 'rgba(33, 150, 243, 0.1)',
          borderWidth: 3,
          fill: true,
          tension: 0.4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: function(value) {
                return '$' + value;
              }
            }
          }
        }
      }
    });
  }

  getIncomeGrowth(): string {
    const currentMonth = this.monthlyIncome[6].income; // T7
    const previousMonth = this.monthlyIncome[5].income; // T6
    
    if (previousMonth === 0) return '100%';
    
    const growth = ((currentMonth - previousMonth) / previousMonth) * 100;
    return growth > 0 ? `+${growth.toFixed(1)}%` : `${growth.toFixed(1)}%`;
  }

  getCompletionRate(): string {
    return ((this.completedJobs / this.totalJobs) * 100).toFixed(1) + '%';
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  }

  ngOnDestroy() {
    // Cleanup charts
    if (this.incomeChart) {
      this.incomeChart.destroy();
    }
    if (this.categoryChart) {
      this.categoryChart.destroy();
    }
    if (this.trendChart) {
      this.trendChart.destroy();
    }
  }
}
