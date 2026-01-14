
export type Role = 'Employee' | 'Manager' | 'HR' | 'SuperAdmin';

export interface User {
  id: string;
  username: string;
  password?: string; // Optional so we don't leak it in session storage if not needed
  name: string;
  email: string;
  role: Role;
  teamId: string;
  avatar: string;
  joinDate: string; // ISO date string (e.g., "2022-09-15")
  workingExperienceMonths?: number; // Auto-calculated from joinDate
}

export interface Team {
  id: string;
  name: string;
  managerId: string;
  hrId: string;
  employeeIds: string[];
}

export interface Reward {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  votable?: boolean;
  dataDriven?: boolean;
}

export interface Vote {
  id: string;
  voterId: string;
  nomineeId: string;
  rewardId: string;
  timestamp: number;
  comment?: string;
}

export interface LeaderboardEntry {
  userId: string;
  userName: string;
  teamName: string;
  voteCount: number;
  rewardId: string;
}
