import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMindBridge } from '../context/MindBridgeContext';
import { demoStudents, demoCounselors } from '../data/dummyData';
import {
  BrainCircuit,
  User,
  Stethoscope,
  Building2,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  CheckCircle2
} from 'lucide-react';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { switchUser } = useMindBridge();
  const [activeTab, setActiveTab] = useState<'student' | 'counselor' | 'institution'>('student');

  const handleLoginStudent = (id: string) => {
    switchUser('student', id);
    navigate('/student/login');
  };

  const handleLoginCounselor = (id: string) => {
    switchUser('counselor', id);
    navigate('/counselor/login');
  };

  const handleLoginInstitution = () => {
    switchUser('institution');
    navigate('/institution/login');
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col justify-between p-4 md:p-8 relative overflow-hidden font-sans">
      {/* Background Glow Accents */}
      <div className="absolute top-0 -left-20 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 -right-20 w-96 h-96 bg-teal-500/20 rounded-full blur-3xl pointer-events-none" />

      {/* Header Bar */}
      <header className="max-w-6xl w-full mx-auto flex items-center justify-between py-4 relative z-10">
        <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => navigate('/')}>
          <div className="h-10 w-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-600/30">
            <BrainCircuit className="h-6 w-6 text-white" />
          </div>
          <span className="text-xl font-black tracking-tight text-white">
            MindBridge<span className="text-indigo-400">.ai</span>
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 bg-slate-800/80 px-3 py-1.5 rounded-full border border-slate-700">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          <span>Enterprise Mental Health Platform</span>
        </div>
      </header>

      {/* Main Login Card Container */}
      <main className="max-w-md w-full mx-auto my-auto relative z-10 py-8">
        <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-6 md:p-8 shadow-2xl backdrop-blur-md">
          <div className="text-center space-y-2 mb-6">
            <h1 className="text-2xl font-bold text-white tracking-tight">Portal Access</h1>
            <p className="text-xs text-slate-400">Select your account or role to enter the platform demo</p>
          </div>

          {/* Role Selection Tabs */}
          <div className="grid grid-cols-3 gap-1.5 bg-slate-900/80 p-1.5 rounded-xl mb-6 border border-slate-700/50 text-xs font-bold">
            <button
              onClick={() => setActiveTab('student')}
              className={`py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'student'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <User className="h-3.5 w-3.5" />
              <span>Student</span>
            </button>
            <button
              onClick={() => setActiveTab('counselor')}
              className={`py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'counselor'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Stethoscope className="h-3.5 w-3.5" />
              <span>Counselor</span>
            </button>
            <button
              onClick={() => setActiveTab('institution')}
              className={`py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'institution'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Building2 className="h-3.5 w-3.5" />
              <span>Admin</span>
            </button>
          </div>

          {/* Student Tab Content */}
          {activeTab === 'student' && (
            <div className="space-y-3 animate-in fade-in duration-200">
              <div className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                Demo Student Accounts
              </div>

              {demoStudents.map(student => (
                <div
                  key={student.id}
                  onClick={() => handleLoginStudent(student.id)}
                  className="bg-slate-900/60 border border-slate-700/60 hover:border-indigo-500 rounded-xl p-4 cursor-pointer transition-all hover:bg-slate-700/30 group"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-sm text-white group-hover:text-indigo-400 transition-colors">
                      {student.name}
                    </span>
                    <span className="text-[10px] font-bold bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded border border-indigo-500/30">
                      {student.id}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 font-medium">{student.email}</div>
                  <div className="text-[10px] text-slate-500 mt-1 flex items-center gap-1">
                    <Sparkles className="h-3 w-3 text-indigo-400" />
                    <span>{student.department}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Counselor Tab Content */}
          {activeTab === 'counselor' && (
            <div className="space-y-3 animate-in fade-in duration-200">
              <div className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                Demo Counselor Accounts
              </div>

              {demoCounselors.map(counselor => (
                <div
                  key={counselor.id}
                  onClick={() => handleLoginCounselor(counselor.id)}
                  className="bg-slate-900/60 border border-slate-700/60 hover:border-indigo-500 rounded-xl p-4 cursor-pointer transition-all hover:bg-slate-700/30 group"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-sm text-white group-hover:text-indigo-400 transition-colors">
                      {counselor.name}
                    </span>
                    <span className="text-[10px] font-bold bg-teal-500/20 text-teal-300 px-2 py-0.5 rounded border border-teal-500/30">
                      {counselor.id}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 font-medium">{counselor.email}</div>
                  <div className="text-[10px] text-slate-500 mt-1 flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3 text-teal-400" />
                    <span>{counselor.title}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Institution Tab Content */}
          {activeTab === 'institution' && (
            <div className="space-y-3 animate-in fade-in duration-200">
              <div className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                Institution Admin Portal
              </div>

              <div
                onClick={handleLoginInstitution}
                className="bg-slate-900/60 border border-slate-700/60 hover:border-indigo-500 rounded-xl p-5 cursor-pointer transition-all hover:bg-slate-700/30 group"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-sm text-white group-hover:text-indigo-400 transition-colors">
                    University Administration
                  </span>
                  <span className="text-[10px] font-bold bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded border border-purple-500/30">
                    INST-ADMIN
                  </span>
                </div>
                <div className="text-xs text-slate-400 font-medium mb-3">admin@mindbridge.edu</div>
                <button className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1.5">
                  <span>Enter Admin Dashboard</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Sign Up Link */}
          <div className="mt-6 border-t border-slate-700/60 pt-4 text-center">
            <p className="text-xs text-slate-400">
              Don't have an account yet?{' '}
              <button
                onClick={() => navigate(`/register?role=${activeTab}`)}
                className="font-bold text-indigo-400 hover:text-indigo-300 transition-colors focus:outline-none"
              >
                Create Account
              </button>
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-6xl w-full mx-auto text-center text-xs text-slate-500 py-4 relative z-10">
        © {new Date().getFullYear()} MindBridge AI. Enterprise Mental Health SaaS Platform.
      </footer>
    </div>
  );
};

export default LoginPage;
