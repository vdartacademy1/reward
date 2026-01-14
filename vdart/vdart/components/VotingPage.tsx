
import React, { useState, useEffect } from 'react';
import { User, Vote, Reward, Team } from '../types';
import { USERS, REWARDS, TEAMS } from '../constants';
import { api } from '../services/api';
import { calculateWorkingExperienceMonths, getVotingEligibility, getCredoNomineeEligibility } from '../utils';

interface VotingPageProps {
  currentUser: User;
  votes: Vote[];
  onVote: (vote: Omit<Vote, 'id' | 'timestamp'>) => void;
}

interface VotingState {
  selectedReward: Reward | null;
  selectedNominee: User | Team | null;
  searchQuery: string;
  comment: string;
  isSubmitting: boolean;
  error: string;
  success: string;
}

const VotingPage: React.FC<VotingPageProps> = ({ currentUser, votes, onVote }) => {
  const [state, setState] = useState<VotingState>({
    selectedReward: null,
    selectedNominee: null,
    searchQuery: '',
    comment: '',
    isSubmitting: false,
    error: '',
    success: ''
  });

  // If navigated from a Credo section, a prefill key may be present in localStorage
  useEffect(() => {
    try {
      const prefill = localStorage.getItem('vdart_prefill_reward');
      if (prefill) {
        const reward = REWARDS.find(r => r.id === prefill);
        if (reward) {
          setState(prev => ({ ...prev, selectedReward: reward }));
        }
        localStorage.removeItem('vdart_prefill_reward');
      }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Filter candidates:
  // 1. Cannot vote for yourself.
  // 2. Must match search query.
  // For Credo awards: must have 3+ months service and not won this award before
  const candidates = USERS.filter(u => {
    const basicMatch = u.id !== currentUser.id && 
      (u.name.toLowerCase().includes(state.searchQuery.toLowerCase()) || 
       u.username.toLowerCase().includes(state.searchQuery.toLowerCase()));

    if (!basicMatch) return false;

    // If Team Award (r3) is selected, individual users are not shown (teams are shown instead)
    if (state.selectedReward && state.selectedReward.id === 'r3') {
      return false;
    }

    // For Credo awards: check eligibility (3+ months and not already won)
    if (state.selectedReward && state.selectedReward.id.startsWith('credo-')) {
      const eligibility = getCredoNomineeEligibility(u, state.selectedReward.id, votes);
      return eligibility.eligible;
    }

    // If Star Performer (r1) or Rising Star (r5) is selected, nominees must be Managers only
    if (state.selectedReward && (state.selectedReward.id === 'r1' || state.selectedReward.id === 'r5')) {
      return u.role === 'Manager';
    }

    return true;
  }).slice(0, 15);

  // Helper to get ineligibility reason for display
  const getNomineeIneligibilityReason = (u: User): string | null => {
    if (!state.selectedReward || !state.selectedReward.id.startsWith('credo-')) {
      return null;
    }
    const eligibility = getCredoNomineeEligibility(u, state.selectedReward.id, votes);
    return eligibility.eligible ? null : eligibility.reason;
  };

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
    // For Star Performer (r1) and Rising Star (r5): Managers and C-levels may vote
    if (rewardId === 'r1' || rewardId === 'r5') {
      return (
        currentUser.role === 'Manager' ||
        currentUser.role === 'CEO' ||
        currentUser.role === 'CFO' ||
        currentUser.role === 'CHO'
      );
    }

    // For Team Award (r3): only C-levels may vote
    if (rewardId === 'r3') {
      return (
        currentUser.role === 'CEO' ||
        currentUser.role === 'CFO' ||
        currentUser.role === 'CHO'
      );
    }

    // For Credo awards: everyone except HR may vote
    if (rewardId.startsWith('credo-')) {
      return currentUser.role !== 'HR';
    }

    // Other rewards: everyone except HR (handled above) may vote
    return true;
  };

  const handleCastVote = async () => {
    if (!state.selectedReward || !state.selectedNominee) {
      setState(prev => ({ ...prev, error: 'Please select both an award and a nominee' }));
      return;
    }

    // Permission check: ensure current user is allowed to vote for this reward
    if (!isVoterAllowedForReward(state.selectedReward.id)) {
      setState(prev => ({ 
        ...prev, 
        error: 'You are not allowed to vote for this category. HR can only view votes.' 
      }));
      return;
    }
    
    // Check if already voted for this reward in this cycle
    const alreadyVoted = votes.some(v => v.voterId === currentUser.id && v.rewardId === state.selectedReward!.id);
    if (alreadyVoted) {
      setState(prev => ({ 
        ...prev, 
        error: `You have already cast your vote for the ${state.selectedReward.title} category!` 
      }));
      return;
    }

    // Validate comment length
    if (state.comment && state.comment.length > 500) {
      setState(prev => ({ 
        ...prev, 
        error: 'Comment must not exceed 500 characters' 
      }));
      return;
    }

    setState(prev => ({ ...prev, isSubmitting: true, error: '', success: '' }));

    try {
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate network delay
      
      onVote({
        voterId: currentUser.id,
        nomineeId: state.selectedNominee.id,
        rewardId: state.selectedReward.id,
        comment: state.comment,
      });

      // Reset UI
      setState(prev => ({
        ...prev,
        selectedNominee: null,
        comment: '',
        isSubmitting: false,
        success: `Success! Your vote for ${state.selectedNominee.name} has been recorded.`
      }));

      // Clear success message after 3 seconds
      setTimeout(() => {
        setState(prev => ({ ...prev, success: '' }));
      }, 3000);
    } catch (err: any) {
      setState(prev => ({
        ...prev,
        isSubmitting: false,
        error: err.message || 'Failed to submit vote. Please try again.'
      }));
    }
  };

  const getVoteForReward = (rewardId: string) => {
    return votes.find(v => v.voterId === currentUser.id && v.rewardId === rewardId);
  };

  const renderRewardButton = (reward: Reward) => {
    const vote = getVoteForReward(reward.id);
    const isSelected = state.selectedReward?.id === reward.id;
    const voterAllowed = isVoterAllowedForReward(reward.id);
    
    return (
      <button
        key={reward.id}
        onClick={() => {
          if (!voterAllowed) {
            setState(prev => ({
              ...prev,
              error: 'You are not allowed to vote for this category. HR can only view votes.'
            }));
            return;
          }

          setState(prev => ({ ...prev, selectedReward: reward, selectedNominee: null, error: '' }));
        }}
        className={`relative p-4 rounded-2xl border text-center transition-all ${
          isSelected 
            ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg ring-2 ring-indigo-400 ring-offset-2' 
            : vote 
              ? 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed'
              : (!voterAllowed ? 'bg-white border-slate-100 text-slate-400 opacity-60 cursor-not-allowed' : 'bg-white border-slate-100 text-slate-600 hover:border-indigo-200 hover:shadow-md hover:scale-105')
        }`}
        title={!voterAllowed ? 'You are not allowed to vote for this award' : undefined}
      >
        <div className={`w-10 h-10 mx-auto rounded-full flex items-center justify-center mb-2 text-lg ${
          isSelected ? 'bg-white/20' : vote ? 'bg-slate-200' : reward.color
        }`}>
          <i className={reward.icon}></i>
        </div>
        <p className="text-xs font-bold truncate">{reward.title}</p>
        {vote && (
          <div className="absolute -top-2 -right-2 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center text-[10px] text-white shadow-lg">
            <i className="fa-solid fa-check"></i>
          </div>
        )}
      </button>
    );
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fadeIn">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-slate-800 flex items-center justify-center gap-2">
          <i className="fa-solid fa-trophy text-amber-500"></i>
          Credo Awards Voting
          <i className="fa-solid fa-trophy text-amber-500"></i>
        </h1>
        <p className="text-slate-500 max-w-2xl mx-auto">Vote for the 10 award categories that honor our company values and ethics. Your feedback helps us recognize outstanding contributions.</p>
      </div>

      {/* Eligibility Status */}
      {(() => {
        const months = currentUser.joinDate ? calculateWorkingExperienceMonths(currentUser.joinDate) : 0;
        const eligibility = getVotingEligibility(months);
        
        return (
          <div className={`rounded-2xl p-4 border-2 ${
            eligibility.canVote 
              ? eligibility.tier === 'professional' 
                ? 'bg-purple-50 border-purple-300' 
                : 'bg-green-50 border-green-300'
              : 'bg-amber-50 border-amber-300'
          }`}>
            <div className="flex items-center gap-2">
              {eligibility.canVote ? (
                <i className="fa-solid fa-circle-check text-green-600 text-lg"></i>
              ) : (
                <i className="fa-solid fa-circle-info text-amber-600 text-lg"></i>
              )}
              <p className={`text-sm font-semibold ${
                eligibility.canVote 
                  ? eligibility.tier === 'professional'
                    ? 'text-purple-700'
                    : 'text-green-700'
                  : 'text-amber-700'
              }`}>
                {eligibility.message}
              </p>
            </div>
          </div>
        );
      })()}

      {/* Global Error Alert */}
      {state.error && (
        <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-4 animate-pulse" role="alert">
          <p className="text-sm text-red-700 font-semibold flex items-center gap-2">
            <i className="fa-solid fa-circle-exclamation"></i>
            {state.error}
          </p>
        </div>
      )}

      {/* Global Success Alert */}
      {state.success && (
        <div className="bg-green-50 border-2 border-green-200 rounded-2xl p-4 animate-pulse" role="status">
          <p className="text-sm text-green-700 font-semibold flex items-center gap-2">
            <i className="fa-solid fa-circle-check"></i>
            {state.success}
          </p>
        </div>
      )}

      {/* Credo Awards Section */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        {REWARDS.filter(r => r.id.startsWith('credo-') && r.votable !== false).map(reward => 
          renderRewardButton(reward)
        )}
      </div>

      {state.selectedReward && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
          {/* Nominee Selection */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                  <span className="flex items-center justify-center w-7 h-7 bg-indigo-100 text-indigo-600 rounded-full text-xs font-bold">1</span>
                  Find Nominee
                </h2>
                <p className="text-[10px] text-amber-600 font-bold uppercase tracking-wider flex items-center gap-1.5 mt-2">
                  <i className="fa-solid fa-circle-info"></i>
                  Everyone can vote for Credo awards. HR can only view votes.
                </p>
              </div>
              <div className="relative flex-1 sm:flex-none">
                <i className="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
                <input 
                  type="text" 
                  placeholder="Search colleagues..."
                  className="pl-10 pr-4 py-2.5 bg-slate-50 rounded-full text-sm border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent focus:outline-none transition-all w-full"
                  value={state.searchQuery}
                  onChange={(e) => setState(prev => ({ ...prev, searchQuery: e.target.value, error: '' }))}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
              {(state.selectedReward.id === 'r3' ? teamCandidates.length === 0 : candidates.length === 0) ? (
                <div className="col-span-full py-12 text-center">
                  <i className="fa-solid fa-search text-4xl text-slate-200 mb-3"></i>
                  <p className="text-slate-400 text-sm font-medium">No eligible candidates found matching your criteria.</p>
                </div>
              ) : (
                (state.selectedReward.id === 'r3' ? (
                  teamCandidates.map(team => {
                    const isSelected = state.selectedNominee?.id === team.id;
                    return (
                      <button
                        key={team.id}
                        onClick={() => setState(prev => ({ ...prev, selectedNominee: team, error: '' }))}
                        className={`flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-all ${
                          isSelected 
                            ? 'bg-indigo-50 border-indigo-300 ring-2 ring-indigo-500 ring-offset-1' 
                            : 'bg-slate-50 border-slate-200 hover:border-indigo-200 hover:bg-white'
                        }`}
                      >
                        <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center text-green-600 font-bold border-2 border-green-200 flex-shrink-0">
                          T
                        </div>
                        <div className="flex-grow">
                          <p className="text-sm font-bold text-slate-800">{team.name}</p>
                          <div className="flex items-center justify-between">
                            <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Members: {team.employeeIds.length}</p>
                            <span className="text-[9px] bg-green-100 text-green-700 px-2 py-0.5 rounded-md font-bold">Team</span>
                          </div>
                        </div>
                      </button>
                    );
                  })
                ) : (
                  candidates.map(candidate => {
                    const isSelected = state.selectedNominee?.id === candidate.id;
                    const team = TEAMS.find(t => t.id === candidate.teamId);
                    
                    return (
                      <button
                        key={candidate.id}
                        onClick={() => setState(prev => ({ ...prev, selectedNominee: candidate, error: '' }))}
                        className={`flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-all ${
                          isSelected 
                            ? 'bg-indigo-50 border-indigo-300 ring-2 ring-indigo-500 ring-offset-1' 
                            : 'bg-slate-50 border-slate-200 hover:border-indigo-200 hover:bg-white'
                        }`}
                      >
                        <img src={candidate.avatar} className="w-12 h-12 rounded-full border-2 border-slate-200 flex-shrink-0" alt={candidate.name} />
                        <div className="flex-grow">
                          <p className="text-sm font-bold text-slate-800">{candidate.name}</p>
                          <div className="flex items-center justify-between">
                            <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider truncate max-w-[120px]">{team?.name}</p>
                            <span className="text-[9px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-bold">{candidate.role}</span>
                          </div>
                        </div>
                      </button>
                    );
                  })
                ))
              )}
            </div>
          </div>

          {/* Review & Submit */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex flex-col justify-between">
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <span className="flex items-center justify-center w-7 h-7 bg-indigo-100 text-indigo-600 rounded-full text-xs font-bold">2</span>
                Review & Submit
              </h2>
              
              {!state.selectedNominee ? (
                <div className="text-center py-20 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                  <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 text-slate-200 text-3xl border-2 border-slate-200">
                    <i className="fa-solid fa-user-plus"></i>
                  </div>
                  <p className="text-slate-400 font-medium px-4 leading-relaxed">
                    Please select a nominee from the list on the left to award the <span className="text-indigo-600 font-bold">{state.selectedReward.title}</span>.
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {('employeeIds' in (state.selectedNominee as any)) ? (
                    <div className="flex items-center gap-4 bg-gradient-to-br from-indigo-50 to-indigo-100/50 p-4 rounded-2xl border-2 border-indigo-200 shadow-sm">
                      <div className="w-16 h-16 bg-gradient-to-br from-green-100 to-green-200 rounded-full flex items-center justify-center text-green-600 font-bold text-xl border-2 border-green-300 flex-shrink-0 shadow-sm">
                        T
                      </div>
                      <div>
                        <p className="text-xs text-indigo-600 font-bold uppercase tracking-widest">Nominating For</p>
                        <p className="text-lg font-bold text-slate-800 mt-0.5">{state.selectedReward.title}</p>
                        <p className="text-sm text-slate-600 mt-1">Team: <span className="font-bold text-slate-800">{(state.selectedNominee as Team).name}</span></p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-4 bg-gradient-to-br from-indigo-50 to-indigo-100/50 p-4 rounded-2xl border-2 border-indigo-200 shadow-sm">
                      <img src={(state.selectedNominee as User).avatar} className="w-16 h-16 rounded-full border-2 border-white shadow-sm flex-shrink-0" alt={(state.selectedNominee as User).name} />
                      <div>
                        <p className="text-xs text-indigo-600 font-bold uppercase tracking-widest">Nominating For</p>
                        <p className="text-lg font-bold text-slate-800 mt-0.5">{state.selectedReward.title}</p>
                        <p className="text-sm text-slate-600 mt-1">Candidate: <span className="font-bold text-slate-800">{(state.selectedNominee as User).name}</span></p>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-1.5">
                      <i className="fa-solid fa-pen text-indigo-500"></i>
                      Why are you nominating them? (Optional)
                    </label>
                    <textarea 
                      className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl p-4 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none h-32 resize-none transition-all placeholder:text-slate-400"
                      placeholder="Share a short example of their leadership and performance..."
                      value={state.comment}
                      onChange={(e) => setState(prev => ({ ...prev, comment: e.target.value, error: '' }))}
                      maxLength={500}
                    />
                    <p className="text-[10px] text-slate-400 mt-2 text-right font-medium">
                      {state.comment.length}/500 characters
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-6 space-y-3">
              <button
                onClick={handleCastVote}
                disabled={!state.selectedNominee || !state.selectedReward || (state.selectedReward && !isVoterAllowedForReward(state.selectedReward.id)) || state.isSubmitting}
                className="w-full bg-gradient-to-r from-indigo-600 to-indigo-700 text-white py-4 rounded-2xl font-bold shadow-lg shadow-indigo-200 hover:from-indigo-700 hover:to-indigo-800 hover:shadow-indigo-300 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:from-slate-300 disabled:to-slate-300 disabled:shadow-none disabled:cursor-not-allowed"
              >
                {state.isSubmitting ? (
                  <>
                    <i className="fa-solid fa-circle-notch fa-spin"></i>
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-paper-plane"></i>
                    <span>Submit Nomination</span>
                  </>
                )}
              </button>
              <p className="text-[10px] text-center text-slate-400 uppercase tracking-tighter font-medium">
                You can only vote once per category per month.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VotingPage;
