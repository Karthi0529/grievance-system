import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './services/auth.service';
import { GrievanceService } from './services/grievance.service';

@Component({
  selector: 'app-root',
  template: `
    <div class="app-wrapper">
      <nav class="navbar" *ngIf="isLoggedIn">
        <div class="nav-brand">
          <span class="brand-icon">⚖️</span>
          <span class="brand-text">GrievanceMS</span>
        </div>
        <div class="nav-links">
          <ng-container [ngSwitch]="userRole">
            <ng-container *ngSwitchCase="'student'">
              <a routerLink="/student/dashboard" routerLinkActive="active">Dashboard</a>
              <a routerLink="/student/submit" routerLinkActive="active">Submit</a>
              <a routerLink="/student/track" routerLinkActive="active">Track</a>
            </ng-container>
            <ng-container *ngSwitchCase="'faculty'">
              <a routerLink="/faculty/dashboard" routerLinkActive="active">My Tasks</a>
            </ng-container>
            <ng-container *ngSwitchCase="'hod'">
              <a routerLink="/hod/dashboard" routerLinkActive="active">Department</a>
            </ng-container>
            <ng-container *ngSwitchCase="'coordinator'">
              <a routerLink="/coordinator/dashboard" routerLinkActive="active">Monitor</a>
            </ng-container>
            <ng-container *ngSwitchCase="'principal'">
              <a routerLink="/principal/dashboard" routerLinkActive="active">Overview</a>
            </ng-container>
          </ng-container>
        </div>
        <div class="nav-right">
          <div class="notif-bell" (click)="toggleNotifs()">
            🔔 <span class="badge" *ngIf="unreadCount > 0">{{unreadCount}}</span>
          </div>
          <div class="user-info">
            <span class="role-badge role-{{userRole}}">{{userRole | uppercase}}</span>
            <span class="username">{{userName}}</span>
            <button class="logout-btn" (click)="logout()">Logout</button>
          </div>
        </div>
      </nav>

      <!-- Notifications Panel -->
      <div class="notif-panel" *ngIf="showNotifs && isLoggedIn">
        <div class="notif-header">
          <h4>Notifications</h4>
          <button (click)="markAllRead()">Mark All Read</button>
        </div>
        <div class="notif-list">
          <div *ngFor="let n of notifications"
               class="notif-item" [class.unread]="!n.is_read"
               (click)="readNotif(n)">
            <p>{{n.message}}</p>
            <small>{{n.created_at | date:'short'}}</small>
          </div>
          <div *ngIf="notifications.length === 0" class="no-notifs">
            No notifications
          </div>
        </div>
      </div>

      <main class="main-content">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [`
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', sans-serif; }
    .app-wrapper { min-height: 100vh; background: #f0f2f5; }

    .navbar {
      display: flex; align-items: center; justify-content: space-between;
      background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
      padding: 0 24px; height: 60px; position: sticky; top: 0; z-index: 100;
      box-shadow: 0 2px 20px rgba(0,0,0,0.3);
    }
    .nav-brand { display: flex; align-items: center; gap: 10px; }
    .brand-icon { font-size: 24px; }
    .brand-text { color: #fff; font-size: 18px; font-weight: 700; letter-spacing: 1px; }
    .nav-links { display: flex; gap: 8px; }
    .nav-links a {
      color: #adb5bd; text-decoration: none; padding: 6px 14px;
      border-radius: 6px; font-size: 14px; transition: all 0.2s;
    }
    .nav-links a.active, .nav-links a:hover { background: rgba(255,255,255,0.1); color: #fff; }
    .nav-right { display: flex; align-items: center; gap: 16px; }

    .notif-bell {
      position: relative; cursor: pointer; font-size: 20px;
      padding: 6px; border-radius: 8px; transition: background 0.2s;
    }
    .notif-bell:hover { background: rgba(255,255,255,0.1); }
    .badge {
      position: absolute; top: -2px; right: -2px; background: #e74c3c;
      color: #fff; font-size: 10px; font-weight: 700; border-radius: 50%;
      width: 16px; height: 16px; display: flex; align-items: center; justify-content: center;
    }

    .user-info { display: flex; align-items: center; gap: 10px; }
    .role-badge {
      font-size: 10px; font-weight: 700; padding: 3px 8px;
      border-radius: 12px; letter-spacing: 1px;
    }
    .role-student { background: #3498db; color: #fff; }
    .role-faculty { background: #27ae60; color: #fff; }
    .role-hod { background: #e67e22; color: #fff; }
    .role-coordinator { background: #9b59b6; color: #fff; }
    .role-principal { background: #e74c3c; color: #fff; }

    .username { color: #e0e0e0; font-size: 14px; }
    .logout-btn {
      background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2);
      color: #fff; padding: 5px 12px; border-radius: 6px; cursor: pointer;
      font-size: 13px; transition: all 0.2s;
    }
    .logout-btn:hover { background: #e74c3c; border-color: #e74c3c; }

    .notif-panel {
      position: fixed; top: 60px; right: 16px; width: 360px;
      background: #fff; border-radius: 12px; box-shadow: 0 8px 32px rgba(0,0,0,0.15);
      z-index: 200; max-height: 480px; overflow-y: auto;
    }
    .notif-header {
      display: flex; justify-content: space-between; align-items: center;
      padding: 14px 16px; border-bottom: 1px solid #f0f0f0; background: #fff;
    }
    .notif-header h4 { font-size: 15px; font-weight: 600; }
    .notif-header button {
      font-size: 12px; color: #3498db; background: none; border: none; cursor: pointer;
    }
    .notif-item {
      padding: 12px 16px; border-bottom: 1px solid #f8f8f8;
      cursor: pointer; transition: background 0.15s;
    }
    .notif-item:hover { background: #f8f9fa; }
    .notif-item.unread { background: #eef6ff; border-left: 3px solid #3498db; }
    .notif-item p { font-size: 13px; color: #333; line-height: 1.4; }
    .notif-item small { color: #999; font-size: 11px; }
    .no-notifs { padding: 24px; text-align: center; color: #999; }

    .main-content { padding: 24px; max-width: 1400px; margin: 0 auto; }

    @media(max-width: 768px) {
      .navbar { flex-wrap: wrap; height: auto; padding: 10px; }
      .notif-panel { width: calc(100vw - 32px); right: 16px; }
    }
  `]
})
export class AppComponent implements OnInit {
  notifications: any[] = [];
  unreadCount = 0;
  showNotifs = false;

  constructor(public auth: AuthService, private grievanceService: GrievanceService) {}

  get isLoggedIn() { return this.auth.isLoggedIn; }
  get userRole() { return this.auth.currentUser?.role || ''; }
  get userName() {
    return this.auth.profile?.name || this.auth.currentUser?.username || '';
  }

  ngOnInit() {
    if (this.isLoggedIn) this.loadNotifications();
    this.auth.currentUser$.subscribe(user => {
      if (user) this.loadNotifications();
    });
  }

  loadNotifications() {
    this.grievanceService.getNotifications().subscribe({
      next: (res) => {
        this.notifications = res.notifications;
        this.unreadCount = res.unread_count;
      }
    });
  }

  toggleNotifs() {
    this.showNotifs = !this.showNotifs;
    if (this.showNotifs) this.loadNotifications();
  }

  readNotif(n: any) {
    if (!n.is_read) {
      this.grievanceService.markNotificationRead(n.id).subscribe(() => {
        n.is_read = true;
        this.unreadCount = Math.max(0, this.unreadCount - 1);
      });
    }
  }

  markAllRead() {
    this.grievanceService.markAllNotificationsRead().subscribe(() => {
      this.notifications.forEach(n => n.is_read = true);
      this.unreadCount = 0;
    });
  }

  logout() { this.auth.logout(); }
}
