
import React from 'react';
import { User } from '../types';

interface NavbarProps {
  currentUser: User;
  onLogout: () => void;
  activeTab: 'dashboard' | 'voting' | 'annual-voting' | 'leaderboard' | 'profile' | 'superadmin' | 'annual';
  setActiveTab: (tab: 'dashboard' | 'voting' | 'annual-voting' | 'leaderboard' | 'profile' | 'superadmin' | 'annual') => void;
}

const Navbar: React.FC<NavbarProps> = ({ currentUser, onLogout, activeTab, setActiveTab }) => {
  return (
    <nav className="bg-white border-b sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div 
          className="flex items-center gap-2 cursor-pointer" 
          onClick={() => setActiveTab('dashboard')}
        >
          <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
  <img
    src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAATYAAACiCAMAAAD84hF6AAAAwFBMVEX///8AAAAAULkATLhVhMnKysqgoKDm5uaGhoZTU1PPz8+8vLz19fX4+Pg1NTX///3c3NwQEBAARrZFRUUASbdOTk4ATrmYmJhubm4lJSXg4ODW1tZ6enqnp6fs7OwAU7mfuuIeHh5hYWGFhYWmpqY9PT0xMTFfX1/T4fGUsNwuaMFzltO3yujr8fkVWrtBdcbN3vO/0+qEpNd6nda7z+tmjtAqZL89cMRSf8uXtN4AN7Stw+cVXr4APbMAP7Pu9fs725vpAAAEV0lEQVR4nO3ZaXOiShQGYJC4g2CLSxTcYuI2msRl4oxG/v+/mtPdoBiNmqp7CxPe5xOgseCt7j6niaIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPxnTDPqO/h+BsNB1LfwLa3YaPxrwo8w6K5nelPbZq3n4YuJ3K5nKq8skahojE2Xaz7oTCx1VzFnlBup2Fs2mr16GHTXMZ5tkVsrUamwbeKuzYsEsrtoMK0k9mi+juYLD7ld1Gbh3PigY63Vn4Gn8FGH/D5jLu3ERxqzg84EPjH5rR3lRuWVOpPV8HXCqyvG3Anmwq4c5yaiY/Zm2cZO4hOz42m6W+lslnibLybo6Y6YxvOJaRrKzranVCSMqO/z5gw0WzuHtmBM+z3+NcCIO7C+O2u5vNto7O90iBH3BZP1eMpa8wGG2tW89Xjz/q4tF2h+r8AXMdNbzN7Y9r2yWntR38934b0MV60tY5U3/goYpeASCsgbtJcbxmzaYs1eENgFMqDBejzSmEZbhM341VPwGukS05ws5m8JRnstzW7dYSt/pSHtB2i/UGHac3tiYkG7jinehWjb0RAd2heYysLeTucvhoKR9iVme+EhsC8z0aEBwM+XJvuzJp0ZipH26Xp0N3bbyqqq7nPL0pmlJNXAfbZqRXhzt6tK4bjBSbOoqh0lFBtXvfALyZrjNP/nu7w5OQqmFpzwvJyPsV3KLSVGaMwY9/TUwUmGjvN+enXLsnIun8Nq4+wvxDI2pRbKpUTHuowtE/rYOfsD8YzNpadOycM0LW0l5TC2NC8MoqCmc3nXdZPyH1t6s8nXMyNpidgaihGzf3jV6amz8jDvL2Th2JS+GExGt+OvdEWx1GV5wOmHjtoTsRWLRfUhktuPTEHOTOL48/UgNrne6aESwccmxVbgX6cqnPIvn5/KPw7PJckPjEe/OhzE1qOTnqJ01M5TqVzmBUQ1ZIOnxjq2XUhW0IscxObP3GC/0JUFQMZ277hNHlsxWa/XY9a7GfT8j/zADTrfo9gy+2/n5djksXVleeCxxSwyoe/vr3ivIZ7/1GgLn+bl2ubXTh5bWomfnkxCf/JH3enYDMutOrV+YR+bP2/jGltdrueNXVhHJYGmbr60L6WITaCWrCA39aKiHsb2IHKS29TiY7+E2AKOqI79Xf92EBvPqS4+rKZ1Q7QbiE3gy5er05jryvNwbLwreTIU6tfK4hyx7fAtQC0p21ouHFtfLHw8U9nOnowthlt5jiZiobZ/+l1suiwElni9JKts7yg2V16JoaqskEEn9uE1JU+Qt7d9N+U8HVdS8e1StnDpLfDP05D5BO8wDmMTV/PhK4exGfHckxKjGMQhhGK7r+XktYw8L/rtbpkKRbBN9SPtRnHn0bJyXJCDnvM10vuVj1Yv85DKN+mzpC7+YP+qvJ5yahk3nmUBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOCW/ANU9UgervVASQAAAABJRU5ErkJggg=="
    alt="Logo"
    className="w-full h-full object-cover rounded-md"
  />
</div>

          <div className="hidden sm:block">
            <h1 className="font-bold text-slate-800 leading-tight">VDart</h1>
            <p className="text-[10px] text-indigo-600 font-bold tracking-widest uppercase">Reward and recognition</p>
          </div>
        </div>

        <div className="flex items-center gap-1 md:gap-4">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'dashboard' ? 'text-indigo-600 bg-indigo-50' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <i className="fa-solid fa-house md:mr-2"></i>
            <span className="hidden md:inline">Dashboard</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('voting')}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'voting' ? 'text-indigo-600 bg-indigo-50' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <i className="fa-solid fa-calendar-day md:mr-2"></i>
            <span className="hidden md:inline">Monthly</span>
          </button>

          <button 
            onClick={() => setActiveTab('annual-voting')}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'annual-voting' ? 'text-indigo-600 bg-indigo-50' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <i className="fa-solid fa-award md:mr-2"></i>
            <span className="hidden md:inline">Annual</span>
          </button>

          <button 
            onClick={() => setActiveTab('leaderboard')}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'leaderboard' ? 'text-indigo-600 bg-indigo-50' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <i className="fa-solid fa-ranking-star md:mr-2"></i>
            <span className="hidden md:inline">Leaderboard</span>
          </button>

          {currentUser.role === 'SuperAdmin' && (
            <button
              onClick={() => setActiveTab('superadmin')}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'superadmin' ? 'text-indigo-600 bg-indigo-50' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <i className="fa-solid fa-user-shield md:mr-2"></i>
              <span className="hidden md:inline">Admin</span>
            </button>
          )}

          <div className="h-6 w-[1px] bg-slate-200 mx-2"></div>

          <div className="flex items-center gap-3">
            <button 
              onClick={() => setActiveTab('profile')}
              className={`flex items-center gap-2 p-1 pl-3 pr-1 rounded-full transition-colors ${
                activeTab === 'profile' ? 'bg-indigo-50 border-indigo-200' : 'hover:bg-slate-50'
              } border`}
            >
              <div className="text-right hidden sm:block">
                <p className="text-xs font-bold text-slate-800 leading-none">{currentUser.name}</p>
                <p className="text-[10px] text-slate-500 leading-none mt-1">{currentUser.role}</p>
              </div>
              <img src={currentUser.avatar} alt={currentUser.name} className="w-8 h-8 rounded-full bg-slate-200" />
            </button>
            
            <button 
              onClick={onLogout}
              className="p-2 text-slate-400 hover:text-red-500 transition-colors"
              title="Logout"
            >
              <i className="fa-solid fa-right-from-bracket"></i>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
