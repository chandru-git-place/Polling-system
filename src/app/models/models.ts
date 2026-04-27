export type UserRole = 'admin' | 'user';

export interface User {
  id: string;
  username: string;
  password: string;
  role: UserRole;
  email: string;
}

export interface PollOption {
  id: string;
  text: string;
  votes: number;
}

export interface Poll {
  id: string;
  title: string;
  description: string;
  options: PollOption[];
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
  totalVotes: number;
  votedBy: string[]; // user ids who voted
}

export interface VotePayload {
  pollId: string;
  optionId: string;
  userId: string;
}
