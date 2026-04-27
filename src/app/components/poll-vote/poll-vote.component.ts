import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PollService } from '../../services/poll.service';
import { AuthService } from '../../services/auth.service';
import { Poll, PollOption } from '../../models/models';

@Component({
  selector: 'app-poll-vote',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './poll-vote.component.html',
  styleUrls: ['./poll-vote.component.scss']
})
export class PollVoteComponent implements OnInit {
  poll: Poll | null = null;
  selectedOption: PollOption | null = null;
  hasVoted = false;
  voteMsg = '';
  voteError = '';
  loading = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private pollService: PollService,
    public auth: AuthService
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.pollService.polls$.subscribe(polls => {
        this.poll = polls.find(p => p.id === id) || null;
        if (this.poll && this.auth.currentUser) {
          this.hasVoted = this.poll.votedBy.includes(this.auth.currentUser.id);
        }
      });
    }
  }

  selectOption(opt: PollOption) {
    if (!this.hasVoted && this.poll?.isActive) this.selectedOption = opt;
  }

  submitVote() {
    if (!this.selectedOption || !this.poll || !this.auth.currentUser) return;
    this.loading = true;
    setTimeout(() => {
      const result = this.pollService.vote({
        pollId: this.poll!.id,
        optionId: this.selectedOption!.id,
        userId: this.auth.currentUser!.id,
      });
      this.loading = false;
      if (result.success) {
        this.voteMsg = result.message;
        this.hasVoted = true;
      } else {
        this.voteError = result.message;
      }
    }, 600);
  }

  getPercent(votes: number): number {
    if (!this.poll || this.poll.totalVotes === 0) return 0;
    return Math.round(votes / this.poll.totalVotes * 100);
  }

  isWinner(opt: PollOption): boolean {
    if (!this.poll || this.poll.totalVotes === 0) return false;
    const max = Math.max(...this.poll.options.map(o => o.votes));
    return opt.votes === max && max > 0;
  }

  goBack() {
    this.router.navigate([this.auth.isAdmin ? '/admin-dashboard' : '/user-dashboard']);
  }
}
