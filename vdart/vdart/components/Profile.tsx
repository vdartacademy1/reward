
import React from 'react';
import { User, Vote } from '../types';
import { REWARDS, TEAMS, USERS } from '../constants';
import { calculateWorkingExperienceMonths, formatJoinDate } from '../utils';

interface ProfileProps {
  user: User;
  votes: Vote[];
}

const Profile: React.FC<ProfileProps> = ({ user, votes }) => {
  const team = TEAMS.find(t => t.id === user.teamId);
  const nominationsReceived = votes.filter(v => v.nomineeId === user.id);
  const votesGiven = votes.filter(v => v.voterId === user.id);

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn">
      <div className="bg-white rounded-3xl p-8 shadow-sm border overflow-hidden relative">
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-bl-full -z-10 opacity-50"></div>
        <div className="flex flex-col md:flex-row items-center gap-8">
          <img 
            src={user.avatar} 
            className="w-32 h-32 rounded-3xl border-4 border-white shadow-xl bg-slate-100" 
            alt={user.name} 
          />
          <div className="flex-grow text-center md:text-left">
            <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full uppercase tracking-widest border border-indigo-100">
              {user.role}
            </span>
            <h1 className="text-3xl font-black text-slate-800 mt-2">{user.name}</h1>
            <p className="text-slate-500 font-medium">{user.email}</p>
            <div className="mt-4 flex flex-wrap justify-center md:justify-start gap-4">
              <div className="flex items-center gap-2 text-sm text-slate-600 bg-slate-50 px-4 py-2 rounded-xl border">
                <i className="fa-solid fa-people-group text-indigo-500"></i>
                <span className="font-bold">{team?.name}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-600 bg-slate-50 px-4 py-2 rounded-xl border">
                <i className="fa-solid fa-calendar text-indigo-500"></i>
                <span className="font-bold">{calculateWorkingExperienceMonths(user.joinDate)} months</span>
                <span className="text-xs text-slate-400 ml-2">(Joined {formatJoinDate(user.joinDate)})</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl shadow-sm border text-center">
          <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mb-1">Nominations Received</p>
          <p className="text-4xl font-black text-indigo-600">{nominationsReceived.length}</p>
          <div className="mt-4 h-2 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-indigo-500 w-[65%]"></div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl shadow-sm border text-center">
          <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mb-1">Votes Cast</p>
          <p className="text-4xl font-black text-slate-800">{votesGiven.length} / 5</p>
          <div className="mt-4 h-2 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-slate-800" style={{ width: `${(votesGiven.length / 5) * 100}%` }}></div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl shadow-sm border text-center">
          <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mb-1">Elite Rank</p>
          <p className="text-4xl font-black text-yellow-500">Gold</p>
          <div className="mt-4 flex justify-center gap-1 text-yellow-400 text-xs">
            <i className="fa-solid fa-star"></i>
            <i className="fa-solid fa-star"></i>
            <i className="fa-solid fa-star"></i>
            <i className="fa-solid fa-star"></i>
            <i className="fa-regular fa-star"></i>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-3xl shadow-sm border overflow-hidden">
          <div className="p-6 border-b flex items-center justify-between">
            <h2 className="font-bold text-slate-800">Recognition History</h2>
            <i className="fa-solid fa-award text-indigo-500"></i>
          </div>
          <div className="p-6 space-y-6">
            {nominationsReceived.length === 0 ? (
              <div className="py-12 text-center text-slate-400 italic">No recognition received yet. Keep doing great work!</div>
            ) : (
              nominationsReceived.map(vote => {
                const reward = REWARDS.find(r => r.id === vote.rewardId);
                const voter = USERS.find(u => u.id === vote.voterId);
                return (
                  <div key={vote.id} className="flex gap-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 text-xl ${reward?.color}`}>
                      <i className={reward?.icon}></i>
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800 leading-none">{reward?.title}</h4>
                      <p className="text-xs text-slate-500 mt-2 mb-2">"{vote.comment || 'A team member believes you demonstrated excellence in this area!'}"</p>
                      <p className="text-[10px] text-indigo-600 font-bold uppercase tracking-widest">— Anonymous Peer</p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border overflow-hidden">
          <div className="p-6 border-b flex items-center justify-between">
            <h2 className="font-bold text-slate-800">Your Teams</h2>
            <i className="fa-solid fa-users text-indigo-500"></i>
          </div>
          <div className="p-6 space-y-6">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-4">
              <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white text-xl">
                <i className="fa-solid fa-code"></i>
              </div>
              <div>
                <h4 className="font-bold text-slate-800">{team?.name}</h4>
                <p className="text-xs text-slate-500">Primary Department</p>
              </div>
            </div>
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-4">
              <div className="w-12 h-12 bg-green-500 rounded-2xl flex items-center justify-center text-white text-xl">
                <i className="fa-solid fa-leaf"></i>
              </div>
              <div>
                <h4 className="font-bold text-slate-800">Wellness Committee</h4>
                <p className="text-xs text-slate-500">Special Interest Group</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
