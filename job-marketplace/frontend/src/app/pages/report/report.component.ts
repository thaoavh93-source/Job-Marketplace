import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ReportService, Report } from '../../services/report.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-report',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './report.component.html',
  styleUrls: ['./report.component.scss']
})
export class ReportComponent implements OnInit {
  reports: Report[] = [];
  newReport: Report = {
    ReporterID: 0,
    ReportedUserID: 0,
    JobID: 0,
    Reason: '',
    Description: '',
    Status: 'pending'
  };
  
  showCreateForm = false;
  currentUser: any = null;
  availableJobs: any[] = [];
  availableUsers: any[] = [];
  completedJobsStats: any = null;

  constructor(
    private reportService: ReportService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadCurrentUser();
    // Chỉ load dữ liệu nếu user là admin
    if (this.currentUser && this.currentUser.role === 'admin') {
      this.loadReports();
      this.loadCompletedJobsStats();
    }
  }

  loadCurrentUser() {
    this.authService.getCurrentUser().subscribe({
      next: (user) => {
        this.currentUser = user;
        this.newReport.ReporterID = user.ID;
        
        // Kiểm tra quyền admin
        if (user && user.role === 'admin') {
          this.loadReports();
          this.loadCompletedJobsStats();
        } else {
          // Nếu không phải admin, chuyển về trang chủ
          this.router.navigate(['/dashboard']);
        }
      },
      error: (error) => {
        console.error('Error loading current user:', error);
        this.router.navigate(['/dashboard']);
      }
    });
  }

  loadReports() {
    this.reportService.getReports().subscribe({
      next: (reports: Report[]) => {
        this.reports = reports;
        console.log('Reports loaded:', reports);
      },
      error: (error: any) => {
        console.error('Error loading reports:', error);
      }
    });
  }

  loadAvailableJobs() {
    this.reportService.getAvailableJobs().subscribe({
      next: (jobs: any[]) => {
        this.availableJobs = jobs;
      },
      error: (error: any) => {
        console.error('Error loading jobs:', error);
      }
    });
  }

  loadAvailableUsers() {
    this.reportService.getAvailableUsers().subscribe({
      next: (users: any[]) => {
        this.availableUsers = users;
      },
      error: (error: any) => {
        console.error('Error loading users:', error);
      }
    });
  }

  toggleCreateForm() {
    this.showCreateForm = !this.showCreateForm;
    if (this.showCreateForm) {
      this.loadAvailableJobs();
      this.loadAvailableUsers();
    }
  }

  createReport() {
    if (!this.newReport.Reason || !this.newReport.Description) {
      alert('Vui lòng điền đầy đủ thông tin báo cáo');
      return;
    }

    this.reportService.createReport(this.newReport).subscribe({
      next: (response: any) => {
        console.log('Report created:', response);
        this.showNotification('Báo cáo đã được gửi thành công!', 'success');
        this.resetForm();
        this.loadReports();
      },
      error: (error: any) => {
        console.error('Error creating report:', error);
        this.showNotification('Có lỗi khi gửi báo cáo!', 'error');
      }
    });
  }

