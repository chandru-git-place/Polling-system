import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { PollService } from '../../services/poll.service';
import { Poll } from '../../models/models';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.scss']
})
export class AdminDashboardComponent implements OnInit {
  polls: Poll[] = [];
  deleteConfirmId: string | null = null;
  successMsg = '';

  constructor(private pollService: PollService, private router: Router) {}

  ngOnInit() {
    this.pollService.polls$.subscribe(p => this.polls = p);
  }

  editPoll(id: string) { this.router.navigate(['/admin/poll/edit', id]); }

  confirmDelete(id: string) { this.deleteConfirmId = id; }
  cancelDelete() { this.deleteConfirmId = null; }

  deletePoll(id: string) {
    this.pollService.deletePoll(id);
    this.deleteConfirmId = null;
    this.successMsg = 'Poll deleted successfully!';
    setTimeout(() => this.successMsg = '', 3000);
  }

  toggleActive(poll: Poll) {
    this.pollService.updatePoll(poll.id, poll.title, poll.description, poll.options, !poll.isActive);
    this.successMsg = `Poll ${!poll.isActive ? 'activated' : 'deactivated'}!`;
    setTimeout(() => this.successMsg = '', 3000);
  }

  get totalVotes(): number { return this.polls.reduce((s, p) => s + p.totalVotes, 0); }
  get activePolls(): number { return this.polls.filter(p => p.isActive).length; }
}
