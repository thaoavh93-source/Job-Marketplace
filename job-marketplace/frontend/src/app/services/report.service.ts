import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

export interface Report {
  ID?: number;
  ReporterID: number;
  ReportedUserID: number;
  JobID?: number;
  Reason: string;
  Description: string;
  Status: string;
  CreatedAt?: string;
  UpdatedAt?: string;
  Reporter?: any;
  ReportedUser?: any;
  Job?: any;
}

@Injectable({
  providedIn: 'root'
})
export class ReportService {
  private baseUrl = 'http://localhost:9090/api';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  getReports(): Observable<Report[]> {
    const headers = this.authService.getAuthHeaders_();
    return this.http.get<Report[]>(`${this.baseUrl}/reports`, { headers });
  }

  createReport(report: Report): Observable<any> {
    const headers = this.authService.getAuthHeaders_();
    return this.http.post(`${this.baseUrl}/reports`, report, { headers });
  }

  getAvailableJobs(): Observable<any[]> {
    const headers = this.authService.getAuthHeaders_();
    return this.http.get<any[]>(`${this.baseUrl}/jobs/available`, { headers });
  }

  getAvailableUsers(): Observable<any[]> {
    const headers = this.authService.getAuthHeaders_();
    return this.http.get<any[]>(`${this.baseUrl}/admin/users`, { headers });
  }

  getCompletedJobsStats(): Observable<any> {
    const headers = this.authService.getAuthHeaders_();
    return this.http.get<any>(`${this.baseUrl}/reports/completed-jobs-stats`, { headers });
  }
}
