
import React, { useState, useMemo, useEffect } from 'react';
import { Vote, Reward, LeaderboardEntry, User } from '../types';
import { REWARDS, USERS, TEAMS } from '../constants';
import { generateCitation } from '../services/geminiService';

interface LeaderboardProps {
  votes: Vote[];
}

const Leaderboard: React.FC<LeaderboardProps> = ({ votes }) => {
  const [selectedRewardId, setSelectedRewardId] = useState(REWARDS[0].id);
  const [loadingCitation, setLoadingCitation] = useState<string | null>(null);
  const [citation, setCitation] = useState<string | null>(null);

  const stats = useMemo(() => {
    const counts: Record<string, number> = {};
    
    votes.filter(v => v.rewardId === selectedRewardId).forEach(v => {
      counts[v.nomineeId] = (counts[v.nomineeId] || 0) + 1;
    });

    return Object.entries(counts)
      .map(([userId, count]) => {
        const user = USERS.find(u => u.id === userId);
        const team = TEAMS.find(t => t.id === user?.teamId);
        return {
          userId,
          userName: user?.name || 'Unknown',
          teamName: team?.name || 'Unknown',
          voteCount: count,
          rewardId: selectedRewardId,
        };
      })
      .sort((a, b) => b.voteCount - a.voteCount);
  }, [votes, selectedRewardId]);

  const winner = stats[0];

  const handleGenerateCitation = async () => {
    if (!winner) return;
    setLoadingCitation(winner.userId);
    setCitation(null);
    
    const comments = votes
      .filter(v => v.nomineeId === winner.userId && v.rewardId === selectedRewardId && v.comment)
      .map(v => v.comment as string);

    const reward = REWARDS.find(r => r.id === selectedRewardId);
    const result = await generateCitation(winner.userName, reward?.title || '', winner.voteCount, comments);
    
    setCitation(result);
    setLoadingCitation(null);
  };

  useEffect(() => {
    setCitation(null);
  }, [selectedRewardId]);

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Leaderboard</h1>
          <p className="text-slate-500">Real-time voting results across all teams.</p>
        </div>
        
        <div className="flex bg-white p-1 rounded-xl shadow-sm border">
          {REWARDS.map(reward => (
            <button
              key={reward.id}
              onClick={() => setSelectedRewardId(reward.id)}
              className={`p-2 w-10 h-10 rounded-lg flex items-center justify-center transition-all ${
                selectedRewardId === reward.id ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-600'
              }`}
              title={reward.title}
            >
              <i className={reward.icon}></i>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border overflow-hidden">
          <div className="p-6 border-b flex items-center justify-between bg-slate-50/50">
            <h2 className="font-bold text-slate-800">Top Nominees</h2>
            <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100 uppercase tracking-widest">
              {REWARDS.find(r => r.id === selectedRewardId)?.title}
            </span>
          </div>
          
          <div className="divide-y divide-slate-100">
            {stats.length === 0 ? (
              <div className="p-20 text-center text-slate-400">
                <i className="fa-solid fa-chart-bar text-4xl mb-2 opacity-20"></i>
                <p>No votes cast for this category yet.</p>
              </div>
            ) : (
              stats.map((entry, index) => (
                <div key={entry.userId} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors group">
                  <div className="flex items-center gap-4">
                    <div className={`w-8 h-8 flex items-center justify-center rounded-full font-bold text-sm ${
                      index === 0 ? 'bg-yellow-400 text-white' : 
                      index === 1 ? 'bg-slate-300 text-white' : 
                      index === 2 ? 'bg-orange-300 text-white' : 'text-slate-400'
                    }`}>
                      {index + 1}
                    </div>
                    <img 
                      src={`https://i.pravatar.cc/150?u=${entry.userId}`} 
                      className="w-12 h-12 rounded-full border border-slate-200" 
                      alt={entry.userName} 
                    />
                    <div>
                      <p className="font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">{entry.userName}</p>
                      <p className="text-xs text-slate-400 uppercase font-medium">{entry.teamName}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold text-slate-800 leading-none">{entry.voteCount}</p>
                    <p className="text-[10px] text-slate-400 uppercase font-bold tracking-tighter">Votes</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-indigo-600 rounded-2xl p-6 text-white text-center space-y-4 shadow-xl">
            {winner ? (
              <>
                <div className="relative inline-block">
                  <img 
                    src={`https://i.pravatar.cc/150?u=${winner.userId}`} 
                    className="w-24 h-24 rounded-full border-4 border-white/20 mx-auto" 
                    alt={winner.userName} 
                  />
                  <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-yellow-400 text-slate-900 text-xs font-black px-3 py-1 rounded-full shadow-lg">
                    WINNER
                  </div>
                </div>
                <div>
                  <h3 className="text-2xl font-black uppercase tracking-tight">{winner.userName}</h3>
                  <p className="text-indigo-200 text-sm">{winner.teamName}</p>
                </div>
                
                <div className="pt-4 space-y-3">
                  {citation ? (
                    <div className="bg-white/10 backdrop-blur-md p-4 rounded-xl text-left border border-white/10 animate-fadeIn">
                      <p className="text-xs font-bold text-yellow-300 uppercase tracking-widest mb-2 flex items-center gap-1">
                        <i className="fa-solid fa-sparkles"></i> AI Citation
                      </p>
                      <p className="text-sm italic leading-relaxed text-indigo-50">"{citation}"</p>
                    </div>
                  ) : (
                    <button 
                      onClick={handleGenerateCitation}
                      disabled={!!loadingCitation}
                      className="w-full bg-white text-indigo-600 py-3 rounded-xl font-bold shadow-lg hover:bg-indigo-50 transition-all flex items-center justify-center gap-2"
                    >
                      {loadingCitation ? (
                        <>
                          <i className="fa-solid fa-circle-notch fa-spin"></i>
                          Generating...
                        </>
                      ) : (
                        <>
                          <i className="fa-solid fa-magic-wand-sparkles"></i>
                          Generate AI Citation
                        </>
                      )}
                    </button>
                  )}
                  <p className="text-[10px] text-indigo-200 uppercase font-bold tracking-widest opacity-60">
                    Results updated 1 minute ago
                  </p>
                </div>
              </>
            ) : (
              <div className="py-12 opacity-50">
                <i className="fa-solid fa-crown text-6xl mb-4"></i>
                <p>Waiting for the first vote...</p>
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border">
            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
              <i className="fa-solid fa-circle-info text-indigo-500"></i>
              How it works
            </h3>
            <ul className="space-y-3 text-xs text-slate-500 font-medium">
              <li className="flex gap-2">
                <i className="fa-solid fa-check text-green-500 mt-0.5"></i>
                Voting closes on the last Friday of every month.
              </li>
              <li className="flex gap-2">
                <i className="fa-solid fa-check text-green-500 mt-0.5"></i>
                Winners receive $200 Amazon vouchers.
              </li>
              <li className="flex gap-2">
                <i className="fa-solid fa-check text-green-500 mt-0.5"></i>
                Employees can vote in all 5 categories.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;
