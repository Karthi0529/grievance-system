import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Router } from '@angular/router';
import { User } from '../models/models';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = environment.apiUrl;
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  private profileSubject = new BehaviorSubject<any>(null);
  public profile$ = this.profileSubject.asObservable();

  constructor(private http: HttpClient, private router: Router) {
    this.loadUserFromStorage();
  }

  private loadUserFromStorage() {
    const user = localStorage.getItem('user');
    const profile = localStorage.getItem('profile');
    if (user) this.currentUserSubject.next(JSON.parse(user));
    if (profile) this.profileSubject.next(JSON.parse(profile));
  }

  get currentUser(): User | null { return this.currentUserSubject.value; }
  get profile(): any { return this.profileSubject.value; }
  get token(): string | null { return localStorage.getItem('token'); }
  get isLoggedIn(): boolean { return !!this.token && !!this.currentUser; }

  login(identifier: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/login`, {
      username: identifier, email: identifier, password
    }).pipe(tap((res: any) => {
      localStorage.setItem('token', res.token);
      localStorage.setItem('user', JSON.stringify(res.user));
      localStorage.setItem('profile', JSON.stringify(res.profile));
      this.currentUserSubject.next(res.user);
      this.profileSubject.next(res.profile);
    }));
  }

  register(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/register`, data);
  }

  logout() {
    localStorage.clear();
    this.currentUserSubject.next(null);
    this.profileSubject.next(null);
    this.router.navigate(['/login']);
  }

  getDashboardRoute(): string {
    const role = this.currentUser?.role;
    const routes: Record<string, string> = {
      student: '/student/dashboard',
      faculty: '/faculty/dashboard',
      hod: '/hod/dashboard',
      coordinator: '/coordinator/dashboard',
      principal: '/principal/dashboard',
      admin: '/admin/dashboard'
    };
    return routes[role || ''] || '/login';
  }
}
