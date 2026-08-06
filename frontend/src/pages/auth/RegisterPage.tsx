import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { apiClient } from '../../api/client';
import {
  Shield,
  Eye,
  EyeOff,
  ArrowLeft,
  Lock,
  User,
  Phone,
  Building2,
  Stethoscope,
  Loader2,
  CheckCircle2,
  AlertCircle,
  UserPlus
} from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialRoleParam = (searchParams.get('role') || 'student') as 'student' | 'counselor' | 'institution';

  const [activeTab, setActiveTab] = useState<'student' | 'counselor' | 'institution'>(initialRoleParam);

  // Form State
  const [username, setUsername] = useState('');
  const [studentName, setStudentName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [counselorName, setCounselorName] = useState('');
  const [counselorId, setCounselorId] = useState('');
  const [institutionId, setInstitutionId] = useState('');
  const [username, setUsername] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Status State
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    // Validation
    if (!username.trim()) return setErrorMsg('Username is required.');
    if (activeTab === 'student') {
      if (!studentName.trim()) return setErrorMsg('Student Name is required.');
      if (!studentId.trim()) return setErrorMsg('Student ID is required.');
      if (!password.trim()) return setErrorMsg('Password is required.');
      if (!mobileNumber.trim()) return setErrorMsg('Mobile Number is required.');
    } else if (activeTab === 'counselor') {
      if (!counselorName.trim()) return setErrorMsg('Counselor Name is required.');
      if (!counselorId.trim()) return setErrorMsg('Counselor ID is required.');
      if (!password.trim()) return setErrorMsg('Password is required.');
      if (!mobileNumber.trim()) return setErrorMsg('Mobile Number is required.');
    } else if (activeTab === 'institution') {
      if (!institutionId.trim()) return setErrorMsg('Institution ID is required.');
      if (!password.trim()) return setErrorMsg('Password is required.');
    }

    setIsSubmitting(true);

    try {
      if (activeTab === 'student') {
        await apiClient.registerStudent({
          name: studentName.trim(),
          username: username.trim() || undefined,
          studentId: studentId.trim(),
          password: password.trim(),
          mobileNumber: mobileNumber.trim()
        });
      } else if (activeTab === 'counselor') {
        await apiClient.registerCounselor({
          counselorName: counselorName.trim(),
          username: username.trim() || undefined,
          counselorId: counselorId.trim(),
          password: password.trim(),
          mobileNumber: mobileNumber.trim()
        });
      } else if (activeTab === 'institution') {
        await apiClient.registerInstitution({
          username: username.trim() || undefined,
          institutionId: institutionId.trim(),
          password: password.trim()
        });
      }

      setIsSubmitting(false);
      setSuccessMsg('Account created successfully! Redirecting to sign in...');

      setTimeout(() => {
        const loginPath = activeTab === 'student' ? '/student/login' : activeTab === 'counselor' ? '/counselor/login' : '/institution/login';
        navigate(loginPath, { state: { message: 'Registration successful! Please log in with your credentials.' } });
      }, 1500);

    } catch (err: any) {
      setIsSubmitting(false);
      setErrorMsg(err.message || 'Failed to create account. Please try again.');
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
            <UserPlus className="h-7 w-7" />
          </div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight">
            MindBridge<span className="text-indigo-600">.ai</span>
          </h1>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-1">Create Account</h2>
          <p className="text-xs text-slate-500 max-w-xs">Register to access your dedicated portal dashboard</p>
        </div>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-xl border border-slate-200 rounded-2xl sm:px-10">
          
          {/* Role Tabs */}
          <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1.5 rounded-xl mb-6 text-xs font-bold">
            <button
              type="button"
              onClick={() => { setActiveTab('student'); setErrorMsg(''); setUsername(''); }}
              className={`py-2 px-2.5 rounded-lg flex items-center justify-center gap-1 transition-all ${
                activeTab === 'student'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <User className="h-3.5 w-3.5" />
              <span>Student</span>
            </button>
            <button
              type="button"
              onClick={() => { setActiveTab('counselor'); setErrorMsg(''); setUsername(''); }}
              className={`py-2 px-2.5 rounded-lg flex items-center justify-center gap-1 transition-all ${
                activeTab === 'counselor'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Stethoscope className="h-3.5 w-3.5" />
              <span>Counselor</span>
            </button>
            <button
              type="button"
              onClick={() => { setActiveTab('institution'); setErrorMsg(''); setUsername(''); }}
              className={`py-2 px-2.5 rounded-lg flex items-center justify-center gap-1 transition-all ${
                activeTab === 'institution'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Building2 className="h-3.5 w-3.5" />
              <span>Admin</span>
            </button>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            {/* Error Notification */}
            {errorMsg && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-bold rounded-xl flex items-center gap-2 animate-in fade-in">
                <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Success Notification */}
            {successMsg && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold rounded-xl flex items-center gap-2 animate-in fade-in">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* STUDENT FORM FIELDS */}
            {activeTab === 'student' && (
              <>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Student Name *</label>
                  <div className="relative rounded-xl shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <User className="h-4 w-4" />
                    </div>
                    <input
                      type="text"
                      required
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder="e.g. Akshay Varma"
                      className="block w-full pl-9 pr-3 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Student ID (Unique) *</label>
                  <div className="relative rounded-xl shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Shield className="h-4 w-4" />
                    </div>
                    <input
                      type="text"
                      required
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                      placeholder="e.g. STU-101"
                      className="block w-full pl-9 pr-3 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Username (For Login) *</label>
                  <div className="relative rounded-xl shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <User className="h-4 w-4" />
                    </div>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="e.g. akshayvarma"
                      className="block w-full pl-9 pr-3 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Mobile Number *</label>
                  <div className="relative rounded-xl shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Phone className="h-4 w-4" />
                    </div>
                    <input
                      type="tel"
                      required
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      placeholder="e.g. +91 9876543210"
                      className="block w-full pl-9 pr-3 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium text-slate-900"
                    />
                  </div>
                </div>
              </>
            )}

            {/* COUNSELOR FORM FIELDS */}
            {activeTab === 'counselor' && (
              <>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Counselor Name *</label>
                  <div className="relative rounded-xl shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <User className="h-4 w-4" />
                    </div>
                    <input
                      type="text"
                      required
                      value={counselorName}
                      onChange={(e) => setCounselorName(e.target.value)}
                      placeholder="e.g. Dr. Ram Sharma"
                      className="block w-full pl-9 pr-3 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Counselor ID (Unique) *</label>
                  <div className="relative rounded-xl shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Shield className="h-4 w-4" />
                    </div>
                    <input
                      type="text"
                      required
                      value={counselorId}
                      onChange={(e) => setCounselorId(e.target.value)}
                      placeholder="e.g. CNS-201"
                      className="block w-full pl-9 pr-3 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Username (For Login) *</label>
                  <div className="relative rounded-xl shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <User className="h-4 w-4" />
                    </div>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="e.g. ramsharma"
                      className="block w-full pl-9 pr-3 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Mobile Number *</label>
                  <div className="relative rounded-xl shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Phone className="h-4 w-4" />
                    </div>
                    <input
                      type="tel"
                      required
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      placeholder="e.g. +91 9876543210"
                      className="block w-full pl-9 pr-3 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium text-slate-900"
                    />
                  </div>
                </div>
              </>
            )}

            {/* INSTITUTION FORM FIELDS */}
            {activeTab === 'institution' && (
              <>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Institution ID (Unique) *</label>
                  <div className="relative rounded-xl shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Building2 className="h-4 w-4" />
                    </div>
                    <input
                      type="text"
                      required
                      value={institutionId}
                      onChange={(e) => setInstitutionId(e.target.value)}
                      placeholder="e.g. INS-501"
                      className="block w-full pl-9 pr-3 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Username (For Login) *</label>
                  <div className="relative rounded-xl shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <User className="h-4 w-4" />
                    </div>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="e.g. srmuniv"
                      className="block w-full pl-9 pr-3 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium text-slate-900"
                    />
                  </div>
                </div>
              </>
            )}

            {/* USERNAME FIELD (SHARED) */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Username (For Login) *</label>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <User className="h-4 w-4" />
                </div>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. custom_user_1"
                  className="block w-full pl-9 pr-3 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium text-slate-900"
                />
              </div>
            </div>

            {/* PASSWORD FIELD (SHARED) */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Password *</label>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
                  className="block w-full pl-9 pr-10 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium text-slate-900"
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

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-xl shadow-md text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all disabled:opacity-60 cursor-pointer mt-6"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Creating Account...</span>
                </>
              ) : (
                <span>Create Account</span>
              )}
            </button>
          </form>

          {/* Already have an account? Sign In link */}
          <div className="mt-6 border-t border-slate-100 pt-4 text-center">
            <p className="text-xs text-slate-600 font-medium">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="font-bold text-indigo-600 hover:text-indigo-800 focus:outline-none"
              >
                Sign In
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
