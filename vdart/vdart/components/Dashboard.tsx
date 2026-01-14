
import React, { useState } from 'react';
import { User, Vote } from '../types';
import { REWARDS, USERS, TEAMS } from '../constants';

interface DashboardProps {
  currentUser: User;
  votes: Vote[];
  setActiveTab: (tab: any) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ currentUser, votes, setActiveTab }) => {
  const userVotesCount = votes.filter(v => v.voterId === currentUser.id).length;
  const totalVotesCount = votes.length;
  const recentVotes = [...votes].sort((a, b) => b.timestamp - a.timestamp).slice(0, 5);
  const isSuperAdmin = currentUser.role === 'SuperAdmin';

  // Analytics
  const uniqueVotersCount = new Set(votes.map(v => v.voterId)).size;
  const participationPercent = Math.round((uniqueVotersCount / Math.max(1, USERS.length)) * 100);

  const teamVoteCounts: Record<string, number> = {};
  const nomineeCounts: Record<string, number> = {};

  votes.forEach(v => {
    nomineeCounts[v.nomineeId] = (nomineeCounts[v.nomineeId] || 0) + 1;

    // If nominee is a team id (team-1...), count for that team
    if (v.nomineeId.startsWith('team-')) {
      teamVoteCounts[v.nomineeId] = (teamVoteCounts[v.nomineeId] || 0) + 1;
    } else {
      // nominee is a user id — attribute to their team
      const nominee = USERS.find(u => u.id === v.nomineeId);
      if (nominee) {
        teamVoteCounts[nominee.teamId] = (teamVoteCounts[nominee.teamId] || 0) + 1;
      }
    }
  });

  const teamsActiveCount = Object.values(teamVoteCounts).filter(c => c > 0).length;

  const topTeams = Object.entries(teamVoteCounts)
    .map(([teamId, count]) => ({ team: TEAMS.find(t => t.id === teamId)?.name || teamId, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);

  const topNominees = Object.entries(nomineeCounts)
    .map(([nomId, count]) => {
      const team = TEAMS.find(t => t.id === nomId);
      if (team) return { name: team.name, count };
      const user = USERS.find(u => u.id === nomId);
      return { name: user ? user.name : nomId, count };
    })
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return (
    <div className="space-y-8 animate-fadeIn">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            {isSuperAdmin ? 'Admin Overview' : `Welcome, ${currentUser.name}!`}
          </h1>
          <p className="text-slate-500 mt-1">
            {isSuperAdmin 
              ? 'Monitoring VDart company-wide recognition activity.' 
              : 'Ready to recognize excellence today?'}
          </p>
        </div>
        <div className="flex items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border">
          <div className="text-center px-4">
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">
              {isSuperAdmin ? 'Total Activity' : 'Your Votes'}
            </p>
            <p className="text-2xl font-bold text-indigo-600">
              {isSuperAdmin ? totalVotesCount : `${userVotesCount} / 5`}
            </p>
          </div>
        </div>
      </header>

      {/* Credo Awards Button/Card */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-8 text-white shadow-lg">
        <div className="flex items-center justify-between gap-6">
          <div>
            <h3 className="text-2xl font-bold mb-2">Annual Credo Awards</h3>
            <p className="text-indigo-100 max-w-md">Vote for 10 award categories that honor our company values and ethics.</p>
          </div>
          <button
            onClick={() => setActiveTab('annual-voting')}
            className="bg-white text-indigo-600 px-8 py-3 rounded-full font-bold hover:bg-indigo-50 transition-colors whitespace-nowrap"
          >
            Vote Now
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border">
            <h2 className="text-lg font-bold mb-4">Analytics</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 bg-slate-50 rounded">
                <p className="text-xs text-slate-400">Total Votes</p>
                <p className="font-bold text-xl">{totalVotesCount}</p>
              </div>
              <div className="p-4 bg-slate-50 rounded">
                <p className="text-xs text-slate-400">Unique Voters</p>
                <p className="font-bold text-xl">{uniqueVotersCount}</p>
              </div>
              <div className="p-4 bg-slate-50 rounded">
                <p className="text-xs text-slate-400">Participation</p>
                <p className="font-bold text-xl">{participationPercent}%</p>
              </div>
              <div className="p-4 bg-slate-50 rounded">
                <p className="text-xs text-slate-400">Active Teams</p>
                <p className="font-bold text-xl">{teamsActiveCount}</p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h3 className="text-sm font-semibold mb-2">Top Teams</h3>
                {topTeams.length === 0 ? (
                  <p className="text-sm text-slate-400">No team votes yet</p>
                ) : (
                  <ul className="space-y-2">
                    {topTeams.map(t => (
                      <li key={t.team} className="flex justify-between text-sm">
                        <span>{t.team}</span>
                        <span className="font-bold">{t.count}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div>
                <h3 className="text-sm font-semibold mb-2">Top Nominees</h3>
                {topNominees.length === 0 ? (
                  <p className="text-sm text-slate-400">No nominations yet</p>
                ) : (
                  <ul className="space-y-2">
                    {topNominees.map(n => (
                      <li key={n.name} className="flex justify-between text-sm">
                        <span>{n.name}</span>
                        <span className="font-bold">{n.count}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>

          <div className="bg-indigo-600 rounded-2xl p-8 text-white flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden relative">
            <div className="relative z-10">
              <h3 className="text-2xl font-bold mb-2">
                {isSuperAdmin ? 'Corporate Reward Insights' : 'Drive the Culture of VDart'}
              </h3>
              <p className="text-indigo-100 max-w-md">
                {isSuperAdmin 
                  ? 'Access real-time analytics and generate AI citations for final award ceremonies across all six global teams.'
                  : 'Your votes help identify the next generation of leaders. Every vote counts towards the monthly awards and cash prizes.'}
              </p>
              <button 
                onClick={() => setActiveTab(isSuperAdmin ? 'leaderboard' : 'voting')}
                className="mt-6 bg-white text-indigo-600 px-6 py-2 rounded-full font-bold shadow-lg hover:bg-indigo-50 transition-colors"
              >
                {isSuperAdmin ? 'View Rankings' : 'Go to Voting Booth'}
              </button>
            </div>
            <div className="opacity-20 text-[120px] absolute -right-4 -bottom-4 z-0">
              <i className="fa-solid fa-award"></i>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border h-full">
            <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
              <i className="fa-solid fa-clock-rotate-left text-indigo-500"></i>
              Recent Global Activity
            </h2>
            <div className="mb-6">
              <div className="bg-slate-50 p-4 rounded-lg border flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Quick Access</p>
                  <p className="font-bold text-lg">Working Experience</p>
                </div>
                <button
                  onClick={() => { window.location.href = '/working-experience'; }}
                  className="bg-indigo-600 text-white px-4 py-2 rounded-md"
                >
                  Open
                </button>
              </div>
            </div>
            <div className="space-y-6">
              {recentVotes.length === 0 ? (
                <div className="text-center py-8">
                  <i className="fa-solid fa-inbox text-slate-200 text-4xl mb-2"></i>
                  <p className="text-slate-400 text-sm">No activity yet</p>
                </div>
              ) : (
                recentVotes.map(vote => {
                  const nominee = USERS.find(u => u.id === vote.nomineeId);
                  const reward = REWARDS.find(r => r.id === vote.rewardId);
                  return (
                    <div key={vote.id} className="flex gap-4 items-start">
                      <div className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center text-sm ${reward?.color}`}>
                        <i className={reward?.icon}></i>
                      </div>
                      <div>
                        <p className="text-sm text-slate-800">
                          <span className="font-bold">{nominee?.name}</span> was nominated for {reward?.title}
                        </p>
                        <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-tighter">
                          {new Date(vote.timestamp).toLocaleTimeString()} • {new Date(vote.timestamp).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
