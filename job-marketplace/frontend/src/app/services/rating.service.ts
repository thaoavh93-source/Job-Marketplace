import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

export interface Rating {
  id?: number;
  job_id: number;
  rater_id: number;
  rated_id: number;
  rating: number;
  comment?: string;
  created_at?: string;
  updated_at?: string;
  job?: any;
  rater?: any;
  rated?: any;
}

@Injectable({
  providedIn: 'root'
})
export class RatingService {
  private baseUrl = 'http://localhost:9090/api';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  createRating(rating: Rating): Observable<Rating> {
    const headers = this.authService.getAuthHeaders_();
    return this.http.post<Rating>(`${this.baseUrl}/ratings`, rating, { headers });
  }

  getRatings(): Observable<Rating[]> {
    const headers = this.authService.getAuthHeaders_();
    return this.http.get<Rating[]>(`${this.baseUrl}/ratings`, { headers });
  }

  getUserRatings(userId: number): Observable<any> {
    const headers = this.authService.getAuthHeaders_();
    return this.http.get<any>(`${this.baseUrl}/ratings/user?user_id=${userId}`, { headers });
  }

  getJobRatings(jobId: number): Observable<Rating[]> {
    const headers = this.authService.getAuthHeaders_();
    return this.http.get<Rating[]>(`${this.baseUrl}/ratings/job?job_id=${jobId}`, { headers });
  }
}







