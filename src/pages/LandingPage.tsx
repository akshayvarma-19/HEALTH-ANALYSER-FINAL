import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useMindBridge } from '../context/MindBridgeContext';
import { Shield, GraduationCap, User, Users, Phone, ShieldCheck, HeartHandshake, EyeOff } from 'lucide-react';
import { Card } from '../components/ui/Card';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { setUserRole } = useMindBridge();

  const handleSelectRole = (role: 'student' | 'counselor' | 'institution') => {
    setUserRole(role);
    navigate(`/${role}/login`);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between selection:bg-gov-blue-100">
      {/* Government Ribbon Header */}
      <div className="bg-slate-900 text-slate-300 text-[10px] px-6 py-2 flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-white">MINISTRY OF HEALTH & FAMILY WELFARE</span>
          <span className="hidden sm:inline">|</span>
          <span className="hidden sm:inline">GOVERNMENT OF INDIA</span>
        </div>
        <div className="flex items-center gap-3">
          <a href="tel:14416" className="flex items-center gap-1 text-gov-teal-400 font-bold hover:text-gov-teal-300 transition-colors">
            <Phone className="h-3 w-3" />
            <span>Tele-MANAS Helpline: 14416</span>
          </a>
        </div>
      </div>

      {/* Main Hero Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-8 shadow-sm">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="bg-gov-blue-600 text-white p-3 rounded-2xl shadow-sm flex-shrink-0">
              <Shield className="h-8 w-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-slate-900 tracking-tight leading-none">MindBridge</h1>
                <span className="px-2 py-0.5 rounded text-[10px] bg-gov-blue-50 text-gov-blue-700 font-bold border border-gov-blue-100 uppercase">
                  National Portal
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1 font-medium">Secured Mental Health and Counseling SaaS Infrastructure for Institutions</p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-xs font-semibold text-slate-600">
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-lg">
              <ShieldCheck className="h-4.5 w-4.5 text-gov-teal-600" />
              <span>AES-256 Encrypted</span>
            </div>
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-lg">
              <EyeOff className="h-4.5 w-4.5 text-gov-teal-600" />
              <span>Anonymity Assured</span>
            </div>
          </div>
        </div>
      </header>

      {/* Role Selector Dashboard Cards */}
      <main className="flex-1 max-w-6xl mx-auto px-6 py-12 w-full flex flex-col justify-center items-center gap-10">
        <div className="text-center max-w-2xl space-y-3">
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900 leading-tight">
            Connect to Secure Digital Counseling & Peer Support
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            MindBridge bridges the gap between students, certified on-campus counselors, and academic administrations. Choose your portal below to log in.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl">
          {/* Student Card */}
          <Card 
            onClick={() => handleSelectRole('student')}
            className="group cursor-pointer border hover:border-gov-blue-500 hover:shadow-soft-md transition-all duration-200 text-left flex flex-col justify-between h-72"
          >
            <div className="space-y-4">
              <div className="p-3 bg-gov-blue-50 text-gov-blue-600 rounded-xl w-fit group-hover:bg-gov-blue-600 group-hover:text-white transition-colors duration-200">
                <GraduationCap className="h-6 w-6" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-base font-bold text-slate-900 group-hover:text-gov-blue-600 transition-colors duration-200">
                  Student Portal
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Log daily habits, complete AI-powered wellness consultations, chat with counseling support, or book appointment times.
                </p>
              </div>
            </div>
            <div className="text-xs text-gov-blue-600 font-bold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
              <span>Go to Student Space</span>
              <span>→</span>
            </div>
          </Card>

          {/* Counselor Card */}
          <Card 
            onClick={() => handleSelectRole('counselor')}
            className="group cursor-pointer border hover:border-gov-blue-500 hover:shadow-soft-md transition-all duration-200 text-left flex flex-col justify-between h-72"
          >
            <div className="space-y-4">
              <div className="p-3 bg-gov-blue-50 text-gov-blue-600 rounded-xl w-fit group-hover:bg-gov-blue-600 group-hover:text-white transition-colors duration-200">
                <User className="h-6 w-6" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-base font-bold text-slate-900 group-hover:text-gov-blue-600 transition-colors duration-200">
                  Counselor Desk
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Review student waiting queue by risk factor, write clinical session notes, schedule follow-ups, and study student mood trends.
                </p>
              </div>
            </div>
            <div className="text-xs text-gov-blue-600 font-bold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
              <span>Go to Counselor Desk</span>
              <span>→</span>
            </div>
          </Card>

          {/* Institution Card */}
          <Card 
            onClick={() => handleSelectRole('institution')}
            className="group cursor-pointer border hover:border-gov-blue-500 hover:shadow-soft-md transition-all duration-200 text-left flex flex-col justify-between h-72"
          >
            <div className="space-y-4">
              <div className="p-3 bg-gov-blue-50 text-gov-blue-600 rounded-xl w-fit group-hover:bg-gov-blue-600 group-hover:text-white transition-colors duration-200">
                <Users className="h-6 w-6" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-base font-bold text-slate-900 group-hover:text-gov-blue-600 transition-colors duration-200">
                  Institutional SaaS
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Inspect aggregate campus health, read hotspot alerts by dorm/faculty, allocate staff resources, and generate wellbeing reports.
                </p>
              </div>
            </div>
            <div className="text-xs text-gov-blue-600 font-bold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
              <span>Go to Institutional Dashboard</span>
              <span>→</span>
            </div>
          </Card>
        </div>

        {/* Informative Stats & Helpline Banners */}
        <div className="w-full bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-around gap-6 text-center shadow-sm max-w-5xl">
          <div className="flex flex-col gap-1.5">
            <span className="text-lg font-bold text-gov-blue-600 flex items-center justify-center gap-1.5">
              <ShieldCheck className="h-5 w-5 text-gov-teal-600" />
              <span>Aggregated Cohorts</span>
            </span>
            <span className="text-xs text-slate-500">De-identified aggregate reports protect student groups</span>
          </div>
          <div className="h-px sm:h-12 w-full sm:w-px bg-slate-200"></div>
          <div className="flex flex-col gap-1.5">
            <span className="text-lg font-bold text-gov-blue-600 flex items-center justify-center gap-1.5">
              <HeartHandshake className="h-5 w-5 text-gov-teal-600" />
              <span>Tele-MANAS Connect</span>
            </span>
            <span className="text-xs text-slate-500">Toll-free 24/7 mental wellness emergency lines linked</span>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 text-xs py-8 border-t border-slate-800 text-center">
        <div className="max-w-6xl mx-auto px-6 space-y-2.5">
          <p>© 2026 MindBridge. Ministry of Health & Family Welfare, Government of India. All Rights Reserved.</p>
          <p className="text-[10px] text-slate-500">
            For academic demonstration purposes under Smart India Hackathon guidelines. Built using React + Tailwind CSS.
          </p>
        </div>
      </footer>
    </div>
  );
};
export default LandingPage;
