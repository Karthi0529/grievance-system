import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';

const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () => import('./pages/auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./pages/auth/register/register.component').then(m => m.RegisterComponent)
  },
  {
    path: 'student',
    canActivate: [AuthGuard],
    data: { roles: ['student'] },
    children: [
      { path: 'dashboard', loadComponent: () => import('./pages/student/dashboard/student-dashboard.component').then(m => m.StudentDashboardComponent) },
      { path: 'submit', loadComponent: () => import('./pages/student/submit/submit-grievance.component').then(m => m.SubmitGrievanceComponent) },
      { path: 'track', loadComponent: () => import('./pages/student/track/track-grievances.component').then(m => m.TrackGrievancesComponent) },
    ]
  },
  {
    path: 'faculty',
    canActivate: [AuthGuard],
    data: { roles: ['faculty'] },
    children: [
      { path: 'dashboard', loadComponent: () => import('./pages/faculty/dashboard/faculty-dashboard.component').then(m => m.FacultyDashboardComponent) },
    ]
  },
  {
    path: 'hod',
    canActivate: [AuthGuard],
    data: { roles: ['hod'] },
    children: [
      { path: 'dashboard', loadComponent: () => import('./pages/hod/dashboard/hod-dashboard.component').then(m => m.HodDashboardComponent) },
    ]
  },
  {
    path: 'coordinator',
    canActivate: [AuthGuard],
    data: { roles: ['coordinator'] },
    children: [
      { path: 'dashboard', loadComponent: () => import('./pages/coordinator/dashboard/coordinator-dashboard.component').then(m => m.CoordinatorDashboardComponent) },
    ]
  },
  {
    path: 'principal',
    canActivate: [AuthGuard],
    data: { roles: ['principal'] },
    children: [
      { path: 'dashboard', loadComponent: () => import('./pages/principal/dashboard/principal-dashboard.component').then(m => m.PrincipalDashboardComponent) },
    ]
  },
  { path: '**', redirectTo: '/login' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
