import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { ReporterDashboardComponent } from './components/reporter-dashboard/reporter-dashboard.component';
import { ReportFormComponent } from './components/report-form/report-form.component';
import { OfficerDashboardComponent } from './components/officer-dashboard/officer-dashboard.component';
import { AdminDashboardComponent } from './components/admin-dashboard/admin-dashboard.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'reporter', component: ReporterDashboardComponent },
  { path: 'report', component: ReportFormComponent },
  { path: 'officer', component: OfficerDashboardComponent },
  { path: 'admin', component: AdminDashboardComponent },
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: '**', redirectTo: 'login' }
];
