import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GrievanceService } from '../../../services/grievance.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-faculty-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="faculty-dashboard">
      <div class="page-header">
        <div>
          <h2>Faculty Dashboard</h2>
          <p class="sub">{{profile?.name}} | {{profile?.department}}</p>
        </div>
      </div>

      <div class="stats-grid">
        <div class="stat-card" style="border-color:#3498db">
          <div class="stat-icon">📋</div>
          <div><div class="stat-num">{{stats?.total || 0}}</div><div class="stat-label">Total Assigned</div></div>
        </div>
        <div class="stat-card" style="border-color:#f39c12">
          <div class="stat-icon">⏳</div>
          <div><div class="stat-num">{{stats?.pending || 0}}</div><div class="stat-label">Pending</div></div>
        </div>
        <div class="stat-card" style="border-color:#27ae60">
          <div class="stat-icon">✅</div>
          <div><div class="stat-num">{{stats?.resolved || 0}}</div><div class="stat-label">Resolved</div></div>
        </div>
        <div class="stat-card" style="border-color:#e74c3c">
          <div class="stat-icon">🔴</div>
          <div><div class="stat-num">{{stats?.high_priority || 0}}</div><div class="stat-label">High Priority</div></div>
        </div>
      </div>

      <div class="section">
        <h3>Assigned Grievances</h3>
        <div class="grievances-list">
          <div *ngFor="let g of grievances" class="grievance-card"
               [class.high-priority]="g.priority === 'High'">
            <div class="card-header">
              <div>
                <span class="gid">#{{g.id}}</span>
                <h4>{{g.title}}</h4>
                <p class="student-info">{{g.student_name}} | {{g.student_register}}</p>
              </div>
              <div class="badges">
                <span class="priority-badge" [class.high]="g.priority === 'High'">{{g.priority}}</span>
                <span class="status-badge status-{{g.status.toLowerCase().replace(' ','-')}}">{{g.status}}</span>
              </div>
            </div>

            <div class="description">{{g.description}}</div>

            <div class="ai-block" *ngIf="g.ai_summary">
              🤖 <em>{{g.ai_summary}}</em>
            </div>

            <div *ngIf="g.hod_remarks" class="hod-remarks">
              📌 <strong>HOD:</strong> {{g.hod_remarks}}
            </div>

            <div class="card-footer" *ngIf="g.status !== 'Resolved' && g.status !== 'Rejected'">
              <textarea [(ngModel)]="remarkMap[g.id]" rows="2"
                        placeholder="Add remarks / update..."></textarea>
              <div class="action-buttons">
                <button (click)="updateStatus(g, 'In Progress')" class="btn-progress">Mark In Progress</button>
                <button (click)="updateStatus(g, 'Resolved')" class="btn-resolve">✅ Mark Resolved</button>
                <button (click)="updateStatus(g, 'Rejected')" class="btn-reject">Reject</button>
              </div>
            </div>

            <div class="resolved-note" *ngIf="g.status === 'Resolved'">
              ✅ Resolved on {{g.resolved_at | date:'dd MMM yyyy'}}
              <div *ngIf="g.faculty_remarks" class="remark-text">Your remarks: {{g.faculty_remarks}}</div>
            </div>
          </div>

          <div *ngIf="grievances.length === 0" class="empty">
            No grievances assigned to you yet.
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .faculty-dashboard { }
    .page-header { margin-bottom: 28px; }
    h2 { font-size: 26px; font-weight: 700; color: #1a1a2e; }
    .sub { color: #666; font-size: 14px; margin-top: 4px; }
    .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 28px; }
    .stat-card {
      background: #fff; border-radius: 16px; padding: 20px; display: flex;
      align-items: center; gap: 14px; box-shadow: 0 2px 12px rgba(0,0,0,0.06); border-left: 4px solid;
    }
    .stat-icon { font-size: 26px; }
    .stat-num { font-size: 30px; font-weight: 800; color: #1a1a2e; }
    .stat-label { font-size: 12px; color: #666; }
    .section { background: #fff; border-radius: 16px; padding: 24px; box-shadow: 0 2px 12px rgba(0,0,0,0.06); }
    h3 { font-size: 17px; font-weight: 700; color: #1a1a2e; margin-bottom: 16px; }
    .grievance-card {
      border: 2px solid #f0f0f0; border-radius: 12px; padding: 20px; margin-bottom: 14px;
      transition: border-color 0.2s;
    }
    .grievance-card.high-priority { border-color: #fee2e2; background: #fffafa; }
    .card-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px; }
    .gid { font-size: 11px; color: #999; }
    h4 { font-size: 15px; font-weight: 700; color: #1a1a2e; margin-top: 2px; }
    .student-info { font-size: 12px; color: #666; margin-top: 2px; }
    .badges { display: flex; gap: 8px; }
    .priority-badge { font-size: 11px; font-weight: 700; padding: 3px 8px; border-radius: 5px; background: #f0f0f0; color: #555; }
    .priority-badge.high { background: #fee2e2; color: #dc2626; }
    .status-badge { font-size: 11px; font-weight: 600; padding: 3px 7px; border-radius: 5px; }
    .status-submitted { background: #fef9c3; color: #d97706; }
    .status-assigned { background: #ede9fe; color: #7c3aed; }
    .status-in-progress { background: #dbeafe; color: #2563eb; }
    .status-resolved { background: #dcfce7; color: #16a34a; }
    .status-rejected { background: #fee2e2; color: #dc2626; }
    .description { font-size: 13px; color: #555; line-height: 1.6; margin-bottom: 12px; }
    .ai-block { background: #f0f7ff; border-radius: 8px; padding: 10px 12px; font-size: 13px; color: #2563eb; margin-bottom: 10px; }
    .hod-remarks { font-size: 13px; color: #e67e22; margin-bottom: 12px; }
    .card-footer { margin-top: 14px; padding-top: 14px; border-top: 1px solid #f0f0f0; }
    textarea {
      width: 100%; padding: 10px 12px; border: 2px solid #e0e0e0; border-radius: 8px;
      font-size: 13px; outline: none; font-family: inherit; margin-bottom: 10px; resize: vertical;
    }
    textarea:focus { border-color: #3498db; }
    .action-buttons { display: flex; gap: 10px; flex-wrap: wrap; }
    .btn-progress {
      padding: 8px 16px; background: #3498db; color: #fff; border: none;
      border-radius: 7px; cursor: pointer; font-size: 13px; font-weight: 600;
    }
    .btn-resolve {
      padding: 8px 16px; background: #27ae60; color: #fff; border: none;
      border-radius: 7px; cursor: pointer; font-size: 13px; font-weight: 600;
    }
    .btn-reject {
      padding: 8px 16px; background: none; border: 2px solid #e74c3c;
      color: #e74c3c; border-radius: 7px; cursor: pointer; font-size: 13px; font-weight: 600;
    }
    .resolved-note { color: #27ae60; font-size: 13px; font-weight: 600; padding-top: 12px; }
    .remark-text { color: #555; font-size: 12px; font-weight: normal; margin-top: 4px; }
    .empty { text-align: center; padding: 40px; color: #999; }
    @media(max-width: 768px) { .stats-grid { grid-template-columns: repeat(2, 1fr); } }
  `]
})
export class FacultyDashboardComponent implements OnInit {
  stats: any = {};
  grievances: any[] = [];
  remarkMap: Record<number, string> = {};

  constructor(private grievanceService: GrievanceService, public auth: AuthService) {}
  get profile() { return this.auth.profile; }

  ngOnInit() {
    this.grievanceService.getDashboardSummary().subscribe(res => this.stats = res);
    this.loadGrievances();
  }

  loadGrievances() {
    this.grievanceService.getGrievances({}).subscribe(res => {
      this.grievances = res.grievances;
      this.remarkMap = {};
    });
  }

  updateStatus(g: any, status: string) {
    const remarks = this.remarkMap[g.id] || '';
    this.grievanceService.updateGrievance(g.id, status, remarks).subscribe(() => {
      this.loadGrievances();
      this.grievanceService.getDashboardSummary().subscribe(res => this.stats = res);
    });
  }
}
