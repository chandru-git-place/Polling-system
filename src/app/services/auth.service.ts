import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { User } from '../models/models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  currentUser$ = this.currentUserSubject.asObservable();

  private readonly USERS_KEY = 'poll_users';

  private get users(): User[] {
    const stored = localStorage.getItem(this.USERS_KEY);
    return stored ? JSON.parse(stored) : this.defaultUsers;
  }

  private set users(val: User[]) {
    localStorage.setItem(this.USERS_KEY, JSON.stringify(val));
  }

  private readonly defaultUsers: User[] = [
    { id: '1', username: 'admin', password: 'admin123', role: 'admin', email: 'admin@poll.com' },
    { id: '2', username: 'alice', password: 'alice123', role: 'user', email: 'alice@poll.com' },
    { id: '3', username: 'bob', password: 'bob123', role: 'user', email: 'bob@poll.com' },
    { id: '4', username: 'carol', password: 'carol123', role: 'user', email: 'carol@poll.com' },
  ];

  constructor() {
    // Seed default users if none stored yet
    if (!localStorage.getItem(this.USERS_KEY)) {
      this.users = this.defaultUsers;
    }
    const saved = localStorage.getItem('currentUser');
    if (saved) this.currentUserSubject.next(JSON.parse(saved));
  }

  login(username: string, password: string): { success: boolean; message: string } {
    const user = this.users.find(u => u.username === username && u.password === password);
    if (user) {
      localStorage.setItem('currentUser', JSON.stringify(user));
      this.currentUserSubject.next(user);
      return { success: true, message: 'Login successful' };
    }
    return { success: false, message: 'Invalid username or password' };
  }

  register(username: string, password: string, email: string): { success: boolean; message: string } {
    const trimUser = username.trim();
    const trimEmail = email.trim();

    if (!trimUser || !password || !trimEmail) {
      return { success: false, message: 'All fields are required.' };
    }
    if (trimUser.length < 3) {
      return { success: false, message: 'Username must be at least 3 characters.' };
    }
    if (password.length < 6) {
      return { success: false, message: 'Password must be at least 6 characters.' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimEmail)) {
      return { success: false, message: 'Please enter a valid email address.' };
    }

    const existing = this.users;
    if (existing.find(u => u.username.toLowerCase() === trimUser.toLowerCase())) {
      return { success: false, message: 'Username already taken. Please choose another.' };
    }
    if (existing.find(u => u.email.toLowerCase() === trimEmail.toLowerCase())) {
      return { success: false, message: 'An account with this email already exists.' };
    }

    const newUser: User = {
      id: Date.now().toString(),
      username: trimUser,
      password,
      role: 'user',
      email: trimEmail,
    };

    this.users = [...existing, newUser];
    localStorage.setItem('currentUser', JSON.stringify(newUser));
    this.currentUserSubject.next(newUser);
    return { success: true, message: 'Account created successfully!' };
  }

  logout() {
    localStorage.removeItem('currentUser');
    this.currentUserSubject.next(null);
  }

  get currentUser(): User | null { return this.currentUserSubject.value; }
  get isLoggedIn(): boolean { return !!this.currentUser; }
  get isAdmin(): boolean { return this.currentUser?.role === 'admin'; }
}
