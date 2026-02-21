import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { GrievanceService } from '../../../services/grievance.service';
import { CATEGORIES } from '../../../models/models';

@Component({
  selector: 'app-submit-grievance',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="submit-page">
      <div class="page-header">
        <a routerLink="/student/dashboard" class="back-link">← Dashboard</a>
        <h2>Submit a Grievance</h2>
        <p class="sub">Our AI will analyze urgency and detect duplicates automatically</p>
      </div>

      <div class="form-container" *ngIf="!submitted">
        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label>Title *</label>
            <input formControlName="title" type="text" placeholder="Brief summary of your grievance" />
          </div>

          <div class="form-group">
            <label>Category *</label>
            <div class="category-grid">
              <button type="button" *ngFor="let c of categories"
                      (click)="form.patchValue({category: c})"
                      [class.selected]="form.value.category === c"
                      class="cat-btn">
                {{catIcons[c]}} {{c}}
              </button>
            </div>
          </div>

          <div class="form-group">
            <label>Description *</label>
            <textarea formControlName="description" rows="6"
                      placeholder="Describe your grievance in detail. Be specific about the issue, when it occurred, and how it affects you."></textarea>
            <div class="char-count">{{form.value.description?.length || 0}} characters</div>
          </div>

          <div class="ai-note">
            🤖 <strong>AI Analysis:</strong> Our system will automatically detect urgency level and check for similar
            existing grievances to avoid duplication.
          </div>

          <div class="error-msg" *ngIf="errorMsg">{{errorMsg}}</div>

          <div class="form-actions">
            <a routerLink="/student/dashboard" class="btn-cancel">Cancel</a>
            <button type="submit" class="btn-submit"
                    [disabled]="form.invalid || loading">
              {{loading ? 'Analyzing & Submitting...' : 'Submit Grievance'}}
            </button>
          </div>
        </form>
      </div>

      <!-- AI Result Card -->
      <div class="result-card" *ngIf="submitted && aiResult">
        <div class="result-header">
          <span class="check-icon">✅</span>
          <h3>Grievance Submitted Successfully!</h3>
          <p>Grievance #{{submittedGrievance?.id}}</p>
        </div>

        <div class="ai-analysis">
          <h4>🤖 AI Analysis Results</h4>

          <div class="analysis-grid">
            <div class="analysis-item">
              <span class="label">Priority Assigned</span>
              <span class="priority-badge" [class.high]="aiResult.priority === 'High'">
                {{aiResult.priority === 'High' ? '🔴 HIGH' : '🟢 NORMAL'}}
              </span>
            </div>
            <div class="analysis-item">
              <span class="label">Urgency Score</span>
              <div class="urgency-bar">
                <div class="bar-fill" [style.width.%]="aiResult.urgency_score"></div>
              </div>
              <span class="score-text">{{aiResult.urgency_score}}/100</span>
            </div>
            <div class="analysis-item">
              <span class="label">Duplicate Detection</span>
              <span class="dup-status" [class.is-dup]="aiResult.is_duplicate">
                {{aiResult.is_duplicate ? '⚠️ Similar grievance found (#' + aiResult.duplicate_of + ')' : '✅ No duplicates found'}}
              </span>
            </div>
          </div>

          <div class="ai-reasoning">
            <strong>AI Reasoning:</strong> {{aiResult.reasoning}}
          </div>
        </div>

        <div class="result-actions">
          <a routerLink="/student/track" class="btn-track">Track My Grievances</a>
          <button (click)="reset()" class="btn-new">Submit Another</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .submit-page { max-width: 700px; margin: 0 auto; }
    .page-header { margin-bottom: 28px; }
    .back-link { color: #3498db; text-decoration: none; font-size: 14px; font-weight: 600; }
    h2 { font-size: 26px; font-weight: 700; color: #1a1a2e; margin-top: 8px; }
    .sub { color: #666; font-size: 14px; margin-top: 4px; }
    .form-container {
      background: #fff; border-radius: 20px; padding: 36px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.08);
    }
    .form-group { margin-bottom: 24px; }
    label { display: block; font-size: 13px; font-weight: 600; color: #333; margin-bottom: 8px; }
    input, textarea {
      width: 100%; padding: 12px 14px; border: 2px solid #e0e0e0;
      border-radius: 10px; font-size: 14px; outline: none; transition: border 0.2s;
      font-family: inherit; resize: vertical;
    }
    input:focus, textarea:focus { border-color: #3498db; }
    .char-count { font-size: 11px; color: #999; text-align: right; margin-top: 4px; }
    .category-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
    .cat-btn {
      padding: 10px 8px; border: 2px solid #e0e0e0; border-radius: 10px;
      background: #fff; cursor: pointer; font-size: 12px; font-weight: 600;
      color: #555; transition: all 0.2s; text-align: center;
    }
    .cat-btn:hover { border-color: #3498db; color: #3498db; }
    .cat-btn.selected { border-color: #3498db; background: #eef6ff; color: #3498db; }
    .ai-note {
      background: #f0f7ff; border: 1px solid #bbd6f5; border-radius: 10px;
      padding: 14px 16px; font-size: 13px; color: #2563eb; margin-bottom: 24px;
    }
    .error-msg { color: #e74c3c; font-size: 13px; margin-bottom: 16px; }
    .form-actions { display: flex; gap: 12px; justify-content: flex-end; }
    .btn-cancel {
      padding: 12px 24px; border: 2px solid #e0e0e0; border-radius: 10px;
      text-decoration: none; color: #666; font-weight: 600; font-size: 14px;
    }
    .btn-submit {
      padding: 12px 28px; background: linear-gradient(135deg, #3498db, #2980b9);
      color: #fff; border: none; border-radius: 10px; font-weight: 600;
      font-size: 14px; cursor: pointer; transition: all 0.2s;
    }
    .btn-submit:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 4px 16px rgba(52,152,219,0.4); }
    .btn-submit:disabled { opacity: 0.6; }

    /* Result Card */
    .result-card { background: #fff; border-radius: 20px; padding: 36px; box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
    .result-header { text-align: center; margin-bottom: 28px; }
    .check-icon { font-size: 52px; display: block; margin-bottom: 12px; }
    .result-header h3 { font-size: 22px; font-weight: 700; color: #1a1a2e; }
    .result-header p { color: #666; margin-top: 4px; }
    .ai-analysis { background: #f8f9fa; border-radius: 14px; padding: 24px; margin-bottom: 24px; }
    .ai-analysis h4 { font-size: 16px; font-weight: 700; margin-bottom: 20px; color: #1a1a2e; }
    .analysis-grid { display: flex; flex-direction: column; gap: 16px; }
    .analysis-item { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
    .label { font-size: 13px; font-weight: 600; color: #555; min-width: 150px; }
    .priority-badge { font-size: 14px; font-weight: 700; padding: 4px 12px; border-radius: 8px; background: #dcfce7; color: #16a34a; }
    .priority-badge.high { background: #fee2e2; color: #dc2626; }
    .urgency-bar { flex: 1; height: 8px; background: #e0e0e0; border-radius: 4px; overflow: hidden; }
    .bar-fill { height: 100%; background: linear-gradient(90deg, #27ae60, #f39c12, #e74c3c); border-radius: 4px; transition: width 0.8s; }
    .score-text { font-weight: 700; font-size: 14px; color: #1a1a2e; }
    .dup-status { font-size: 13px; font-weight: 600; color: #27ae60; }
    .dup-status.is-dup { color: #f39c12; }
    .ai-reasoning { font-size: 13px; color: #555; margin-top: 16px; padding-top: 16px; border-top: 1px solid #e0e0e0; line-height: 1.6; }
    .result-actions { display: flex; gap: 12px; justify-content: center; }
    .btn-track {
      padding: 12px 24px; background: linear-gradient(135deg, #3498db, #2980b9);
      color: #fff; border-radius: 10px; text-decoration: none; font-weight: 600; font-size: 14px;
    }
    .btn-new {
      padding: 12px 24px; border: 2px solid #3498db; color: #3498db; background: none;
      border-radius: 10px; font-weight: 600; font-size: 14px; cursor: pointer;
    }
    @media(max-width: 600px) { .category-grid { grid-template-columns: repeat(2, 1fr); } }
  `]
})
export class SubmitGrievanceComponent {
  categories = CATEGORIES;
  catIcons: Record<string, string> = {
    'Academic': '📚', 'Infrastructure': '🏗️', 'Faculty': '👨‍🏫',
    'Hostel': '🏠', 'Library': '📖', 'Transport': '🚌',
    'Administration': '🏢', 'Others': '📌'
  };
  loading = false;
  submitted = false;
  errorMsg = '';
  aiResult: any = null;
  submittedGrievance: any = null;
  form: any;

  constructor(private fb: FormBuilder, private grievanceService: GrievanceService) {
    this.form = this.fb.group({
      title: ['', Validators.required],
      description: ['', [Validators.required, Validators.minLength(20)]],
      category: ['Others']
    });
  }

  onSubmit() {
    if (this.form.invalid) return;
    this.loading = true;
    this.errorMsg = '';
    this.grievanceService.submitGrievance(this.form.value).subscribe({
      next: (res) => {
        this.loading = false;
        this.submitted = true;
        this.submittedGrievance = res.grievance;
        this.aiResult = {
          priority: res.ai_analysis.priority,
          urgency_score: res.ai_analysis.urgency_score,
          reasoning: res.ai_analysis.reasoning,
          is_duplicate: res.ai_analysis.is_duplicate,
          duplicate_of: res.ai_analysis.duplicate_of,
        };
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = err.error?.error || 'Submission failed.';
      }
    });
  }

  reset() {
    this.submitted = false;
    this.form.reset({ category: 'Others' });
    this.aiResult = null;
  }
}
