import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GrievanceService } from '../../../services/grievance.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-hod-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="hod-dashboard">
      <div class="page-header">
        <div>
          <h2>HOD Dashboard - {{profile?.department}}</h2>
          <p class="sub">Manage and assign department grievances</p>
        </div>
      </div>

      <!-- Stats -->
      <div class="stats-grid">
        <div class="stat-card" style="border-color:#f39c12">
          <div class="stat-icon">📬</div>
          <div><div class="stat-num">{{stats?.unassigned || 0}}</div><div class="stat-label">Unassigned</div></div>
        </div>
        <div class="stat-card" style="border-color:#9b59b6">
          <div class="stat-icon">👤</div>
          <div><div class="stat-num">{{stats?.assigned || 0}}</div><div class="stat-label">Assigned</div></div>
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

      <!-- Faculty Stats -->
      <div class="section" *ngIf="stats?.faculty_stats?.length">
        <h3>Faculty Performance</h3>
        <div class="faculty-grid">
          <div *ngFor="let f of stats.faculty_stats" class="faculty-card">
            <div class="faculty-name">{{f.name}}</div>
            <div class="faculty-stats">
              <span>Total: <strong>{{f.total}}</strong></span>
              <span>Resolved: <strong>{{f.resolved}}</strong></span>
            </div>
            <div class="progress-bar">
              <div class="progress-fill" [style.width.%]="f.total > 0 ? (f.resolved / f.total) * 100 : 0"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Grievances Table -->
      <div class="section">
        <div class="section-header">
          <h3>Department Grievances</h3>
          <div class="filters">
            <select [(ngModel)]="statusFilter" (change)="loadGrievances()">
              <option value="">All Status</option>
              <option value="Submitted">Submitted (Unassigned)</option>
              <option value="Assigned">Assigned</option>
              <option value="Resolved">Resolved</option>
            </select>
            <select [(ngModel)]="priorityFilter" (change)="loadGrievances()">
              <option value="">All Priority</option>
              <option value="High">High</option>
              <option value="Normal">Normal</option>
            </select>
          </div>
        </div>

        <div class="grievances-table-wrap">
          <table class="grievances-table">
            <thead>
              <tr>
                <th>#</th><th>Student</th><th>Title</th><th>Priority</th>
                <th>AI Score</th><th>Status</th><th>Assigned To</th><th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let g of grievances">
                <td>{{g.id}}</td>
                <td>
                  <div>{{g.student_name}}</div>
                  <div class="reg">{{g.student_register}}</div>
                </td>
                <td>
                  <div class="title-text">{{g.title}}</div>
                  <span class="dup-badge" *ngIf="g.is_duplicate">Duplicate</span>
                </td>
                <td><span class="priority-badge" [class.high]="g.priority === 'High'">{{g.priority}}</span></td>
                <td>
                  <div class="score-bar">
                    <div class="score-fill" [style.width.%]="g.ai_urgency_score"></div>
                  </div>
                  <span class="score-num">{{g.ai_urgency_score}}</span>
                </td>
                <td><span class="status-badge status-{{g.status.toLowerCase().replace(' ','-')}}">{{g.status}}</span></td>
                <td>{{g.assigned_staff_name || '—'}}</td>
                <td>
                  <button *ngIf="g.status === 'Submitted'" class="btn-assign" (click)="openAssign(g)">
                    Assign
                  </button>
                  <span *ngIf="g.status !== 'Submitted'" class="assigned-label">—</span>
                </td>
              </tr>
              <tr *ngIf="grievances.length === 0">
                <td colspan="8" class="empty">No grievances found</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Assign Modal -->
    <div class="modal-overlay" *ngIf="assigningGrievance" (click)="closeModal($event)">
      <div class="modal">
        <h3>Assign Grievance #{{assigningGrievance.id}}</h3>
        <p class="modal-title">{{assigningGrievance.title}}</p>
        <div class="form-group">
          <label>Select Faculty</label>
          <select [(ngModel)]="selectedFacultyId">
            <option value="">-- Select Faculty --</option>
            <option *ngFor="let f of facultyList" [value]="f.id">{{f.name}}</option>
          </select>
        </div>
        <div class="form-group">
          <label>Remarks (Optional)</label>
          <textarea [(ngModel)]="hodRemarks" rows="3" placeholder="Add any instructions..."></textarea>
        </div>
        <div class="modal-actions">
          <button (click)="closeModal(null)" class="btn-cancel">Cancel</button>
          <button (click)="assignGrievance()" class="btn-assign-confirm" [disabled]="!selectedFacultyId || assigning">
            {{assigning ? 'Assigning...' : 'Assign'}}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .hod-dashboard { }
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
    .section { background: #fff; border-radius: 16px; padding: 24px; box-shadow: 0 2px 12px rgba(0,0,0,0.06); margin-bottom: 20px; }
    .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
    h3 { font-size: 17px; font-weight: 700; color: #1a1a2e; margin-bottom: 16px; }
    .filters { display: flex; gap: 10px; }
    .filters select { padding: 7px 10px; border: 2px solid #e0e0e0; border-radius: 8px; font-size: 13px; outline: none; }
    .faculty-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 12px; }
    .faculty-card { background: #f8f9fa; border-radius: 12px; padding: 16px; }
    .faculty-name { font-weight: 600; font-size: 14px; color: #1a1a2e; margin-bottom: 8px; }
    .faculty-stats { display: flex; gap: 16px; font-size: 13px; color: #666; margin-bottom: 8px; }
    .progress-bar { height: 6px; background: #e0e0e0; border-radius: 3px; overflow: hidden; }
    .progress-fill { height: 100%; background: linear-gradient(90deg, #27ae60, #2ecc71); border-radius: 3px; }
    .grievances-table-wrap { overflow-x: auto; }
    .grievances-table { width: 100%; border-collapse: collapse; }
    .grievances-table th {
      background: #f8f9fa; padding: 10px 12px; text-align: left;
      font-size: 11px; font-weight: 700; color: #666; text-transform: uppercase;
    }
    .grievances-table td { padding: 12px; border-bottom: 1px solid #f0f0f0; font-size: 13px; vertical-align: middle; }
    .reg { font-size: 11px; color: #999; margin-top: 2px; }
    .title-text { font-weight: 500; color: #1a1a2e; max-width: 200px; }
    .dup-badge { font-size: 10px; background: #fee2e2; color: #ef4444; padding: 2px 5px; border-radius: 4px; font-weight: 600; }
    .priority-badge { font-size: 11px; font-weight: 700; padding: 3px 7px; border-radius: 5px; background: #f0f0f0; color: #555; }
    .priority-badge.high { background: #fee2e2; color: #dc2626; }
    .score-bar { height: 6px; background: #e0e0e0; border-radius: 3px; margin-bottom: 3px; overflow: hidden; }
    .score-fill { height: 100%; background: linear-gradient(90deg, #27ae60, #e74c3c); }
    .score-num { font-size: 11px; color: #666; }
    .status-badge { font-size: 11px; font-weight: 600; padding: 3px 7px; border-radius: 5px; }
    .status-submitted { background: #fef9c3; color: #d97706; }
    .status-assigned { background: #ede9fe; color: #7c3aed; }
    .status-resolved { background: #dcfce7; color: #16a34a; }
    .btn-assign {
      padding: 6px 14px; background: #3498db; color: #fff; border: none;
      border-radius: 7px; font-size: 12px; font-weight: 600; cursor: pointer;
    }
    .assigned-label { color: #ccc; }
    .empty { text-align: center; padding: 30px; color: #999; }

    /* Modal */
    .modal-overlay {
      position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 500;
      display: flex; align-items: center; justify-content: center;
    }
    .modal { background: #fff; border-radius: 20px; padding: 32px; width: 100%; max-width: 460px; }
    .modal h3 { font-size: 18px; font-weight: 700; color: #1a1a2e; margin-bottom: 6px; }
    .modal-title { color: #666; font-size: 14px; margin-bottom: 20px; }
    .form-group { margin-bottom: 16px; }
    label { display: block; font-size: 12px; font-weight: 600; color: #555; margin-bottom: 5px; }
    select, textarea {
      width: 100%; padding: 10px 12px; border: 2px solid #e0e0e0;
      border-radius: 8px; font-size: 14px; outline: none; font-family: inherit;
    }
    select:focus, textarea:focus { border-color: #3498db; }
    .modal-actions { display: flex; gap: 12px; justify-content: flex-end; }
    .btn-cancel {
      padding: 10px 20px; border: 2px solid #e0e0e0; border-radius: 8px;
      background: none; cursor: pointer; font-weight: 600; color: #666;
    }
    .btn-assign-confirm {
      padding: 10px 20px; background: #3498db; color: #fff; border: none;
      border-radius: 8px; cursor: pointer; font-weight: 600;
    }
    .btn-assign-confirm:disabled { opacity: 0.6; }
    @media(max-width: 768px) { .stats-grid { grid-template-columns: repeat(2, 1fr); } }
  `]
})
export class HodDashboardComponent implements OnInit {
  stats: any = {};
  grievances: any[] = [];
  facultyList: any[] = [];
  statusFilter = '';
  priorityFilter = '';
  assigningGrievance: any = null;
  selectedFacultyId: any = '';
  hodRemarks = '';
  assigning = false;

  constructor(private grievanceService: GrievanceService, public auth: AuthService) {}
  get profile() { return this.auth.profile; }

  ngOnInit() {
    this.grievanceService.getDashboardSummary().subscribe(res => this.stats = res);
    this.loadGrievances();
    if (this.profile?.department) {
      this.grievanceService.getDeptFaculty(this.profile.department).subscribe(
        res => this.facultyList = res.faculty
      );
    }
  }

  loadGrievances() {
    this.grievanceService.getGrievances({
      status: this.statusFilter, priority: this.priorityFilter
    }).subscribe(res => this.grievances = res.grievances);
  }

  openAssign(g: any) {
    this.assigningGrievance = g;
    this.selectedFacultyId = '';
    this.hodRemarks = '';
  }

  closeModal(event: any) {
    if (!event || event.target.classList.contains('modal-overlay')) {
      this.assigningGrievance = null;
    }
  }

  assignGrievance() {
    if (!this.selectedFacultyId) return;
    this.assigning = true;
    this.grievanceService.assignGrievance(
      this.assigningGrievance.id, +this.selectedFacultyId, this.hodRemarks
    ).subscribe({
      next: () => {
        this.assigning = false;
        this.assigningGrievance = null;
        this.loadGrievances();
        this.grievanceService.getDashboardSummary().subscribe(res => this.stats = res);
      },
      error: () => { this.assigning = false; }
    });
  }
}
