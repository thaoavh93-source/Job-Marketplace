import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private apiUrl = '/api';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    console.log('AdminService: Token from AuthService:', token);
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : ''
    });
  }

  // Get admin statistics
  getStats(): Observable<any> {
    console.log('AdminService: Calling getStats API...');
    const url = `${this.apiUrl}/admin/stats`;
    console.log('AdminService: API URL:', url);
    console.log('AdminService: Headers:', this.getHeaders());
    
    return this.http.get(url, {
      headers: this.getHeaders()
    });
  }

  // User management
  getUsers(): Observable<any[]> {
    console.log('AdminService: Calling getUsers API...');
    const url = `${this.apiUrl}/admin/users`;
    console.log('AdminService: API URL:', url);
    console.log('AdminService: Headers:', this.getHeaders());
    
    return this.http.get<any[]>(url, {
      headers: this.getHeaders()
    });
  }

  toggleUserStatus(userId: number): Observable<any> {
    return this.http.patch(`${this.apiUrl}/admin/users/${userId}/toggle-status`, {}, {
      headers: this.getHeaders()
    });
  }

  deleteUser(userId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/admin/users/${userId}`, {
      headers: this.getHeaders()
    });
  }

  // Job management
  getJobs(): Observable<any[]> {
    console.log('AdminService: Calling getJobs API...');
    const url = `${this.apiUrl}/admin/jobs`;
    console.log('AdminService: API URL:', url);
    console.log('AdminService: Headers:', this.getHeaders());
    
    return this.http.get<any[]>(url, {
      headers: this.getHeaders()
    });
  }

  createJob(jobData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/admin/jobs`, jobData, {
      headers: this.getHeaders()
    });
  }

  updateJob(jobId: number, jobData: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/admin/jobs/${jobId}`, jobData, {
      headers: this.getHeaders()
    });
  }

  deleteJob(jobId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/admin/jobs/${jobId}`, {
      headers: this.getHeaders()
    });
  }

  getJobById(jobId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/admin/jobs/${jobId}`, {
      headers: this.getHeaders()
    });
  }
}
