
import { Reward, Team, User } from './types';

// Helper function to calculate working experience in months
const calculateWorkingExperienceMonths = (joinDate: string): number => {
  const join = new Date(joinDate);
  const now = new Date();
  let months = (now.getFullYear() - join.getFullYear()) * 12;
  months += now.getMonth() - join.getMonth();
  return Math.max(0, months);
};

export const REWARDS: Reward[] = [
  {
    id: 'r5',
    title: 'Rising Star',
    description: 'Celebrating the fastest growing talent in the company.',
    icon: 'fa-solid fa-rocket',
    color: 'text-orange-500 bg-orange-100',
  },
  {
    id: 'r1',
    title: 'Star Performer',
    description: 'Recognizing consistent high performance and exceeding targets.',
    icon: 'fa-solid fa-star',
    color: 'text-yellow-500 bg-yellow-100',
  },
  // Credo Awards (grouped) - added per request
  {
    id: 'credo-1',
    title: 'The Credo Excellence Award',
    description: '',
    icon: 'fa-solid fa-award',
    color: 'text-indigo-600 bg-indigo-100',
  },
  {
    id: 'credo-2',
    title: 'The Living Our Credo Award',
    description: '',
    icon: '',
    color: 'text-rose-500 bg-rose-100',
  },
  {
    id: 'credo-3',
    title: 'The Pillars of Credo Award',
    description: '',
    icon: 'fa-solid fa-shield-halved',
    color: 'text-emerald-600 bg-emerald-100',
  },
  {
    id: 'credo-4',
    title: 'The Credo Champion Award',
    description: '',
    icon: 'fa-solid fa-champagne-glasses',
    color: 'text-orange-500 bg-orange-100',
  },
  {
    id: 'credo-5',
    title: 'The True North Credo Award',
    description: '',
    icon: 'fa-solid fa-compass',
    color: 'text-sky-600 bg-sky-100',
  },
  {
    id: 'credo-6',
    title: 'The Integrity & Credo Award',
    description: '',
    icon: 'fa-solid fa-handshake',
    color: 'text-fuchsia-600 bg-fuchsia-100',
  },
  {
    id: 'credo-7',
    title: 'The Credo Leadership Award',
    description: '',
    icon: 'fa-solid fa-briefcase',
    color: 'text-yellow-600 bg-yellow-100',
  },
  {
    id: 'credo-8',
    title: 'The Values in Action Award',
    description: '',
    icon: 'fa-solid fa-hands-praying',
    color: 'text-emerald-500 bg-emerald-100',
  },
  {
    id: 'credo-9',
    title: 'The Credo Legacy Award',
    description: '',
    icon: 'fa-solid fa-tree',
    color: 'text-teal-600 bg-teal-100',
  },
  {
    id: 'credo-10',
    title: 'The Everyday Credo Award',
    description: '',
    icon: 'fa-solid fa-calendar-day',
    color: 'text-slate-700 bg-slate-100',
  },
  {
    id: 'r3',
    title: 'Team Award',
    description: '',
    icon: 'fa-solid fa-people-group',
    color: 'text-green-500 bg-green-100',
  },
];

export const TEAMS: Team[] = Array.from({ length: 6 }, (_, i) => {
  const teamNum = i + 1;
  return {
    id: `team-${teamNum}`,
    name: `Team ${teamNum}`,
    managerId: `t${teamNum}mgr1`,
    hrId: `t${teamNum}hr1`,
    employeeIds: Array.from({ length: 20 }, (_, j) => `t${teamNum}emp${j + 1}`),
  };
});

export const USERS: User[] = [];

// 1. Add Super Admin
USERS.push({
  id: 'super-admin',
  username: 'superadmin',
  password: 'pass@123',
  name: 'Global Administrator',
  email: 'admin@vdart.com',
  role: 'SuperAdmin',
  teamId: 'admin-corp',
  avatar: 'data:image/webp;base64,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',
});

// 1.a Add C-level Admins
USERS.push({
  id: 'ceo',
  username: 'ceo',
  password: 'pass@123',
  name: 'Chief Executive Officer',
  email: 'ceo@vdart.com',
  role: 'CEO',
  teamId: 'admin-corp',
  avatar: 'https://i.pravatar.cc/150?u=ceo',
});

USERS.push({
  id: 'cfo',
  username: 'cfo',
  password: 'pass@123',
  name: 'Chief Financial Officer',
  email: 'cfo@vdart.com',
  role: 'CFO',
  teamId: 'admin-corp',
  avatar: 'https://i.pravatar.cc/150?u=cfo',
});

USERS.push({
  id: 'cho',
  username: 'cho',
  password: 'pass@123',
  name: 'Chief Happiness Officer',
  email: 'cho@vdart.com',
  role: 'CHO',
  teamId: 'admin-corp',
  avatar: 'https://i.pravatar.cc/150?u=cho',
});

// 2. Add Team-based users (132 users)
TEAMS.forEach((team, i) => {
  const teamNum = i + 1;

  // Add HR
  USERS.push({
    id: team.hrId,
    username: team.hrId,
    password: 'hr@123',
    name: `HR Specialist Team ${teamNum}`,
    email: `hr${teamNum}@vdart.com`,
    role: 'HR',
    teamId: team.id,
    avatar: `https://i.pravatar.cc/150?u=${team.hrId}`,
  });

  // Add Manager
  USERS.push({
    id: team.managerId,
    username: team.managerId,
    password: 'mgr@123',
    name: `Manager Team ${teamNum}`,
    email: `mgr${teamNum}@vdart.com`,
    role: 'Manager',
    teamId: team.id,
    avatar: `https://i.pravatar.cc/150?u=${team.managerId}`,
  });

  // Add Employees
  team.employeeIds.forEach((empId, j) => {
    const empNum = j + 1;
    USERS.push({
      id: empId,
      username: empId,
      password: 'emp@123',
      name: `Employee ${teamNum}-${empNum}`,
      email: `${empId}@vdart.com`,
      role: 'Employee',
      teamId: team.id,
      avatar: `https://i.pravatar.cc/150?u=${empId}`,
    });
  });
});
