
import React, { useState, useEffect, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { User, Vote } from './types';
import { api } from './services/api';

// Components
import Login from './components/Login';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import VotingPage from './components/VotingPage';
import AnnualVoting from './components/AnnualVoting';
import Leaderboard from './components/Leaderboard';
import Profile from './components/Profile';
import SuperAdminDashboard from './components/SuperAdminDashboard';
import PostLoginSplash from './components/PostLoginSplash';
import AnnualDashboard from './components/AnnualDashboard';
import MonthlyAwardsPage from './components/MonthlyAwardsPage';
import AnnualAwardsPage from './components/AnnualAwardsPage';
import WorkingExperience from './components/WorkingExperience';

// Loading and Error Components
const LoadingScreen = () => (
  <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
    <div className="space-y-4 text-center">
      <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto"></div>
      <p className="text-slate-600 font-medium">Initializing VDart Elite...</p>
      <p className="text-xs text-slate-400">Please wait while we prepare your workspace</p>
    </div>
  </div>
);

const ErrorBoundary: React.FC<{ children: React.ReactNode; error?: Error }> = ({ children, error }) => {
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="max-w-md text-center space-y-4 p-6">
          <i className="fa-solid fa-triangle-exclamation text-5xl text-red-500 block"></i>
          <h1 className="text-2xl font-bold text-slate-800">Something went wrong</h1>
          <p className="text-slate-600">{error.message || 'An unexpected error occurred'}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Reload Application
          </button>
        </div>
      </div>
    );
  }
  return <>{children}</>;
};

const MainLayout: React.FC<{
  currentUser: User;
  votes: Vote[];
  activeTab: string;
  onTabChange: (tab: string) => void;
  onLogout: () => void;
  onVote: (vote: Omit<Vote, 'id' | 'timestamp'>) => void;
  isSyncing: boolean;
}> = ({ currentUser, votes, activeTab, onTabChange, onLogout, onVote, isSyncing }) => (
  <div className="min-h-screen bg-slate-50 flex flex-col">
    <Navbar
      currentUser={currentUser}
      onLogout={onLogout}
      activeTab={activeTab}
      setActiveTab={onTabChange}
    />

    <main className="flex-grow container mx-auto px-4 py-8">
      <Suspense fallback={<LoadingScreen />}>
        {activeTab === 'dashboard' && (
          <Dashboard
            currentUser={currentUser}
            votes={votes}
            setActiveTab={onTabChange}
          />
        )}
        {activeTab === 'annual' && (
          <AnnualDashboard
            currentUser={currentUser}
            votes={votes}
            setActiveTab={onTabChange}
          />
        )}
        {activeTab === 'voting' && (
          <VotingPage
            currentUser={currentUser}
            votes={votes}
            onVote={onVote}
          />
        )}
        {activeTab === 'annual-voting' && (
          <AnnualVoting
            currentUser={currentUser}
            votes={votes}
            onVote={onVote}
          />
        )}
        {activeTab === 'leaderboard' && (
          <Leaderboard votes={votes} />
        )}
        {activeTab === 'profile' && (
          <Profile user={currentUser} votes={votes} />
        )}
        {activeTab === 'superadmin' && (
          <SuperAdminDashboard />
        )}
      </Suspense>
    </main>

    <footer className="bg-white border-t border-slate-200 py-6 mt-12">
      <div className="container mx-auto px-4 text-center text-slate-500 text-sm">
        <p>&copy; {new Date().getFullYear()} VDart Software Company • Employee Recognition & Engagement Platform</p>
        <p className="text-xs text-slate-400 mt-2">Version 1.0 • All rights reserved</p>
      </div>
    </footer>

    <style>{`
      @keyframes loading {
        0% { transform: translateX(-100%); }
        100% { transform: translateX(300%); }
      }
      .animate-fadeIn {
        animation: fadeIn 0.4s ease-out;
      }
      @keyframes fadeIn {
        from { opacity: 0; transform: translateY(10px); }
        to { opacity: 1; transform: translateY(0); }
      }
    `}</style>
  </div>
);

// Main App Component
const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [votes, setVotes] = useState<Vote[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'voting' | 'annual-voting' | 'leaderboard' | 'profile' | 'superadmin' | 'annual'>('dashboard');
  const [showPostLoginSplash, setShowPostLoginSplash] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  // Initialize Application
  useEffect(() => {
    const initializeApp = async () => {
      try {
        const [user, initialVotes] = await Promise.all([
          api.getCurrentUser(),
          api.getVotes()
        ]);
        setCurrentUser(user);
        setVotes(initialVotes);
        setError(null);
      } catch (err) {
        const error = err instanceof Error ? err : new Error('Failed to initialize application');
        setError(error);
        console.error('Application initialization failed:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeApp();
  }, []);

  // Handle Login
  const handleLogin = async (user: User) => {
    try {
      setIsSyncing(true);
      setCurrentUser(user);
      const freshVotes = await api.getVotes();
      setVotes(freshVotes);
      setShowPostLoginSplash(true);
      setError(null);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Login failed');
      setError(error);
      setCurrentUser(null);
    } finally {
      setIsSyncing(false);
    }
  };

  // Handle Logout
  const handleLogout = async () => {
    try {
      await api.logout();
      setCurrentUser(null);
      setVotes([]);
      setActiveTab('dashboard');
      setShowPostLoginSplash(false);
      setError(null);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Logout failed');
      setError(error);
    }
  };

  // Handle Vote Submission
  const handleVote = async (newVoteData: Omit<Vote, 'id' | 'timestamp'>) => {
    try {
      setIsSyncing(true);
      const savedVote = await api.submitVote(newVoteData);
      setVotes(prev => [...prev, savedVote]);
      setError(null);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to submit vote');
      setError(error);
      alert(error.message);
    } finally {
      setIsSyncing(false);
    }
  };

  // Loading State
  if (isLoading) {
    return <LoadingScreen />;
  }

  // Error State
  if (error && !currentUser) {
    return (
      <ErrorBoundary error={error}>
        <div className="min-h-screen" />
      </ErrorBoundary>
    );
  }

  // Not Authenticated
  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  // Post Login Splash
  if (showPostLoginSplash) {
    return (
      <PostLoginSplash
        user={currentUser}
        onChoose={(mode: 'monthly' | 'annual') => {
          setShowPostLoginSplash(false);
          if (mode === 'monthly') window.location.href = '/monthly-awards';
          if (mode === 'annual') window.location.href = '/annual-awards';
        }}
      />
    );
  }

  // Render Router
  return (
    <ErrorBoundary error={error}>
      <Router>
        <Routes>
          {/* Dedicated Award Pages */}
          <Route path="/monthly-awards" element={
            <MonthlyAwardsPage
              currentUser={currentUser}
              votes={votes}
              onVote={handleVote}
              onNavigate={() => window.location.href = '/'}
            />
          } />

          <Route path="/annual-awards" element={
            <AnnualAwardsPage
              currentUser={currentUser}
              votes={votes}
              onVote={handleVote}
              onNavigate={() => window.location.href = '/'}
            />
          } />

            <Route path="/working-experience" element={<WorkingExperience />} />

          {/* Main Dashboard Routes */}
          <Route path="/" element={
            <MainLayout
              currentUser={currentUser}
              votes={votes}
              activeTab={activeTab}
              onTabChange={setActiveTab}
              onLogout={handleLogout}
              onVote={handleVote}
              isSyncing={isSyncing}
            />
          } />

          {/* Fallback Route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </ErrorBoundary>
  );
};

export default App;
