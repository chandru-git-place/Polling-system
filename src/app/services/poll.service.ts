import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Poll, PollOption, VotePayload } from '../models/models';

@Injectable({ providedIn: 'root' })
export class PollService {
  private pollsSubject = new BehaviorSubject<Poll[]>([]);
  polls$ = this.pollsSubject.asObservable();

  constructor() {
    const saved = localStorage.getItem('polls');
    if (saved) {
      this.pollsSubject.next(JSON.parse(saved));
    } else {
      this.seedPolls();
    }
  }

  private seedPolls() {
    const initial: Poll[] = [
      {
        id: '1',
        title: 'Best Frontend Framework 2024',
        description: 'Which frontend framework do you prefer for modern web development?',
        options: [
          { id: 'a', text: 'Angular', votes: 12 },
          { id: 'b', text: 'React', votes: 18 },
          { id: 'c', text: 'Vue', votes: 9 },
          { id: 'd', text: 'Svelte', votes: 5 },
        ],
        createdBy: 'admin',
        createdAt: new Date('2024-01-10'),
        updatedAt: new Date('2024-01-10'),
        isActive: true,
        totalVotes: 44,
        votedBy: [],
      },
      {
        id: '2',
        title: 'Remote vs Office Work',
        description: 'What is your preferred working style?',
        options: [
          { id: 'a', text: 'Fully Remote', votes: 25 },
          { id: 'b', text: 'Fully In Office', votes: 8 },
          { id: 'c', text: 'Hybrid', votes: 30 },
        ],
        createdBy: 'admin',
        createdAt: new Date('2024-01-15'),
        updatedAt: new Date('2024-01-15'),
        isActive: true,
        totalVotes: 63,
        votedBy: [],
      },
    ];
    this.save(initial);
  }

  private save(polls: Poll[]) {
    localStorage.setItem('polls', JSON.stringify(polls));
    this.pollsSubject.next(polls);
  }

  getPolls(): Poll[] { return this.pollsSubject.value; }

  getPollById(id: string): Poll | undefined {
    return this.pollsSubject.value.find(p => p.id === id);
  }

  createPoll(title: string, description: string, options: string[], createdBy: string): Poll {
    const poll: Poll = {
      id: Date.now().toString(),
      title,
      description,
      options: options.map((text, i) => ({ id: String.fromCharCode(97 + i), text, votes: 0 })),
      createdBy,
      createdAt: new Date(),
      updatedAt: new Date(),
      isActive: true,
      totalVotes: 0,
      votedBy: [],
    };
    const polls = [...this.pollsSubject.value, poll];
    this.save(polls);
    return poll;
  }

  updatePoll(id: string, title: string, description: string, options: PollOption[], isActive: boolean): boolean {
    const polls = this.pollsSubject.value.map(p =>
      p.id === id ? { ...p, title, description, options, isActive, updatedAt: new Date() } : p
    );
    this.save(polls);
    return true;
  }

  deletePoll(id: string): boolean {
    const polls = this.pollsSubject.value.filter(p => p.id !== id);
    this.save(polls);
    return true;
  }

  vote(payload: VotePayload): { success: boolean; message: string } {
    const polls = this.pollsSubject.value;
    const poll = polls.find(p => p.id === payload.pollId);
    if (!poll) return { success: false, message: 'Poll not found' };
    if (!poll.isActive) return { success: false, message: 'Poll is closed' };
    if (poll.votedBy.includes(payload.userId)) return { success: false, message: 'You have already voted' };

    const updated = polls.map(p => {
      if (p.id !== payload.pollId) return p;
      return {
        ...p,
        options: p.options.map(o => o.id === payload.optionId ? { ...o, votes: o.votes + 1 } : o),
        totalVotes: p.totalVotes + 1,
        votedBy: [...p.votedBy, payload.userId],
      };
    });
    this.save(updated);
    return { success: true, message: 'Vote recorded!' };
  }

  hasVoted(pollId: string, userId: string): boolean {
    const poll = this.getPollById(pollId);
    return poll ? poll.votedBy.includes(userId) : false;
  }
}
