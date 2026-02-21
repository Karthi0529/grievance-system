import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { DEPARTMENTS, YEARS, SECTIONS } from '../../../models/models';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <div class="auth-header">
          <div class="logo">📝</div>
          <h1>Register</h1>
          <p>Create your GrievanceMS account</p>
        </div>

        <div class="role-tabs">
          <button *ngFor="let r of roles" (click)="setRole(r.value)"
                  [class.active]="selectedRole === r.value" class="role-tab">
            {{r.label}}
          </button>
        </div>

        <form [formGroup]="form" (ngSubmit)="onRegister()">
          <!-- Common Fields -->
          <div class="form-row" *ngIf="selectedRole !== 'coordinator' && selectedRole !== 'principal'">
            <div class="form-group">
              <label>Full Name *</label>
              <input formControlName="name" type="text" placeholder="Your full name" />
            </div>
          </div>

          <div class="form-group" *ngIf="selectedRole !== 'coordinator' && selectedRole !== 'principal'">
            <label>Username *</label>
            <input formControlName="username" type="text" placeholder="Choose username" />
          </div>

          <div class="form-group">
            <label>Email *</label>
            <input formControlName="email" type="email" placeholder="Email address" />
          </div>

          <!-- Student Fields -->
          <ng-container *ngIf="selectedRole === 'student'">
            <div class="form-group">
              <label>Register Number *</label>
              <input formControlName="register_number" type="text" placeholder="e.g. 2021ECE001" />
            </div>
            <div class="form-row-3">
              <div class="form-group">
                <label>Department *</label>
                <select formControlName="department">
                  <option value="">Select</option>
                  <option *ngFor="let d of departments" [value]="d">{{d}}</option>
                </select>
              </div>
              <div class="form-group">
                <label>Year *</label>
                <select formControlName="year">
                  <option value="">Year</option>
                  <option *ngFor="let y of years" [value]="y">{{y}}</option>
                </select>
              </div>
              <div class="form-group">
                <label>Section</label>
                <select formControlName="section">
                  <option value="">Sec</option>
                  <option *ngFor="let s of sections" [value]="s">{{s}}</option>
                </select>
              </div>
            </div>
          </ng-container>

          <!-- Faculty / HOD Fields -->
          <ng-container *ngIf="selectedRole === 'faculty' || selectedRole === 'hod'">
            <div class="form-group">
              <label>Department *</label>
              <select formControlName="department">
                <option value="">Select Department</option>
                <option *ngFor="let d of departments" [value]="d">{{d}}</option>
              </select>
            </div>
          </ng-container>

          <!-- Coordinator / Principal Fields -->
          <ng-container *ngIf="selectedRole === 'coordinator' || selectedRole === 'principal'">
            <div class="form-group">
              <label>Name *</label>
              <input formControlName="name" type="text" placeholder="Your full name" />
            </div>
          </ng-container>

          <div class="form-group">
            <label>Password *</label>
            <input formControlName="password" type="password" placeholder="Create password" />
          </div>

          <div class="success-msg" *ngIf="successMsg">{{ successMsg }}</div>
          <div class="error-msg" *ngIf="errorMsg">{{ errorMsg }}</div>

          <button type="submit" class="submit-btn" [disabled]="loading">
            {{ loading ? 'Registering...' : 'Create Account' }}
          </button>
        </form>

        <div class="auth-footer">
          <p>Already have an account? <a routerLink="/login">Login</a></p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-container {
      min-height: 100vh;
      background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
      display: flex; align-items: center; justify-content: center; padding: 20px;
    }
    .auth-card {
      background: #fff; border-radius: 20px; padding: 40px;
      width: 100%; max-width: 500px; box-shadow: 0 24px 80px rgba(0,0,0,0.4);
    }
    .auth-header { text-align: center; margin-bottom: 24px; }
    .logo { font-size: 40px; margin-bottom: 8px; }
    h1 { font-size: 26px; font-weight: 800; color: #1a1a2e; }
    p { color: #666; font-size: 13px; margin-top: 4px; }

    .role-tabs {
  display: flex; flex-wrap: nowrap; gap: 6px;
  margin-bottom: 24px; background: #f8f9fa; padding: 6px; border-radius: 12px;
}
.role-tab {
  flex: 1; padding: 8px 4px; border: none;
  background: transparent; border-radius: 8px; font-size: 11px;
  font-weight: 600; cursor: pointer; transition: all 0.2s; color: #666;
  white-space: nowrap;
}
    .role-tab.active { background: #3498db; color: #fff; }

    .form-group { margin-bottom: 16px; }
    .form-row { display: grid; grid-template-columns: 1fr; }
    .form-row-3 { display: grid; grid-template-columns: 2fr 1fr 1fr; gap: 10px; }
    label { display: block; font-size: 12px; font-weight: 600; color: #555; margin-bottom: 5px; }
    input, select {
      width: 100%; padding: 10px 12px; border: 2px solid #e0e0e0;
      border-radius: 8px; font-size: 14px; outline: none; transition: border 0.2s;
    }
    input:focus, select:focus { border-color: #3498db; }
    .error-msg { color: #e74c3c; font-size: 13px; margin-bottom: 12px; }
    .success-msg { color: #27ae60; font-size: 13px; margin-bottom: 12px; }
    .submit-btn {
      width: 100%; padding: 13px; background: linear-gradient(135deg, #27ae60, #219a52);
      color: #fff; border: none; border-radius: 10px; font-size: 15px; font-weight: 600;
      cursor: pointer; transition: all 0.2s; margin-top: 8px;
    }
    .submit-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 4px 16px rgba(39,174,96,0.4); }
    .submit-btn:disabled { opacity: 0.7; }
    .auth-footer { text-align: center; margin-top: 20px; font-size: 14px; color: #666; }
    .auth-footer a { color: #3498db; text-decoration: none; font-weight: 600; }
  `]
})
export class RegisterComponent {
  departments = DEPARTMENTS;
  years = YEARS;
  sections = SECTIONS;
  selectedRole = 'student';
  loading = false;
  errorMsg = '';
  successMsg = '';

  roles = [
    { value: 'student', label: 'Student' },
    { value: 'faculty', label: 'Faculty' },
    { value: 'hod', label: 'HOD' },
    { value: 'coordinator', label: 'Coordinator' },
    { value: 'principal', label: 'Principal' }
  ];

  form: any;

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {
    this.form = this.fb.group({
      name: [''],
      username: [''],
      email: ['', [Validators.email]],
      password: ['', Validators.required],
      register_number: [''],
      department: [''],
      year: [''],
      section: [''],
    });
  }

  setRole(role: string) {
    this.selectedRole = role;
    this.form.reset();
    this.errorMsg = '';
    this.successMsg = '';
  }

  onRegister() {
    this.loading = true;
    this.errorMsg = '';
    const data = { ...this.form.value, role: this.selectedRole };
    if (!data.username) data.username = data.email;

    this.auth.register(data).subscribe({
      next: () => {
        this.loading = false;
        this.successMsg = 'Registration successful! Redirecting to login...';
        setTimeout(() => this.router.navigate(['/login']), 1500);
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = err.error?.error || 'Registration failed.';
      }
    });
  }
}
