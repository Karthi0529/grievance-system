import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { GrievanceService } from '../../../services/grievance.service';

@Component({
  selector: 'app-track-grievances',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="track-page">
      <div class="page-header">
        <a routerLink="/student/dashboard" class="back-link">← Dashboard</a>
        <h2>Track My Grievances</h2>
      </div>

      <div class="filters">
        <select [(ngModel)]="statusFilter" (change)="loadGrievances()">
          <option value="">All Status</option>
          <option value="Submitted">Submitted</option>
          <option value="Assigned">Assigned</option>
          <option value="In Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
          <option value="Rejected">Rejected</option>
        </select>
        <select [(ngModel)]="priorityFilter" (change)="loadGrievances()">
          <option value="">All Priority</option>
          <option value="High">High</option>
          <option value="Normal">Normal</option>
        </select>
      </div>

      <div class="grievances-list">
        <div *ngFor="let g of grievances" class="grievance-card">
          <div class="card-top">
            <div class="card-header">
              <span class="gid">#{{g.id}}</span>
              <h3>{{g.title}}</h3>
              <span *ngIf="g.is_duplicate" class="dup-tag">Duplicate</span>
            </div>
            <div class="badges">
              <span class="priority-badge" [class.high]="g.priority === 'High'">{{g.priority}}</span>
              <span class="status-badge status-{{g.status.toLowerCase().replace(' ','-')}}">{{g.status}}</span>
            </div>
          </div>

          <div class="card-body">
            <p class="ai-summary" *ngIf="g.ai_summary">
              🤖 <em>{{g.ai_summary}}</em>
            </p>
            <div class="meta">
              <span>📂 {{g.category}}</span>
              <span *ngIf="g.assigned_staff_name">👤 {{g.assigned_staff_name}}</span>
              <span>📅 {{g.created_at | date:'dd MMM yyyy'}}</span>
              <span *ngIf="g.resolved_at">✅ Resolved: {{g.resolved_at | date:'dd MMM yyyy'}}</span>
            </div>
          </div>

          <div class="card-footer" *ngIf="g.faculty_remarks || g.hod_remarks">
            <div *ngIf="g.hod_remarks" class="remark hod">
              <strong>HOD Remarks:</strong> {{g.hod_remarks}}
            </div>
            <div *ngIf="g.faculty_remarks" class="remark faculty">
              <strong>Faculty Remarks:</strong> {{g.faculty_remarks}}
            </div>
          </div>

          <!-- Timeline -->
          <div class="timeline">
            <div class="step" [class.done]="true">
              <span class="dot">1</span><span>Submitted</span>
            </div>
            <div class="line" [class.done]="['Assigned','In Progress','Resolved'].includes(g.status)"></div>
            <div class="step" [class.done]="['Assigned','In Progress','Resolved'].includes(g.status)">
              <span class="dot">2</span><span>Assigned</span>
            </div>
            <div class="line" [class.done]="['In Progress','Resolved'].includes(g.status)"></div>
            <div class="step" [class.done]="['In Progress','Resolved'].includes(g.status)">
              <span class="dot">3</span><span>In Progress</span>
            </div>
            <div class="line" [class.done]="g.status === 'Resolved'"></div>
            <div class="step" [class.done]="g.status === 'Resolved'">
              <span class="dot">4</span><span>Resolved</span>
            </div>
          </div>
        </div>

        <div *ngIf="grievances.length === 0 && !loading" class="empty">
          <p>No grievances found.</p>
          <a routerLink="/student/submit" class="btn-submit-now">Submit a Grievance</a>
        </div>
      </div>

      <div class="pagination" *ngIf="totalPages > 1">
        <button (click)="prevPage()" [disabled]="page === 1">←</button>
        <span>Page {{page}} of {{totalPages}}</span>
        <button (click)="nextPage()" [disabled]="page === totalPages">→</button>
      </div>
    </div>
  `,
  styles: [`
    .track-page { max-width: 800px; margin: 0 auto; }
    .page-header { margin-bottom: 24px; }
    .back-link { color: #3498db; text-decoration: none; font-size: 14px; font-weight: 600; }
    h2 { font-size: 26px; font-weight: 700; color: #1a1a2e; margin-top: 8px; }
    .filters { display: flex; gap: 12px; margin-bottom: 20px; }
    .filters select {
      padding: 8px 12px; border: 2px solid #e0e0e0; border-radius: 8px;
      font-size: 14px; outline: none; background: #fff;
    }
    .grievance-card {
      background: #fff; border-radius: 16px; padding: 24px;
      margin-bottom: 16px; box-shadow: 0 2px 12px rgba(0,0,0,0.06);
    }
    .card-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px; }
    .card-header { display: flex; align-items: center; gap: 10px; flex: 1; }
    .gid { font-size: 12px; color: #999; font-weight: 600; }
    .card-header h3 { font-size: 16px; font-weight: 700; color: #1a1a2e; }
    .dup-tag { font-size: 10px; background: #fee2e2; color: #ef4444; padding: 2px 7px; border-radius: 4px; font-weight: 700; }
    .badges { display: flex; gap: 8px; }
    .priority-badge { font-size: 12px; font-weight: 700; padding: 3px 8px; border-radius: 6px; background: #f0f0f0; color: #555; }
    .priority-badge.high { background: #fee2e2; color: #dc2626; }
    .status-badge { font-size: 12px; font-weight: 600; padding: 3px 8px; border-radius: 6px; }
    .status-submitted { background: #fef9c3; color: #d97706; }
    .status-assigned { background: #ede9fe; color: #7c3aed; }
    .status-in-progress { background: #dbeafe; color: #2563eb; }
    .status-resolved { background: #dcfce7; color: #16a34a; }
    .status-rejected { background: #fee2e2; color: #dc2626; }
    .ai-summary { font-size: 13px; color: #555; margin-bottom: 10px; padding: 8px 12px; background: #f0f7ff; border-radius: 8px; }
    .meta { display: flex; gap: 16px; flex-wrap: wrap; font-size: 13px; color: #666; }
    .card-footer { margin-top: 14px; padding-top: 14px; border-top: 1px solid #f0f0f0; }
    .remark { font-size: 13px; margin-bottom: 6px; }
    .remark.hod { color: #e67e22; }
    .remark.faculty { color: #27ae60; }
    .timeline { display: flex; align-items: center; margin-top: 16px; padding-top: 14px; border-top: 1px solid #f0f0f0; }
    .step { display: flex; flex-direction: column; align-items: center; gap: 4px; }
    .dot {
      width: 24px; height: 24px; border-radius: 50%; background: #e0e0e0;
      display: flex; align-items: center; justify-content: center;
      font-size: 11px; font-weight: 700; color: #999;
    }
    .step.done .dot { background: #27ae60; color: #fff; }
    .step span:last-child { font-size: 10px; color: #999; white-space: nowrap; }
    .step.done span:last-child { color: #27ae60; font-weight: 600; }
    .line { flex: 1; height: 3px; background: #e0e0e0; }
    .line.done { background: #27ae60; }
    .empty { text-align: center; padding: 60px; background: #fff; border-radius: 16px; color: #999; }
    .btn-submit-now {
      display: inline-block; margin-top: 16px; padding: 10px 24px;
      background: #3498db; color: #fff; border-radius: 10px; text-decoration: none; font-weight: 600;
    }
    .pagination { display: flex; align-items: center; gap: 16px; justify-content: center; margin-top: 20px; }
    .pagination button {
      padding: 8px 16px; border: 2px solid #e0e0e0; border-radius: 8px;
      background: #fff; cursor: pointer; font-size: 16px;
    }
    .pagination button:disabled { opacity: 0.5; cursor: not-allowed; }
  `]
})
export class TrackGrievancesComponent implements OnInit {
  grievances: any[] = [];
  loading = false;
  statusFilter = '';
  priorityFilter = '';
  page = 1;
  totalPages = 1;

  constructor(private grievanceService: GrievanceService) {}

  ngOnInit() { this.loadGrievances(); }

  loadGrievances() {
    this.loading = true;
    this.grievanceService.getGrievances({
      status: this.statusFilter, priority: this.priorityFilter, page: this.page
    }).subscribe(res => {
      this.grievances = res.grievances;
      this.totalPages = res.pages;
      this.loading = false;
    });
  }

  prevPage() { if (this.page > 1) { this.page--; this.loadGrievances(); } }
  nextPage() { if (this.page < this.totalPages) { this.page++; this.loadGrievances(); } }
}
