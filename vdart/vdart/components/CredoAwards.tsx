import React from 'react';
import { REWARDS } from '../constants';

interface CredoAwardsProps {
  setActiveTab: (tab: any) => void;
}

const CredoAwards: React.FC<CredoAwardsProps> = ({ setActiveTab }) => {
  const credoRewards = REWARDS.filter(r => r.id.startsWith('credo-'));

  const handleOpenVoting = (rewardId: string) => {
    try {
      localStorage.setItem('vdart_prefill_reward', rewardId);
    } catch {}
    setActiveTab('voting');
  };

  if (credoRewards.length === 0) return null;

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold">Credo Awards</h3>
        <p className="text-sm text-slate-400">10 categories honoring our values</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
        {credoRewards.map(r => (
          <div key={r.id} className="p-4 rounded-2xl border hover:shadow-md transition-colors flex flex-col items-center text-center">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 ${r.color}`}>
              <i className={r.icon}></i>
            </div>
            <p className="text-xs font-bold mb-1 truncate">{r.title}</p>
            <p className="text-[11px] text-slate-400 mb-3 truncate">{r.description}</p>
            <button
              onClick={() => handleOpenVoting(r.id)}
              className="text-indigo-600 text-xs font-bold mt-auto"
            >
              Vote for this award
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CredoAwards;
