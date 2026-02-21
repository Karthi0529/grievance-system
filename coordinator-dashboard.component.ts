import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GrievanceService } from '../../../services/grievance.service';
import { DEPARTMENTS } from '../../../models/models';

@Component({
  selector: 'app-coordinator-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="coordinator-dashboard">
      <div class="page-header">
        <h2>Coordinator Dashboard</h2>
        <p class="sub">Monitor all department grievances and take direct action when needed</p>
      </div>

      <!-- Global Stats -->
      <div class="stats-grid">
        <div class="stat-card" style="border-color:#3498db">
          <div class="stat-icon">📋</div>
          <div><div class="stat-num">{{stats?.total || 0}}</div><div class="stat-label">Total</div></div>
        </div>
        <div class="stat-card" style="border-color:#f39c12">
          <div class="stat-icon">📬</div>
          <div><div class="stat-num">{{stats?.submitted || 0}}</div><div class="stat-label">Unassigned</div></div>
        </div>
        <div class="stat-card" style="border-color:#9b59b6">
          <div class="stat-icon">👤</div>
          <div><div class="stat-num">{{stats?.assigned || 0}}</div><div class="stat-label">In Progress</div></div>
        </div>
        <div class="stat-card" style="border-color:#27ae60">
          <div class="stat-icon">✅</div>
          <div><div class="stat-num">{{stats?.resolved || 0}}</div><div class="stat-label">Resolved</div></div>
        </div>
        <div class="stat-card" style="border-color:#e74c3c">
          <div class="stat-icon">🔴</div>
          <div><div class="stat-num">{{stats?.high_priority || 0}}</div><div class="stat-label">High Priority</div></div>
        </div>
        <div class="stat-card" style="border-color:#95a5a6">
          <div class="stat-icon">🔁</div>
          <div><div class="stat-num">{{stats?.duplicates || 0}}</div><div class="stat-label">Duplicates</div></div>
        </div>
      </div>

      <!-- Department Overview -->
      <div class="section">
        <h3>Department-wise Overview</h3>
        <div class="dept-grid">
          <div *ngFor="let dept of deptStats" class="dept-card">
            <div class="dept-name">{{dept.department}}</div>
            <div class="dept-nums">
              <div class="dept-stat">
                <span class="num total">{{dept.total}}</span>
                <span class="lbl">Total</span>
              </div>
              <div class="dept-stat">
                <span class="num pending">{{dept.pending}}</span>
                <span class="lbl">Pending</span>
              </div>
              <div class="dept-stat">
                <span class="num resolved">{{dept.resolved}}</span>
                <span class="lbl">Resolved</span>
              </div>
            </div>
            <div class="dept-progress">
              <div class="dept-bar" [style.width.%]="dept.total > 0 ? (dept.resolved / dept.total) * 100 : 0"></div>
            </div>
            <div class="resolution-rate">
              Resolution: {{dept.total > 0 ? ((dept.resolved / dept.total) * 100).toFixed(0) : 0}}%
            </div>
          </div>
        </div>
      </div>

      <!-- All Grievances - Coordinator can take direct action -->
      <div class="section">
        <div class="section-header">
          <h3>All Grievances</h3>
          <div class="filters">
            <select [(ngModel)]="deptFilter" (change)="loadGrievances()">
              <option value="">All Departments</option>
              <option *ngFor="let d of departments" [value]="d">{{d}}</option>
            </select>
            <select [(ngModel)]="statusFilter" (change)="loadGrievances()">
              <option value="">All Status</option>
              <option value="Submitted">Unassigned</option>
              <option value="Assigned">Assigned</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>
        </div>

        <div class="grievances-table-wrap">
          <table class="grievances-table">
            <thead>
              <tr>
                <th>#</th><th>Department</th><th>Student</th><th>Title</th>
                <th>Priority</th><th>Status</th><th>Assigned To</th><th>Date</th><th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let g of grievances">
                <td>{{g.id}}</td>
                <td><span class="dept-badge">{{g.student_dept}}</span></td>
                <td>
                  <div>{{g.student_name}}</div>
                  <div class="reg">{{g.student_register}}</div>
                </td>
                <td class="title-col">{{g.title}}</td>
                <td><span class="priority-badge" [class.high]="g.priority === 'High'">{{g.priority}}</span></td>
                <td><span class="status-badge status-{{g.status.toLowerCase().replace(' ','-')}}">{{g.status}}</span></td>
                <td>{{g.assigned_staff_name || '—'}}</td>
                <td>{{g.created_at | date:'dd MMM'}}</td>
                <td>
                  <button *ngIf="g.status !== 'Resolved'" class="btn-action"
                          (click)="directResolve(g)">
                    Direct Action
                  </button>
                </td>
              </tr>
              <tr *ngIf="grievances.length === 0">
                <td colspan="9" class="empty">No grievances found</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Direct Action Modal -->
    <div class="modal-overlay" *ngIf="actionGrievance" (click)="closeModal($event)">
      <div class="modal">
        <h3>Take Direct Action</h3>
        <p class="modal-sub">Grievance #{{actionGrievance.id}}: {{actionGrievance.title}}</p>
        <p class="warning">⚠️ Use this only when HOD has not assigned for too long.</p>
        <div class="form-group">
          <label>New Status</label>
          <select [(ngModel)]="newStatus">
            <option value="In Progress">Mark In Progress</option>
            <option value="Resolved">Mark Resolved</option>
            <option value="Rejected">Reject</option>
          </select>
        </div>
        <div class="form-group">
          <label>Remarks *</label>
          <textarea [(ngModel)]="actionRemarks" rows="3" placeholder="Explain the action taken..."></textarea>
        </div>
        <div class="modal-actions">
          <button (click)="closeModal(null)" class="btn-cancel">Cancel</button>
          <button (click)="confirmAction()" class="btn-confirm" [disabled]="!actionRemarks || acting">
            {{acting ? 'Processing...' : 'Confirm Action'}}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .coordinator-dashboard { }
    .page-header { margin-bottom: 28px; }
    h2 { font-size: 26px; font-weight: 700; color: #1a1a2e; }
    .sub { color: #666; font-size: 14px; margin-top: 4px; }
    .stats-grid { display: grid; grid-template-columns: repeat(6, 1fr); gap: 14px; margin-bottom: 24px; }
    .stat-card {
      background: #fff; border-radius: 14px; padding: 16px; display: flex;
      align-items: center; gap: 12px; box-shadow: 0 2px 10px rgba(0,0,0,0.06); border-left: 4px solid;
    }
    .stat-icon { font-size: 22px; }
    .stat-num { font-size: 26px; font-weight: 800; color: #1a1a2e; }
    .stat-label { font-size: 11px; color: #666; }
    .section { background: #fff; border-radius: 16px; padding: 24px; box-shadow: 0 2px 12px rgba(0,0,0,0.06); margin-bottom: 20px; }
    .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
    h3 { font-size: 17px; font-weight: 700; color: #1a1a2e; margin-bottom: 16px; }
    .dept-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 12px; }
    .dept-card { background: #f8f9fa; border-radius: 12px; padding: 16px; }
    .dept-name { font-weight: 700; font-size: 14px; color: #1a1a2e; margin-bottom: 12px; }
    .dept-nums { display: flex; gap: 12px; margin-bottom: 10px; }
    .dept-stat { display: flex; flex-direction: column; align-items: center; }
    .num { font-size: 20px; font-weight: 800; }
    .num.total { color: #3498db; }
    .num.pending { color: #f39c12; }
    .num.resolved { color: #27ae60; }
    .lbl { font-size: 10px; color: #999; }
    .dept-progress { height: 5px; background: #e0e0e0; border-radius: 3px; margin-bottom: 6px; overflow: hidden; }
    .dept-bar { height: 100%; background: linear-gradient(90deg, #27ae60, #2ecc71); }
    .resolution-rate { font-size: 11px; color: #666; }
    .filters { display: flex; gap: 10px; }
    .filters select { padding: 7px 10px; border: 2px solid #e0e0e0; border-radius: 8px; font-size: 13px; outline: none; }
    .grievances-table-wrap { overflow-x: auto; }
    .grievances-table { width: 100%; border-collapse: collapse; }
    .grievances-table th {
      background: #f8f9fa; padding: 10px 12px; text-align: left;
      font-size: 11px; font-weight: 700; color: #666; text-transform: uppercase;
    }
    .grievances-table td { padding: 10px 12px; border-bottom: 1px solid #f0f0f0; font-size: 13px; }
    .dept-badge { background: #ede9fe; color: #7c3aed; font-size: 11px; font-weight: 600; padding: 2px 6px; border-radius: 5px; }
    .reg { font-size: 11px; color: #999; }
    .title-col { max-width: 180px; font-weight: 500; }
    .priority-badge { font-size: 11px; font-weight: 700; padding: 3px 7px; border-radius: 5px; background: #f0f0f0; color: #555; }
    .priority-badge.high { background: #fee2e2; color: #dc2626; }
    .status-badge { font-size: 11px; font-weight: 600; padding: 3px 7px; border-radius: 5px; }
    .status-submitted { background: #fef9c3; color: #d97706; }
    .status-assigned { background: #ede9fe; color: #7c3aed; }
    .status-in-progress { background: #dbeafe; color: #2563eb; }
    .status-resolved { background: #dcfce7; color: #16a34a; }
    .btn-action {
      padding: 5px 12px; background: #9b59b6; color: #fff; border: none;
      border-radius: 6px; font-size: 12px; font-weight: 600; cursor: pointer;
    }
    .empty { text-align: center; padding: 30px; color: #999; }
    /* Modal */
    .modal-overlay {
      position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 500;
      display: flex; align-items: center; justify-content: center;
    }
    .modal { background: #fff; border-radius: 20px; padding: 32px; width: 100%; max-width: 460px; }
    .modal h3 { font-size: 18px; font-weight: 700; color: #1a1a2e; margin-bottom: 6px; }
    .modal-sub { color: #666; font-size: 14px; margin-bottom: 8px; }
    .warning { background: #fff3cd; border: 1px solid #f0c040; border-radius: 8px; padding: 10px 12px; font-size: 13px; color: #856404; margin-bottom: 16px; }
    .form-group { margin-bottom: 16px; }
    label { display: block; font-size: 12px; font-weight: 600; color: #555; margin-bottom: 5px; }
    select, textarea { width: 100%; padding: 10px 12px; border: 2px solid #e0e0e0; border-radius: 8px; font-size: 14px; outline: none; font-family: inherit; }
    .modal-actions { display: flex; gap: 12px; justify-content: flex-end; }
    .btn-cancel { padding: 10px 20px; border: 2px solid #e0e0e0; border-radius: 8px; background: none; cursor: pointer; font-weight: 600; color: #666; }
    .btn-confirm { padding: 10px 20px; background: #9b59b6; color: #fff; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; }
    .btn-confirm:disabled { opacity: 0.6; }
    @media(max-width: 1024px) { .stats-grid { grid-template-columns: repeat(3, 1fr); } }
    @media(max-width: 768px) { .stats-grid { grid-template-columns: repeat(2, 1fr); } }
  `]
})
export class CoordinatorDashboardComponent implements OnInit {
  departments = DEPARTMENTS;
  stats: any = {};
  deptStats: any[] = [];
  grievances: any[] = [];
  deptFilter = '';
  statusFilter = '';
  actionGrievance: any = null;
  newStatus = 'Resolved';
  actionRemarks = '';
  acting = false;

  constructor(private grievanceService: GrievanceService) {}

  ngOnInit() {
    this.grievanceService.getDashboardSummary().subscribe(res => {
      this.stats = res;
      this.deptStats = res.dept_stats || [];
    });
    this.loadGrievances();
  }

  loadGrievances() {
    this.grievanceService.getGrievances({
      department: this.deptFilter, status: this.statusFilter
    }).subscribe(res => this.grievances = res.grievances);
  }

  directResolve(g: any) {
    this.actionGrievance = g;
    this.newStatus = 'Resolved';
    this.actionRemarks = '';
  }

  closeModal(e: any) {
    if (!e || e.target.classList.contains('modal-overlay')) {
      this.actionGrievance = null;
    }
  }

  confirmAction() {
    if (!this.actionRemarks) return;
    this.acting = true;
    this.grievanceService.updateGrievance(this.actionGrievance.id, this.newStatus, this.actionRemarks).subscribe({
      next: () => {
        this.acting = false;
        this.actionGrievance = null;
        this.loadGrievances();
        this.grievanceService.getDashboardSummary().subscribe(res => {
          this.stats = res;
          this.deptStats = res.dept_stats || [];
        });
      },
      error: () => { this.acting = false; }
    });
  }
}
