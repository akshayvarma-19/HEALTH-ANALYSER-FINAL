import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { validatePortalLogin, PortalRole } from '../../data/authCredentials';
import { useMindBridge } from '../../context/MindBridgeContext';
import { apiClient } from '../../api/client';
import { Shield, Eye, EyeOff, ArrowLeft, Lock, User, Loader2, KeyRound } from 'lucide-react';

interface PortalLoginFormProps {
  role: PortalRole;
  title: string;
  subtitle: string;
  redirectPath: string;
  badgeColor?: string;
}

export const PortalLoginForm: React.FC<PortalLoginFormProps> = ({
  role,
  title,
  subtitle,
  redirectPath
}) => {
  const navigate = useNavigate();
  const { login } = useMindBridge();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!username.trim() || !password.trim()) {
      setErrorMsg('Invalid username or password.');
      return;
    }

    setIsLoading(true);

    try {
      // 1. Try Live Express Backend API
      const authData = await apiClient.login(role, username, password);
      setIsLoading(false);

      if (authData && authData.user) {
        login(role, authData.user);
        navigate(redirectPath);
        return;
      }
    } catch (err: any) {
      console.warn('Backend API login failed or offline, checking local credentials:', err?.message);
    }

    // 2. Fallback local validation if backend service is connecting
    const result = validatePortalLogin(role, username, password);
    setIsLoading(false);

    if (result.success && result.user) {
      login(role, result.user);
      navigate(redirectPath);
    } else {
      setErrorMsg('Invalid username or password.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        {/* Back to Home Button */}
        <div className="mb-6 flex justify-between items-center px-4 sm:px-0">
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-indigo-600 transition-colors focus:outline-none"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </button>
        </div>

        {/* Brand Header */}
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="bg-indigo-600 text-white p-3 rounded-2xl shadow-md flex items-center justify-center">
            <Shield className="h-7 w-7" />
          </div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight">
            MindBridge<span className="text-indigo-600">.ai</span>
          </h1>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-1">{title}</h2>
          <p className="text-xs text-slate-500 max-w-xs">{subtitle}</p>
        </div>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-xl border border-slate-200 rounded-2xl sm:px-10">
          <form className="space-y-5" onSubmit={handleSubmit}>
            {/* Error Banner */}
            {errorMsg && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-bold rounded-xl animate-in fade-in duration-200">
                {errorMsg}
              </div>
            )}

            {/* Username Input */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Username</label>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <User className="h-4 w-4" />
                </div>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your username"
                  className="block w-full pl-9 pr-3 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-medium text-slate-900"
                />
              </div>
            </div>

            {/* Password Input */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Password</label>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="block w-full pl-9 pr-10 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-medium text-slate-900"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 cursor-pointer text-slate-600 font-medium">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-slate-300 rounded"
                />
                <span>Remember me</span>
              </label>

              <button
                type="button"
                onClick={() => setShowForgotPassword(true)}
                className="font-bold text-indigo-600 hover:text-indigo-800 focus:outline-none"
              >
                Forgot Password?
              </button>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-xl shadow-md text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all disabled:opacity-60 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Validating Credentials...</span>
                </>
              ) : (
                <span>Login to Portal</span>
              )}
            </button>
          </form>

          {/* Create Account Link */}
          <div className="mt-6 border-t border-slate-100 pt-4 text-center space-y-2">
            <p className="text-xs text-slate-600 font-medium">
              Don't have an account?{' '}
              <button
                type="button"
                onClick={() => navigate(`/register?role=${role}`)}
                className="font-bold text-indigo-600 hover:text-indigo-800 focus:outline-none"
              >
                Create Account
              </button>
            </p>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal (UI only) */}
      {showForgotPassword && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-sm w-full p-6 space-y-4 text-slate-800 relative shadow-2xl">
            <div className="flex items-center gap-2.5 text-indigo-600 font-bold">
              <KeyRound className="h-5 w-5" />
              <span>Password Recovery</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Password reset links are sent to your registered campus administration email. Please contact your campus IT desk or counselor administration for access recovery.
            </p>
            <button
              onClick={() => setShowForgotPassword(false)}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl focus:outline-none"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
export default PortalLoginForm;
