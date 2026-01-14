
import React, { useState, useEffect } from 'react';
import { User, Vote, Reward, Team } from '../types';
import { USERS, REWARDS, TEAMS } from '../constants';

interface AnnualVotingProps {
  currentUser: User;
  votes: Vote[];
  onVote: (vote: Omit<Vote, 'id' | 'timestamp'>) => void;
}

const AnnualVoting: React.FC<AnnualVotingProps> = ({ currentUser, votes, onVote }) => {
  const [selectedReward, setSelectedReward] = useState<Reward | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [comment, setComment] = useState('');
  const [selectedNominee, setSelectedNominee] = useState<User | Team | null>(null);

  // If navigated from Dashboard, a prefill key may be present in localStorage
  useEffect(() => {
    try {
      const prefill = localStorage.getItem('vdart_prefill_reward');
      if (prefill) {
        const reward = REWARDS.find(r => r.id === prefill);
        if (reward) {
          setSelectedReward(reward);
        }
        localStorage.removeItem('vdart_prefill_reward');
      }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Filter candidates:
  // 1. Cannot vote for yourself.
  // 2. Must match search query.
  const candidates = USERS.filter(u => {
    const basicMatch = u.id !== currentUser.id && 
      (u.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
       u.username.toLowerCase().includes(searchQuery.toLowerCase()));

    if (!basicMatch) return false;

    // If Team Award (r3) is selected, individual users are not shown (teams are shown instead)
    if (selectedReward && selectedReward.id === 'r3') {
      return false;
    }

    // If Star Performer (r1) or Rising Star (r5) is selected, nominees must be Managers only
    if (selectedReward && (selectedReward.id === 'r1' || selectedReward.id === 'r5')) {
      return u.role === 'Manager';
    }

    return true;
  }).slice(0, 15);

  // Team candidates (for Team Award r3)
  const teamCandidates = TEAMS.filter(t => {
    return t != null; // keep all teams (Team 1..6)
  }).slice(0, 6);

  // Determine whether the current user is allowed to vote for a given reward
  const isVoterAllowedForReward = (rewardId: string) => {
    // HR can only view votes
    if (currentUser.role === 'HR') return false;

    // SuperAdmin can vote all awards
    if (currentUser.role === 'SuperAdmin') return true;

    // For Credo awards: everyone except HR may vote
    if (rewardId.startsWith('credo-')) {
      return currentUser.role !== 'HR';
    }

    // Other rewards: everyone except HR
    return true;
  };

  const handleCastVote = () => {
    if (!selectedReward || !selectedNominee) return;
    // Permission check: ensure current user is allowed to vote for this reward
    if (!isVoterAllowedForReward(selectedReward.id)) {
      alert('You are not allowed to vote for this category. HR can only view votes.');
      return;
    }
    
    // Check if already voted for this reward in this cycle
    const alreadyVoted = votes.some(v => v.voterId === currentUser.id && v.rewardId === selectedReward.id);
    if (alreadyVoted) {
      alert(`You have already cast your vote for the ${selectedReward.title} category!`);
      return;
    }

    onVote({
      voterId: currentUser.id,
      nomineeId: selectedNominee.id,
      rewardId: selectedReward.id,
      comment: comment,
    });

    // Reset UI
    setSelectedNominee(null);
    setComment('');
    alert(`Success! Your vote for ${selectedNominee.name} has been recorded.`);
  };

  const getVoteForReward = (rewardId: string) => {
    return votes.find(v => v.voterId === currentUser.id && v.rewardId === rewardId);
  };

  const renderRewardButton = (reward: Reward) => {
    const vote = getVoteForReward(reward.id);
    const isSelected = selectedReward?.id === reward.id;
    const voterAllowed = isVoterAllowedForReward(reward.id);
    
    return (
      <button
        key={reward.id}
        onClick={() => {
          if (!voterAllowed) {
            alert('You are not allowed to vote for this category. HR can only view votes.');
            return;
          }

          setSelectedReward(reward);
          setSelectedNominee(null);
        }}
        className={`relative p-4 rounded-2xl border text-center transition-all ${
          isSelected 
            ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg' 
            : vote 
              ? 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed'
              : (!voterAllowed ? 'bg-white border-slate-100 text-slate-400 opacity-60 cursor-not-allowed' : 'bg-white border-slate-100 text-slate-600 hover:border-indigo-200 hover:shadow-md')
        }`}
      >
        <div className={`w-10 h-10 mx-auto rounded-full flex items-center justify-center mb-2 ${
          isSelected ? 'bg-white/20' : vote ? 'bg-slate-200' : reward.color
        }`}>
          <i className={reward.icon}></i>
        </div>
        <p className="text-xs font-bold truncate">{reward.title}</p>
        {vote && (
          <div className="absolute -top-2 -right-2 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center text-[10px] text-white">
            <i className="fa-solid fa-check"></i>
          </div>
        )}
      </button>
    );
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fadeIn">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-slate-800">Annual Awards</h1>
        <p className="text-slate-500">Vote for this month's top performers: Rising Star, Star Performer, and Team Award.</p>
      </div>

      {/* Monthly Awards Section */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {REWARDS.filter(r => !r.id.startsWith('credo-') && r.votable !== false).map(reward => 
          renderRewardButton(reward)
        )}
      </div>

      {selectedReward && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
          <div className="bg-white rounded-2xl p-6 shadow-sm border space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-slate-800">1. Find Nominee</h2>
                <p className="text-[10px] text-amber-600 font-bold uppercase tracking-wider flex items-center gap-1 mt-1">
                  <i className="fa-solid fa-circle-info"></i>
                  Leadership-only voters: Managers and C-levels (CEO, CFO, CHO). HR can only view votes.
                </p>
              </div>
              <div className="relative">
                <i className="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></i>
                <input 
                  type="text" 
                  placeholder="Search colleagues..."
                  className="pl-10 pr-4 py-2 bg-slate-50 rounded-full text-sm border focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all w-full"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {candidates.length === 0 ? (
                <div className="col-span-full py-12 text-center">
                  <p className="text-slate-400 text-sm">No eligible candidates found matching your criteria.</p>
                </div>
              ) : (
                candidates.map(user => {
                  const isSelected = selectedNominee?.id === user.id;
                  return (
                    <button
                      key={user.id}
                      onClick={() => setSelectedNominee(user)}
                      className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                        isSelected 
                          ? 'bg-indigo-50 border-indigo-300 ring-2 ring-indigo-500' 
                          : 'bg-white border-slate-100 hover:border-slate-300'
                      }`}
                    >
                      <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold border border-slate-200">
                        {user.name.charAt(0)}
                      </div>
                      <div className="flex-grow">
                        <p className="text-sm font-bold text-slate-800">{user.name}</p>
                        <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">{user.role}</p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-800">2. Leave a Comment</h2>
              <textarea 
                placeholder="Why does this person deserve this award? (Optional)"
                className="w-full mt-3 p-4 bg-slate-50 border rounded-xl resize-none h-32 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-600 mb-3">Award Preview</h3>
              <div className="space-y-2">
                <div className={`flex items-center gap-3 p-3 rounded-lg ${selectedReward.color} bg-opacity-10`}>
                  <i className={`${selectedReward.icon} text-2xl`}></i>
                  <div>
                    <p className="font-bold text-slate-800">{selectedReward.title}</p>
                    <p className="text-xs text-slate-600">{selectedReward.description}</p>
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={handleCastVote}
              disabled={!selectedNominee || currentUser.role === 'HR'}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-bold py-3 rounded-xl transition-all"
            >
              Cast Vote
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnnualVoting;
