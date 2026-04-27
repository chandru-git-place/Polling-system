import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { adminGuard } from './guards/admin.guard';
import { LoginComponent } from './components/login/login.component';
import { AdminDashboardComponent } from './components/admin-dashboard/admin-dashboard.component';
import { UserDashboardComponent } from './components/user-dashboard/user-dashboard.component';
import { PollCreateComponent } from './components/poll-create/poll-create.component';
import { PollVoteComponent } from './components/poll-vote/poll-vote.component';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  {
    path: 'admin-dashboard',
    component: AdminDashboardComponent,
    canActivate: [authGuard, adminGuard],
  },
  {
    path: 'admin/poll/create',
    component: PollCreateComponent,
    canActivate: [authGuard, adminGuard],
  },
  {
    path: 'admin/poll/edit/:id',
    component: PollCreateComponent,
    canActivate: [authGuard, adminGuard],
  },
  {
    path: 'user-dashboard',
    component: UserDashboardComponent,
    canActivate: [authGuard],
  },
  {
    path: 'poll/vote/:id',
    component: PollVoteComponent,
    canActivate: [authGuard],
  },
  { path: '**', redirectTo: '/login' },
];