  resetForm() {
    this.newReport = {
      ReporterID: this.currentUser?.ID || 0,
      ReportedUserID: 0,
      JobID: 0,
      Reason: '',
      Description: '',
      Status: 'pending'
    };
    this.showCreateForm = false;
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

  getStatusClass(status: string): string {
    switch (status) {
      case 'pending':
        return 'status-pending';
      case 'investigating':
        return 'status-investigating';
      case 'resolved':
        return 'status-resolved';
      case 'dismissed':
        return 'status-dismissed';
      default:
        return 'status-pending';
    }
  }

  getStatusText(status: string): string {
    switch (status) {
      case 'pending':
        return 'Chờ xử lý';
      case 'investigating':
        return 'Đang điều tra';
      case 'resolved':
        return 'Đã giải quyết';
      case 'dismissed':
        return 'Đã bác bỏ';
      default:
        return 'Chờ xử lý';
    }
  }

  getReasonText(reason: string): string {
    switch (reason) {
      case 'inappropriate_behavior':
        return 'Hành vi không phù hợp';
      case 'spam':
        return 'Spam';
      case 'fake_job':
        return 'Công việc giả mạo';
      case 'payment_issue':
        return 'Vấn đề thanh toán';
      case 'other':
        return 'Khác';
      default:
        return reason;
    }
  }

  exportExcel() {
    if (this.reports.length === 0) {
      this.showNotification('Không có dữ liệu để xuất!', 'error');
      return;
    }

    // Tạo dữ liệu Excel từ reports
    const excelData = this.reports.map(report => ({
      'ID': report.ID || '',
      'Người báo cáo': report.Reporter?.Name || 'N/A',
      'Người bị báo cáo': report.ReportedUser?.Name || 'N/A',
      'Công việc': report.Job?.Title || 'N/A',
      'Lý do': this.getReasonText(report.Reason),
      'Mô tả': report.Description,
      'Trạng thái': this.getStatusText(report.Status),
      'Ngày tạo': this.formatDate(report.CreatedAt),
      'Cập nhật cuối': this.formatDate(report.UpdatedAt)
    }));

    // Tạo file Excel
    this.downloadExcel(excelData, 'bao-cao-' + new Date().toISOString().split('T')[0] + '.csv');
  }

  downloadExcel(data: any[], filename: string) {
    try {
      // Tạo CSV content với BOM để hỗ trợ tiếng Việt
      const headers = Object.keys(data[0] || {});
      const csvContent = [
        headers.join(','),
        ...data.map(row => headers.map(header => {
          const value = (row[header] || '').toString();
          // Escape quotes and wrap in quotes
          return `"${value.replace(/"/g, '""')}"`;
        }).join(','))
      ].join('\n');

      // Tạo và download file với BOM UTF-8
      const BOM = '\uFEFF';
      const blob = new Blob([BOM + csvContent], { 
        type: 'text/csv;charset=utf-8;' 
      });
      
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      this.showNotification('✅ Xuất file Excel thành công!', 'success');
    } catch (error) {
      console.error('Error exporting file:', error);
      this.showNotification('❌ Có lỗi khi xuất file!', 'error');
    }
  }

  loadCompletedJobsStats() {
    this.reportService.getCompletedJobsStats().subscribe({
      next: (stats: any) => {
        this.completedJobsStats = stats;
      },
      error: (error: any) => {
        console.error('Error loading completed jobs stats:', error);
      }
    });
  }

  exportCompletedJobs() {
    if (!this.completedJobsStats || !this.completedJobsStats.completed_jobs || this.completedJobsStats.completed_jobs.length === 0) {
      this.showNotification('Không có dữ liệu công việc đã hoàn thành để xuất!', 'error');
      return;
    }

    // Tạo dữ liệu Excel từ công việc đã hoàn thành với nhiều thông tin hơn
    const excelData = this.completedJobsStats.completed_jobs.map((job: any) => ({
      'ID': job.ID || '',
      'Tiêu đề': job.Title || 'N/A',
      'Mô tả': job.Description || 'N/A',
      'Danh mục': job.Category || 'N/A',
      'Địa điểm': job.Location || 'N/A',
      'Số tiền': job.Amount || 0,
      'Giá': job.Price || 0,
      'Hạn chót': job.Deadline || 'N/A',
      'Ưu tiên': job.Priority || 'N/A',
      'Trạng thái': job.Status || 'N/A',
      'Người tạo': job.Creator?.Name || 'N/A',
      'Email người tạo': job.Creator?.Email || 'N/A',
      'SĐT người tạo': job.Creator?.Phone || 'N/A',
      'Người thực hiện': job.Doer?.Name || 'N/A',
      'Email người thực hiện': job.Doer?.Email || 'N/A',
      'SĐT người thực hiện': job.Doer?.Phone || 'N/A',
      'Yêu cầu': job.Requirements || 'N/A',
      'Ngày tạo': this.formatDate(job.CreatedAt),
      'Ngày cập nhật': this.formatDate(job.UpdatedAt)
    }));

    // Thêm dòng tổng kết
    const summaryRow = {
      'ID': '',
      'Tiêu đề': 'TỔNG KẾT',
      'Mô tả': `Tổng số công việc: ${this.completedJobsStats.jobs_count}`,
      'Danh mục': '',
      'Địa điểm': '',
      'Số tiền': this.completedJobsStats.total_revenue,
      'Giá': '',
      'Hạn chót': '',
      'Ưu tiên': '',
      'Trạng thái': '',
      'Người tạo': '',
      'Email người tạo': '',
      'SĐT người tạo': '',
      'Người thực hiện': '',
      'Email người thực hiện': '',
      'SĐT người thực hiện': '',
      'Yêu cầu': '',
      'Ngày tạo': '',
      'Ngày cập nhật': ''
    };

    excelData.push(summaryRow);

    this.downloadExcel(excelData, `cong-viec-da-hoan-thanh-${new Date().toISOString().split('T')[0]}.csv`);
  }

  showNotification(message: string, type: 'success' | 'error') {
    if (type === 'success') {
      alert('✅ ' + message);
    } else {
      alert('❌ ' + message);
    }
  }

  getObjectKeys(obj: any): string[] {
    return obj ? Object.keys(obj) : [];
  }

  goBack() {
    this.router.navigate(['/dashboard']);
  }
}
