import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { PollService } from '../../services/poll.service';
import { AuthService } from '../../services/auth.service';
import { Poll, PollOption } from '../../models/models';

@Component({
  selector: 'app-poll-create',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './poll-create.component.html',
  styleUrls: ['./poll-create.component.scss']
})
export class PollCreateComponent implements OnInit {
  isEditMode = false;
  editPollId: string | null = null;
  existingPoll: Poll | null = null;

  title = '';
  description = '';
  options: string[] = ['', ''];
  isActive = true;
  errorMsg = '';
  successMsg = '';
  loading = false;

  constructor(
    private pollService: PollService,
    private auth: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.editPollId = this.route.snapshot.paramMap.get('id');
    if (this.editPollId) {
      this.isEditMode = true;
      this.existingPoll = this.pollService.getPollById(this.editPollId) || null;
      if (this.existingPoll) {
        this.title = this.existingPoll.title;
        this.description = this.existingPoll.description;
        this.options = this.existingPoll.options.map(o => o.text);
        this.isActive = this.existingPoll.isActive;
      }
    }
  }

  addOption() {
    if (this.options.length < 8) this.options.push('');
  }

  removeOption(index: number) {
    if (this.options.length > 2) this.options.splice(index, 1);
  }

  trackByIndex(index: number) { return index; }

  submit() {
    this.errorMsg = '';
    if (!this.title.trim()) { this.errorMsg = 'Poll title is required.'; return; }
    const validOptions = this.options.map(o => o.trim()).filter(o => o.length > 0);
    if (validOptions.length < 2) { this.errorMsg = 'At least 2 options are required.'; return; }

    this.loading = true;
    setTimeout(() => {
      if (this.isEditMode && this.editPollId && this.existingPoll) {
        const updatedOptions: PollOption[] = validOptions.map((text, i) => {
          const existing = this.existingPoll!.options[i];
          return { id: existing?.id || String.fromCharCode(97 + i), text, votes: existing?.votes || 0 };
        });
        this.pollService.updatePoll(this.editPollId, this.title.trim(), this.description.trim(), updatedOptions, this.isActive);
        this.successMsg = 'Poll updated successfully!';
      } else {
        this.pollService.createPoll(
          this.title.trim(),
          this.description.trim(),
          validOptions,
          this.auth.currentUser?.username || 'admin'
        );
        this.successMsg = 'Poll created successfully!';
      }
      this.loading = false;
      setTimeout(() => this.router.navigate(['/admin-dashboard']), 1200);
    }, 600);
  }
}
