import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Job, CreateJobRequest, JobResponse } from '../models/job.model';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class JobService {
  private baseUrl = '/api';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  createJob(data: CreateJobRequest): Observable<Job> {
    const headers = this.authService.getAuthHeaders_();
    return this.http.post<Job>(`${this.baseUrl}/jobs`, data, { headers });
  }

  getAvailableJobs(): Observable<Job[]> {
    const headers = this.authService.getAuthHeaders_();
    return this.http.get<Job[]>(`${this.baseUrl}/jobs/available`, { headers }).pipe(
      map(response => {
        console.log('getAvailableJobs response:', response);
        return response || [];
      })
    );
  }

  getMyJobs(): Observable<Job[]> {
    const headers = this.authService.getAuthHeaders_();
    return this.http.get<any>(`${this.baseUrl}/jobs/mine`, { headers }).pipe(
      map(response => {
        console.log('getMyJobs response:', response);
        return response.jobs || [];
      })
    );
  }

  getCreatedJobs(): Observable<Job[]> {
    const headers = this.authService.getAuthHeaders_();
    return this.http.get<Job[]>(`${this.baseUrl}/jobs/created`, { headers });
  }

  getReceivedJobs(): Observable<Job[]> {
    const headers = this.authService.getAuthHeaders_();
    return this.http.get<Job[]>(`${this.baseUrl}/jobs/received`, { headers }).pipe(
      map(response => {
        console.log('getReceivedJobs response:', response);
        return response || [];
      })
    );
  }

  getReceivedJobsOld(): Observable<Job[]> {
    const headers = this.authService.getAuthHeaders_();
    // Tạm thời sử dụng /jobs/all và filter ở frontend
    return this.http.get<any>(`${this.baseUrl}/jobs/all`, { headers }).pipe(
      map(response => {
        console.log('API Response:', response);
        if (!response.jobs) {
          console.log('No jobs in response');
          return [];
        }
        // Lấy user ID từ localStorage
        const userStr = localStorage.getItem('user');
        if (!userStr) {
          console.log('No user in localStorage');
          return [];
        }
        const currentUser = JSON.parse(userStr);
        console.log('Current user:', currentUser);
        // Filter jobs where doer_id matches current user ID
        const filteredJobs = response.jobs.filter((job: Job) => job.doer_id === currentUser.ID);
        console.log('Filtered jobs:', filteredJobs);
        return filteredJobs;
      })
    );
  }

  acceptJob(jobId: number): Observable<JobResponse> {
    const headers = this.authService.getAuthHeaders_();
    return this.http.post<JobResponse>(`${this.baseUrl}/jobs/${jobId}/accept`, {}, { headers });
  }

  completeJobByDoer(jobId: number): Observable<Job> {
    const headers = this.authService.getAuthHeaders_();
    return this.http.post<Job>(`${this.baseUrl}/jobs/${jobId}/complete-by-doer`, {}, { headers });
  }

  confirmJobDone(jobId: number): Observable<JobResponse> {
    const headers = this.authService.getAuthHeaders_();
    return this.http.post<JobResponse>(`${this.baseUrl}/jobs/${jobId}/confirm-done`, {}, { headers });
  }

  confirmPayment(jobId: number): Observable<JobResponse> {
    const headers = this.authService.getAuthHeaders_();
    return this.http.post<JobResponse>(`${this.baseUrl}/jobs/${jobId}/confirm-payment`, {}, { headers });
  }

  getCompletedPaidJobs(): Observable<Job[]> {
    const headers = this.authService.getAuthHeaders_();
    return this.http.get<Job[]>(`${this.baseUrl}/jobs/completed-paid`, { headers }).pipe(
      map(response => {
        console.log('getCompletedPaidJobs response:', response);
        return response || [];
      })
    );
  }

  setJobPendingPayment(jobId: number): Observable<JobResponse> {
    const headers = this.authService.getAuthHeaders_();
    return this.http.patch<JobResponse>(`${this.baseUrl}/jobs/${jobId}/set-pending-payment`, {}, { headers });
  }

  updateJobStatus(jobId: number, status: string): Observable<Job> {
    const headers = this.authService.getAuthHeaders_();
    return this.http.patch<Job>(`${this.baseUrl}/jobs/${jobId}/status`, { status }, { headers });
  }

  // Admin methods
  getAllJobs(): Observable<Job[]> {
    const headers = this.authService.getAuthHeaders_();
    return this.http.get<any>(`${this.baseUrl}/jobs/all`, { headers }).pipe(
      map(response => {
        console.log('getAllJobs response:', response);
        // Backend trả về {jobs: [...], message: "...", count: ...}
        return response.jobs || [];
      })
    );
  }

  getJobById(jobId: number): Observable<Job> {
    const headers = this.authService.getAuthHeaders_();
    return this.http.get<any>(`${this.baseUrl}/jobs/${jobId}`, { headers }).pipe(
      map(response => {
        console.log('getJobById response:', response);
        // Backend trả về {job: {...}, message: "..."}
        return response.job || response;
      })
    );
  }

  updateJob(jobId: number, data: Partial<CreateJobRequest>): Observable<Job> {
    const headers = this.authService.getAuthHeaders_();
    return this.http.put<Job>(`${this.baseUrl}/jobs/${jobId}`, data, { headers });
  }

  deleteJob(jobId: number): Observable<any> {
    const headers = this.authService.getAuthHeaders_();
    return this.http.delete(`${this.baseUrl}/jobs/${jobId}`, { headers });
  }
}
