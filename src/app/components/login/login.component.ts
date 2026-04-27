import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  mode: 'login' | 'register' = 'login';

  // Login fields
  username = '';
  password = '';

  // Register fields
  regUsername = '';
  regEmail = '';
  regPassword = '';
  regConfirm = '';

  errorMsg = '';
  successMsg = '';
  loading = false;

  constructor(private auth: AuthService, private router: Router) {
    if (auth.isLoggedIn) {
      this.router.navigate([auth.isAdmin ? '/admin-dashboard' : '/user-dashboard']);
    }
  }

  switchMode(m: 'login' | 'register') {
    this.mode = m;
    this.errorMsg = '';
    this.successMsg = '';
  }

  login() {
    if (!this.username || !this.password) {
      this.errorMsg = 'Please enter username and password.';
      return;
    }
    this.loading = true;
    this.errorMsg = '';
    setTimeout(() => {
      const result = this.auth.login(this.username, this.password);
      this.loading = false;
      if (result.success) {
        this.router.navigate([this.auth.isAdmin ? '/admin-dashboard' : '/user-dashboard']);
      } else {
        this.errorMsg = result.message;
      }
    }, 500);
  }

  register() {
    this.errorMsg = '';
    if (this.regPassword !== this.regConfirm) {
      this.errorMsg = 'Passwords do not match.';
      return;
    }
    this.loading = true;
    setTimeout(() => {
      const result = this.auth.register(this.regUsername, this.regPassword, this.regEmail);
      this.loading = false;
      if (result.success) {
        this.router.navigate(['/user-dashboard']);
      } else {
        this.errorMsg = result.message;
      }
    }, 500);
  }

  fillDemo(role: 'admin' | 'user') {
    this.mode = 'login';
    this.errorMsg = '';
    if (role === 'admin') { this.username = 'admin'; this.password = 'admin123'; }
    else { this.username = 'alice'; this.password = 'alice123'; }
  }
}
