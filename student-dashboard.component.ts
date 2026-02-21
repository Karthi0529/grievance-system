import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { GrievanceService } from '../../../services/grievance.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-student-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="dashboard">
      <div class="page-header">
        <div>
          <h2>Welcome, {{profile?.name || 'Student'}} 👋</h2>
          <p class="sub">{{profile?.department}} | Year {{profile?.year}} | {{profile?.register_number}}</p>
        </div>
        <a routerLink="/student/submit" class="btn-primary">+ New Grievance</a>
      </div>

      <div class="stats-grid">
        <div class="stat-card total">
          <div class="stat-icon">📋</div>
          <div class="stat-info">
            <div class="stat-num">{{stats?.total || 0}}</div>
            <div class="stat-label">Total Submitted</div>
          </div>
        </div>
        <div class="stat-card submitted">
          <div class="stat-icon">📬</div>
          <div class="stat-info">
            <div class="stat-num">{{stats?.submitted || 0}}</div>
            <div class="stat-label">Pending Review</div>
          </div>
        </div>
        <div class="stat-card assigned">
          <div class="stat-icon">👤</div>
          <div class="stat-info">
            <div class="stat-num">{{stats?.assigned || 0}}</div>
            <div class="stat-label">In Progress</div>
          </div>
        </div>
        <div class="stat-card resolved">
          <div class="stat-icon">✅</div>
          <div class="stat-info">
            <div class="stat-num">{{stats?.resolved || 0}}</div>
            <div class="stat-label">Resolved</div>
          </div>
        </div>
      </div>

      <div class="section-title">Recent Grievances</div>
      <div class="grievances-table-wrap">
        <table class="grievances-table">
          <thead>
            <tr>
              <th>#</th><th>Title</th><th>Category</th><th>Priority</th><th>Status</th><th>Assigned To</th><th>Date</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let g of grievances">
              <td>{{g.id}}</td>
              <td class="title-cell">
                <span class="title-text">{{g.title}}</span>
                <span *ngIf="g.is_duplicate" class="dup-badge">Duplicate</span>
              </td>
              <td><span class="cat-badge">{{g.category}}</span></td>
              <td><span class="priority-badge" [class.high]="g.priority === 'High'">{{g.priority}}</span></td>
              <td><span class="status-badge status-{{g.status.toLowerCase().replace(' ','-')}}">{{g.status}}</span></td>
              <td>{{g.assigned_staff_name || '—'}}</td>
              <td>{{g.created_at | date:'dd MMM yyyy'}}</td>
            </tr>
            <tr *ngIf="grievances.length === 0">
              <td colspan="7" class="empty">No grievances yet. <a routerLink="/student/submit">Submit one!</a></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .dashboard { }
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 28px; }
    h2 { font-size: 26px; font-weight: 700; color: #1a1a2e; }
    .sub { color: #666; font-size: 14px; margin-top: 4px; }
    .btn-primary {
      background: linear-gradient(135deg, #3498db, #2980b9); color: #fff;
      padding: 10px 20px; border-radius: 10px; text-decoration: none; font-weight: 600; font-size: 14px;
    }
    .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 32px; }
    .stat-card {
      background: #fff; border-radius: 16px; padding: 20px 24px;
      display: flex; align-items: center; gap: 16px;
      box-shadow: 0 2px 12px rgba(0,0,0,0.06); border-left: 4px solid;
    }
    .total { border-color: #3498db; }
    .submitted { border-color: #f39c12; }
    .assigned { border-color: #9b59b6; }
    .resolved { border-color: #27ae60; }
    .stat-icon { font-size: 28px; }
    .stat-num { font-size: 32px; font-weight: 800; color: #1a1a2e; }
    .stat-label { font-size: 13px; color: #666; margin-top: 2px; }
    .section-title { font-size: 18px; font-weight: 700; color: #1a1a2e; margin-bottom: 16px; }
    .grievances-table-wrap { background: #fff; border-radius: 16px; box-shadow: 0 2px 12px rgba(0,0,0,0.06); overflow: hidden; }
    .grievances-table { width: 100%; border-collapse: collapse; }
    .grievances-table th {
      background: #f8f9fa; padding: 12px 16px; text-align: left;
      font-size: 12px; font-weight: 700; color: #666; text-transform: uppercase; letter-spacing: 0.5px;
    }
    .grievances-table td { padding: 14px 16px; border-bottom: 1px solid #f0f0f0; font-size: 14px; }
    .title-cell { display: flex; align-items: center; gap: 8px; }
    .title-text { font-weight: 500; color: #1a1a2e; }
    .dup-badge { font-size: 10px; background: #fee2e2; color: #ef4444; padding: 2px 6px; border-radius: 4px; font-weight: 600; }
    .cat-badge { background: #eef6ff; color: #3498db; padding: 3px 8px; border-radius: 6px; font-size: 12px; font-weight: 600; }
    .priority-badge { padding: 3px 8px; border-radius: 6px; font-size: 12px; font-weight: 600; background: #f0f0f0; color: #555; }
    .priority-badge.high { background: #fee2e2; color: #ef4444; }
    .status-badge { padding: 3px 8px; border-radius: 6px; font-size: 12px; font-weight: 600; }
    .status-submitted { background: #fef9c3; color: #d97706; }
    .status-assigned { background: #ede9fe; color: #7c3aed; }
    .status-in-progress { background: #dbeafe; color: #2563eb; }
    .status-resolved { background: #dcfce7; color: #16a34a; }
    .status-rejected { background: #fee2e2; color: #dc2626; }
    .empty { text-align: center; padding: 40px; color: #999; }
    .empty a { color: #3498db; }
    @media(max-width: 768px) { .stats-grid { grid-template-columns: repeat(2, 1fr); } }
  `]
})
export class StudentDashboardComponent implements OnInit {
  stats: any = {};
  grievances: any[] = [];

  constructor(private grievanceService: GrievanceService, public auth: AuthService) {}

  get profile() { return this.auth.profile; }

  ngOnInit() {
    this.grievanceService.getDashboardSummary().subscribe(res => this.stats = res);
    this.grievanceService.getGrievances({ per_page: 10 }).subscribe(res => this.grievances = res.grievances);
  }
}
