import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <div class="auth-header">
          <div class="logo">⚖️</div>
          <h1>Grievance Portal</h1>
          <p>AI-Powered Petition Analysis & Grievance Management</p>
          <p class="college-name">Stella Mary's College of Engineering</p>
        </div>

        <form [formGroup]="loginForm" (ngSubmit)="onLogin()">
          <div class="form-group">
            <label>Username or Email</label>
            <input formControlName="identifier" type="text" placeholder="Enter username or email" />
          </div>
          <div class="form-group">
            <label>Password</label>
            <input formControlName="password" type="password" placeholder="Enter password" />
          </div>
          <div class="error-msg" *ngIf="errorMsg">{{ errorMsg }}</div>
          <button type="submit" class="submit-btn" [disabled]="loading">
            {{ loading ? 'Logging in...' : 'Login' }}
          </button>
        </form>

        <div class="auth-footer">
          <p>New user? <a routerLink="/register">Register here</a></p>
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
      background: #fff; border-radius: 20px; padding: 48px 40px;
      width: 100%; max-width: 420px; box-shadow: 0 24px 80px rgba(0,0,0,0.4);
    }
    .auth-header { text-align: center; margin-bottom: 36px; }
    .logo { font-size: 48px; margin-bottom: 12px; }
    h1 { font-size: 28px; font-weight: 800; color: #1a1a2e; margin-bottom: 8px; }
    p { color: #666; font-size: 13px; }
    .college-name { color: #3498db; font-weight: 600; margin-top: 4px; }
    .form-group { margin-bottom: 20px; }
    label { display: block; font-size: 13px; font-weight: 600; color: #333; margin-bottom: 6px; }
    input {
      width: 100%; padding: 12px 14px; border: 2px solid #e0e0e0;
      border-radius: 10px; font-size: 14px; transition: border-color 0.2s; outline: none;
    }
    input:focus { border-color: #3498db; }
    .error-msg { color: #e74c3c; font-size: 13px; margin-bottom: 16px; }
    .submit-btn {
      width: 100%; padding: 14px; background: linear-gradient(135deg, #3498db, #2980b9);
      color: #fff; border: none; border-radius: 10px; font-size: 16px; font-weight: 600;
      cursor: pointer; transition: all 0.2s;
    }
    .submit-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 4px 16px rgba(52,152,219,0.4); }
    .submit-btn:disabled { opacity: 0.7; cursor: not-allowed; }
    .auth-footer { text-align: center; margin-top: 24px; }
    .auth-footer p { color: #666; font-size: 14px; }
    .auth-footer a { color: #3498db; text-decoration: none; font-weight: 600; }
  `]
})
export class LoginComponent {
  loginForm: any;
  loading = false;
  errorMsg = '';

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {
    this.loginForm = this.fb.group({
      identifier: ['', Validators.required],
      password: ['', Validators.required]
    });
  }

  onLogin() {
    if (this.loginForm.invalid) return;
    this.loading = true;
    this.errorMsg = '';
    const { identifier, password } = this.loginForm.value;
    this.auth.login(identifier!, password!).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate([this.auth.getDashboardRoute()]);
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = err.error?.error || 'Login failed. Please try again.';
      }
    });
  }
}
