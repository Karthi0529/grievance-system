import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class GrievanceService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  submitGrievance(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/grievances/`, data);
  }

  getGrievances(filters: any = {}): Observable<any> {
    let params = new HttpParams();
    Object.keys(filters).forEach(k => {
      if (filters[k]) params = params.set(k, filters[k]);
    });
    return this.http.get(`${this.apiUrl}/grievances/`, { params });
  }

  getGrievance(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/grievances/${id}`);
  }

  assignGrievance(id: number, facultyId: number, remarks: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/grievances/${id}/assign`, {
      faculty_id: facultyId, remarks
    });
  }

  updateGrievance(id: number, status: string, remarks: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/grievances/${id}/update`, { status, remarks });
  }

  getDeptStats(): Observable<any> {
    return this.http.get(`${this.apiUrl}/grievances/stats/department`);
  }

  getDeptFaculty(dept: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/grievances/department/${dept}/faculty`);
  }

  getDashboardSummary(): Observable<any> {
    return this.http.get(`${this.apiUrl}/dashboard/summary`);
  }

  getNotifications(): Observable<any> {
    return this.http.get(`${this.apiUrl}/notifications/`);
  }

  markNotificationRead(id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/notifications/${id}/read`, {});
  }

  markAllNotificationsRead(): Observable<any> {
    return this.http.put(`${this.apiUrl}/notifications/mark-read`, {});
  }
}
