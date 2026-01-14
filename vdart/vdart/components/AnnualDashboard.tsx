import React from 'react';
import { User, Vote } from '../types';
import { REWARDS, USERS, TEAMS } from '../constants';

interface Props {
  currentUser: User;
  votes: Vote[];
  setActiveTab: (tab: any) => void;
}

const AnnualDashboard: React.FC<Props> = ({ currentUser, votes, setActiveTab }) => {
  const isSuperAdmin = currentUser.role === 'SuperAdmin';
  const totalVotesCount = votes.length;

  const nomineeCounts: Record<string, number> = {};
  votes.forEach(v => {
    nomineeCounts[v.nomineeId] = (nomineeCounts[v.nomineeId] || 0) + 1;
  });

  const topNominees = Object.entries(nomineeCounts)
    .map(([nomId, count]) => {
      const team = TEAMS.find(t => t.id === nomId);
      const user = USERS.find(u => u.id === nomId);
      return { name: team ? team.name : user ? user.name : nomId, count };
    })
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  return (
    <div className="space-y-6 animate-fadeIn">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Annual Awards — Yearly Recognition</h1>
          <p className="text-slate-500 mt-1">Celebrating the year's top contributors and long-term impact.</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-400">Total Nominations</p>
          <p className="font-bold text-xl text-indigo-600">{totalVotesCount}</p>
        </div>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {REWARDS.map(r => (
          <div key={r.id} className="bg-white rounded-2xl p-4 shadow-sm border">
            <div className={`w-12 h-12 ${r.color} rounded-xl flex items-center justify-center mb-3 text-xl`}>
              <i className={r.icon}></i>
            </div>
            <h3 className="font-bold text-slate-800">{r.title}</h3>
            <p className="text-xs text-slate-500 mt-2">{r.description}</p>
            <div className="mt-4">
              <button onClick={() => setActiveTab('dashboard')} className="text-indigo-600 text-xs font-bold">Open Full Dashboard</button>
            </div>
          </div>
        ))}
      </section>

      <div className="bg-white rounded-2xl p-6 shadow-sm border">
        <h3 className="font-bold mb-3">Top Nominees This Year</h3>
        {topNominees.length === 0 ? (
          <p className="text-sm text-slate-400">No nominations yet</p>
        ) : (
          <ul className="space-y-2">
            {topNominees.map(n => (
              <li key={n.name} className="flex justify-between">
                <span>{n.name}</span>
                <span className="font-bold">{n.count}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default AnnualDashboard;
