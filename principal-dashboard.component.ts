import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GrievanceService } from '../../../services/grievance.service';

@Component({
  selector: 'app-principal-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="principal-dashboard">
      <div class="page-header">
        <div>
          <h2>Principal's Overview</h2>
          <p class="sub">Complete College Grievance Status</p>
        </div>
        <div class="resolution-rate-big">
          <div class="rate-num">{{resolutionRate}}%</div>
          <div class="rate-label">Overall Resolution Rate</div>
        </div>
      </div>

      <!-- Global Stats -->
      <div class="stats-grid">
        <div class="stat-card" style="border-color:#3498db">
          <div class="stat-icon">📋</div>
          <div><div class="stat-num">{{stats?.total || 0}}</div><div class="stat-label">Total Grievances</div></div>
        </div>
        <div class="stat-card" style="border-color:#f39c12">
          <div class="stat-icon">📬</div>
          <div><div class="stat-num">{{stats?.submitted || 0}}</div><div class="stat-label">Pending Review</div></div>
        </div>
        <div class="stat-card" style="border-color:#9b59b6">
          <div class="stat-icon">🔄</div>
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

      <!-- Department Performance Table -->
      <div class="section">
        <h3>Department Performance</h3>
        <div class="dept-table-wrap">
          <table class="dept-table">
            <thead>
              <tr>
                <th>Department</th>
                <th>Total</th>
                <th>Pending</th>
                <th>Resolved</th>
                <th>Resolution Rate</th>
                <th>Performance</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let d of deptStats">
                <td class="dept-name">{{d.department}}</td>
                <td>{{d.total}}</td>
                <td class="pending-num">{{d.pending}}</td>
                <td class="resolved-num">{{d.resolved}}</td>
                <td>
                  <strong>{{d.total > 0 ? ((d.resolved / d.total) * 100).toFixed(1) : 0}}%</strong>
                </td>
                <td>
                  <div class="perf-bar-wrap">
                    <div class="perf-bar">
                      <div class="perf-fill"
                           [style.width.%]="d.total > 0 ? (d.resolved / d.total) * 100 : 0"
                           [class.good]="(d.resolved / d.total) >= 0.7"
                           [class.mid]="(d.resolved / d.total) >= 0.4 && (d.resolved / d.total) < 0.7"
                           [class.poor]="(d.resolved / d.total) < 0.4">
                      </div>
                    </div>
                  </div>
                </td>
              </tr>
              <tr *ngIf="deptStats.length === 0">
                <td colspan="6" class="empty">No data available</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Summary Insight -->
      <div class="insights-section">
        <h3>📊 AI Insights</h3>
        <div class="insight-cards">
          <div class="insight" *ngIf="stats?.high_priority > 0">
            <div class="insight-icon">🚨</div>
            <div class="insight-text">
              <strong>{{stats.high_priority}} High Priority</strong> grievances need immediate attention.
            </div>
          </div>
          <div class="insight" *ngIf="stats?.submitted > 0">
            <div class="insight-icon">⏰</div>
            <div class="insight-text">
              <strong>{{stats.submitted}} grievances</strong> are still pending assignment by HODs.
            </div>
          </div>
          <div class="insight" *ngIf="stats?.duplicates > 0">
            <div class="insight-icon">🔁</div>
            <div class="insight-text">
              AI detected <strong>{{stats.duplicates}} duplicate</strong> grievances — indicates systemic issues.
            </div>
          </div>
          <div class="insight good" *ngIf="resolutionRate >= 70">
            <div class="insight-icon">🌟</div>
            <div class="insight-text">
              <strong>Excellent!</strong> Overall resolution rate of {{resolutionRate}}% is commendable.
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .principal-dashboard { }
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 28px; }
    h2 { font-size: 26px; font-weight: 700; color: #1a1a2e; }
    .sub { color: #666; font-size: 14px; margin-top: 4px; }
    .resolution-rate-big { text-align: center; background: linear-gradient(135deg, #27ae60, #2ecc71); color: #fff; border-radius: 16px; padding: 16px 28px; }
    .rate-num { font-size: 40px; font-weight: 900; }
    .rate-label { font-size: 12px; opacity: 0.9; }
    .stats-grid { display: grid; grid-template-columns: repeat(6, 1fr); gap: 14px; margin-bottom: 24px; }
    .stat-card { background: #fff; border-radius: 14px; padding: 16px; display: flex; align-items: center; gap: 12px; box-shadow: 0 2px 10px rgba(0,0,0,0.06); border-left: 4px solid; }
    .stat-icon { font-size: 22px; }
    .stat-num { font-size: 26px; font-weight: 800; color: #1a1a2e; }
    .stat-label { font-size: 11px; color: #666; }
    .section { background: #fff; border-radius: 16px; padding: 24px; box-shadow: 0 2px 12px rgba(0,0,0,0.06); margin-bottom: 20px; }
    h3 { font-size: 17px; font-weight: 700; color: #1a1a2e; margin-bottom: 16px; }
    .dept-table-wrap { overflow-x: auto; }
    .dept-table { width: 100%; border-collapse: collapse; }
    .dept-table th { background: #f8f9fa; padding: 12px 16px; text-align: left; font-size: 12px; font-weight: 700; color: #666; text-transform: uppercase; }
    .dept-table td { padding: 14px 16px; border-bottom: 1px solid #f0f0f0; font-size: 14px; }
    .dept-name { font-weight: 700; color: #1a1a2e; }
    .pending-num { color: #f39c12; font-weight: 600; }
    .resolved-num { color: #27ae60; font-weight: 600; }
    .perf-bar-wrap { min-width: 120px; }
    .perf-bar { height: 8px; background: #e0e0e0; border-radius: 4px; overflow: hidden; }
    .perf-fill { height: 100%; border-radius: 4px; transition: width 0.8s; }
    .perf-fill.good { background: linear-gradient(90deg, #27ae60, #2ecc71); }
    .perf-fill.mid { background: linear-gradient(90deg, #f39c12, #f1c40f); }
    .perf-fill.poor { background: linear-gradient(90deg, #e74c3c, #c0392b); }
    .empty { text-align: center; padding: 30px; color: #999; }
    .insights-section { background: #fff; border-radius: 16px; padding: 24px; box-shadow: 0 2px 12px rgba(0,0,0,0.06); }
    .insight-cards { display: flex; flex-direction: column; gap: 12px; }
    .insight { display: flex; align-items: flex-start; gap: 14px; background: #fff8f0; border: 1px solid #fde8cc; border-radius: 10px; padding: 14px 16px; }
    .insight.good { background: #f0fff4; border-color: #b7ebc8; }
    .insight-icon { font-size: 22px; flex-shrink: 0; }
    .insight-text { font-size: 14px; color: #333; line-height: 1.5; }
    @media(max-width: 1024px) { .stats-grid { grid-template-columns: repeat(3, 1fr); } }
    @media(max-width: 768px) { .stats-grid { grid-template-columns: repeat(2, 1fr); } }
  `]
})
export class PrincipalDashboardComponent implements OnInit {
  stats: any = {};
  deptStats: any[] = [];

  constructor(private grievanceService: GrievanceService) {}

  get resolutionRate(): number {
    if (!this.stats?.total) return 0;
    return Math.round((this.stats.resolved / this.stats.total) * 100);
  }

  ngOnInit() {
    this.grievanceService.getDashboardSummary().subscribe(res => {
      this.stats = res;
      this.deptStats = res.dept_stats || [];
    });
  }
}
