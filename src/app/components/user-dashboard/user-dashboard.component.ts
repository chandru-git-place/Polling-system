import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { PollService } from '../../services/poll.service';
import { AuthService } from '../../services/auth.service';
import { Poll } from '../../models/models';

@Component({
  selector: 'app-user-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './user-dashboard.component.html',
  styleUrls: ['./user-dashboard.component.scss']
})
export class UserDashboardComponent implements OnInit {
  polls: Poll[] = [];
  filter: 'all' | 'active' | 'voted' | 'unvoted' = 'all';

  constructor(
    private pollService: PollService,
    public auth: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.pollService.polls$.subscribe(p => this.polls = p);
  }

  get filteredPolls(): Poll[] {
    const uid = this.auth.currentUser?.id || '';
    switch (this.filter) {
      case 'active': return this.polls.filter(p => p.isActive);
      case 'voted': return this.polls.filter(p => p.votedBy.includes(uid));
      case 'unvoted': return this.polls.filter(p => p.isActive && !p.votedBy.includes(uid));
      default: return this.polls;
    }
  }

  hasVoted(poll: Poll): boolean {
    return poll.votedBy.includes(this.auth.currentUser?.id || '');
  }

  goVote(id: string) { this.router.navigate(['/poll/vote', id]); }

  getWinningOption(poll: Poll) {
    return poll.options.reduce((best, o) => o.votes > best.votes ? o : best, poll.options[0]);
  }

  getPercent(votes: number, total: number): number {
    return total > 0 ? Math.round(votes / total * 100) : 0;
  }

  get votedCount(): number { return this.polls.filter(p => this.hasVoted(p)).length; }
  get activeCount(): number { return this.polls.filter(p => p.isActive).length; }
  get pendingCount(): number { return this.polls.filter(p => p.isActive && !this.hasVoted(p)).length; }
}
