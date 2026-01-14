
import React, { useState } from 'react';
import { User } from '../types';
import { api } from '../services/api';

interface LoginProps {
  onLogin: (user: User) => void;
}

interface ValidationErrors {
  username?: string;
  password?: string;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const validateForm = (): boolean => {
    const errors: ValidationErrors = {};

    // Validate username
    if (!username.trim()) {
      errors.username = 'Username is required';
    } else if (username.trim().length < 2) {
      errors.username = 'Username must be at least 2 characters';
    } else if (username.trim().length > 50) {
      errors.username = 'Username must not exceed 50 characters';
    }

    // Validate password
    if (!password) {
      errors.password = 'Password is required';
    } else if (password.length < 1) {
      errors.password = 'Invalid password';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const user = await api.login(username.trim(), password);
      onLogin(user);
    } catch (err: any) {
      setError(err.message || 'Invalid username or password. Please check your credentials.');
      setLoading(false);
    }
  };

  const handleUsernameChange = (value: string) => {
    setUsername(value);
    if (validationErrors.username) {
      setValidationErrors({ ...validationErrors, username: undefined });
    }
  };

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    if (validationErrors.password) {
      setValidationErrors({ ...validationErrors, password: undefined });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200">
        <div className="bg-indigo-600 p-10 text-center text-white relative">
          <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
            <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
              <path d="M0 100 C 20 0 50 0 100 100 Z" fill="white" />
            </svg>
          </div>
          <div className="w-20 h-20 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-6 backdrop-blur-md border border-white/30 rotate-3">
            <img 
              src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAATYAAACiCAMAAAD84hF6AAAAwFBMVEX///8AAAAAULkATLhVhMnKysqgoKDm5uaGhoZTU1PPz8+8vLz19fX4+Pg1NTX///3c3NwQEBAARrZFRUUASbdOTk4ATrmYmJhubm4lJSXg4ODW1tZ6enqnp6fs7OwAU7mfuuIeHh5hYWGFhYWmpqY9PT0xMTFfX1/T4fGUsNwuaMFzltO3yujr8fkVWrtBdcbN3vO/0+qEpNd6nda7z+tmjtAqZL89cMRSf8uXtN4AN7Stw+cVXr4APbMAP7Pu9fs725vpAAAEV0lEQVR4nO3ZaXOiShQGYJC4g2CLSxTcYuI2msRl4oxG/v+/mtPdoBiNmqp7CxPe5xOgseCt7j6niaIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPxnTDPqO/h+BsNB1LfwLa3YaPxrwo8w6K5nelPbZq3n4YuJ3K5nKq8skahojE2Xaz7oTCx1VzFnlBup2Fs2mr16GHTXMZ5tkVsrUamwbeKuzYsEsrtoMK0k9mi+juYLD7ld1Gbh3PigY63Vn4Gn8FGH/D5jLu3ERxqzg84EPjH5rR3lRuWVOpPV8HXCqyvG3Anmwq4c5yaiY/Zm2cZO4hOz42m6W+lslnibLybo6Y6YxvOJaRrKzranVCSMqO/z5gw0WzuHtmBM+z3+NcCIO7C+O2u5vNto7O90iBH3BZP1eMpa8wGG2tW89Xjz/q4tF2h+r8AXMdNbzN7Y9r2yWntR38934b0MV60tY5U3/goYpeASCsgbtJcbxmzaYs1eENgFMqDBejzSmEZbhM341VPwGukS05ws5m8JRnstzW7dYSt/pSHtB2i/UGHac3tiYkG7jinehWjb0RAd2heYysLeTucvhoKR9iVme+EhsC8z0aEBwM+XJvuzJp0ZipH26Xp0N3bbyqqq7nPL0pmlJNXAfbZqRXhzt6tK4bjBSbOoqh0lFBtXvfALyZrjNP/nu7w5OQqmFpzwvJyPsV3KLSVGaMwY9/TUwUmGjvN+enXLsnIun8Nq4+wvxDI2pRbKpUTHuowtE/rYOfsD8YzNpadOycM0LW0l5TC2NC8MoqCmc3nXdZPyH1t6s8nXMyNpidgaihGzf3jV6amz8jDvL2Th2JS+GExGt+OvdEWx1GV5wOmHjtoTsRWLRfUhktuPTEHOTOL48/UgNrne6aESwccmxVbgX6cqnPIvn5/KPw7PJckPjEe/OhzE1qOTnqJ01M5TqVzmBUQ1ZIOnxjq2XUhW0IscxObP3GC/0JUFQMZ277hNHlsxWa/XY9a7GfT8j/zADTrfo9gy+2/n5djksXVleeCxxSwyoe/vr3ivIZ7/1GgLn+bl2ubXTh5bWomfnkxCf/JH3enYDMutOrV+YR+bP2/jGltdrueNXVhHJYGmbr60L6WITaCWrCA39aKiHsb2IHKS29TiY7+E2AKOqI79Xf92EBvPqS4+rKZ1Q7QbiE3gy5er05jryvNwbLwreTIU6tfK4hyx7fAtQC0p21ouHFtfLHw8U9nOnowthlt5jiZiobZ/+l1suiwElni9JKts7yg2V16JoaqskEEn9uE1JU+Qt7d9N+U8HVdS8e1StnDpLfDP05D5BO8wDmMTV/PhK4exGfHckxKjGMQhhGK7r+XktYw8L/rtbpkKRbBN9SPtRnHn0bJyXJCDnvM10vuVj1Yv85DKN+mzpC7+YP+qvJ5yahk3nmUBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOCW/ANU9UgervVASQAAAABJRU5ErkJggg=="
              alt="VDart Logo" 
              className="w-full h-full object-cover" 
            />
          </div>
          <h1 className="text-3xl font-black tracking-tight">VDart</h1>
          <p className="text-indigo-100 mt-2 font-medium opacity-80">Employee Recognition Rewards</p>
        </div>
      
        <div className="p-10">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Username Field */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 ml-1">
                <i className="fa-solid fa-user mr-1.5"></i>
                Username
              </label>
              <div className="relative">
                <i className="fa-solid fa-user absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => handleUsernameChange(e.target.value)}
                  onBlur={() => validateForm()}
                  className={`w-full pl-12 pr-4 py-4 bg-slate-50 border-2 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-800 placeholder:text-slate-400 ${
                    validationErrors.username ? 'border-red-300 bg-red-50' : 'border-slate-200'
                  }`}
                  placeholder="Enter username"
                  disabled={loading}
                />
                {validationErrors.username && (
                  <i className="fa-solid fa-circle-exclamation absolute right-4 top-1/2 -translate-y-1/2 text-red-500"></i>
                )}
              </div>
              {validationErrors.username && (
                <p className="text-xs text-red-500 mt-2 ml-1 font-medium flex items-center gap-1.5">
                  <i className="fa-solid fa-triangle-exclamation"></i>
                  {validationErrors.username}
                </p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 ml-1">
                <i className="fa-solid fa-lock mr-1.5"></i>
                Password
              </label>
              <div className="relative">
                <i className="fa-solid fa-lock absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => handlePasswordChange(e.target.value)}
                  onBlur={() => validateForm()}
                  className={`w-full pl-12 pr-12 py-4 bg-slate-50 border-2 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-800 placeholder:text-slate-400 ${
                    validationErrors.password ? 'border-red-300 bg-red-50' : 'border-slate-200'
                  }`}
                  placeholder="Enter password"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                  disabled={loading}
                >
                  <i className={`fa-solid fa-eye${showPassword ? '' : '-slash'}`}></i>
                </button>
              </div>
              {validationErrors.password && (
                <p className="text-xs text-red-500 mt-2 ml-1 font-medium flex items-center gap-1.5">
                  <i className="fa-solid fa-triangle-exclamation"></i>
                  {validationErrors.password}
                </p>
              )}
            </div>

            {/* Error Alert */}
            {error && (
              <div className="p-4 bg-red-50 border-2 border-red-200 rounded-2xl animate-pulse" role="alert">
                <p className="text-sm text-red-700 font-semibold flex items-center gap-2">
                  <i className="fa-solid fa-circle-exclamation"></i>
                  {error}
                </p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || Object.keys(validationErrors).length > 0}
              className="w-full bg-gradient-to-r from-indigo-600 to-indigo-700 text-white py-4 rounded-2xl font-bold shadow-xl shadow-indigo-200 hover:shadow-indigo-300 hover:from-indigo-700 hover:to-indigo-800 active:scale-[0.98] transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-indigo-200"
            >
              {loading ? (
                <>
                  <i className="fa-solid fa-circle-notch fa-spin"></i>
                  <span>Authenticating...</span>
                </>
              ) : (
                <>
                  <i className="fa-solid fa-right-to-bracket"></i>
                  <span>Sign In</span>
                </>
              )}
            </button>
          </form>

          {/* Demo Credentials Info */}
          <div className="mt-8 pt-6 border-t border-slate-200">
            <p className="text-xs text-slate-500 text-center font-medium mb-3">Demo Credentials</p>
            <div className="space-y-2">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
                <p className="text-slate-600"><span className="font-semibold">Admin:</span> admin / password</p>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
                <p className="text-slate-600"><span className="font-semibold">Employee:</span> john_doe / password</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
