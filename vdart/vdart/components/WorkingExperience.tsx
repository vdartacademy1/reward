import React, { useMemo, useState } from 'react';
import { USERS, TEAMS } from '../constants';
import { calculateWorkingExperienceMonths, formatJoinDate } from '../utils';
import { User } from '../types';

const roles = ['All', 'Employee', 'Manager', 'HR', 'SuperAdmin'];

const WorkingExperience: React.FC = () => {
  const [filter, setFilter] = useState<string>('All');

  const rows = useMemo(() => {
    return USERS.map((u: User) => ({
      ...u,
      months: calculateWorkingExperienceMonths(u.joinDate),
      teamName: TEAMS.find(t => t.id === u.teamId)?.name || '—',
    })).filter(r => filter === 'All' ? true : r.role === filter);
  }, [filter]);

  return (
    <div className="max-w-6xl mx-auto p-6 animate-fadeIn">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Working Experience (months)</h1>
        <div className="flex gap-2">
          {roles.map(r => (
            <button
              key={r}
              onClick={() => setFilter(r)}
              className={`px-3 py-1 rounded-md text-sm ${filter === r ? 'bg-indigo-600 text-white' : 'bg-slate-50 text-slate-700'}`}>
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border overflow-auto">
        <table className="w-full table-auto text-sm">
          <thead className="text-left bg-slate-50 border-b">
            <tr>
              <th className="p-3">Name</th>
              <th className="p-3">Role</th>
              <th className="p-3">Team</th>
              <th className="p-3">Joined</th>
              <th className="p-3">Months</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.id} className="border-b last:border-b-0 hover:bg-slate-50">
                <td className="p-3">{r.name}</td>
                <td className="p-3">{r.role}</td>
                <td className="p-3">{r.teamName}</td>
                <td className="p-3">{formatJoinDate(r.joinDate)}</td>
                <td className="p-3 font-semibold">{r.months}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default WorkingExperience;
