import React from 'react';
import { useMindBridge } from '../../context/MindBridgeContext';
import { useNavigate } from 'react-router-dom';
import { User, Users, GraduationCap } from 'lucide-react';

export const RoleSwitcher: React.FC = () => {
  const { userRole, setUserRole } = useMindBridge();
  const navigate = useNavigate();

  const handleRoleChange = (role: 'student' | 'counselor' | 'institution') => {
    setUserRole(role);
    if (role === 'student') {
      navigate('/student');
    } else if (role === 'counselor') {
      navigate('/counselor');
    } else if (role === 'institution') {
      navigate('/institution');
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-40 bg-white rounded-full shadow-xl border border-slate-200 p-1.5 flex gap-1 items-center">
      <div className="text-[10px] text-slate-500 font-semibold px-2.5 uppercase hidden md:block">
        Portal Role:
      </div>
      <button
        onClick={() => handleRoleChange('student')}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all focus:outline-none ${
          userRole === 'student'
            ? 'bg-gov-blue-600 text-white shadow-sm'
            : 'text-slate-600 hover:bg-slate-100'
        }`}
        title="Switch to Student Dashboard"
      >
        <GraduationCap className="h-4 w-4" />
        <span className="hidden sm:inline">Student</span>
      </button>
      <button
        onClick={() => handleRoleChange('counselor')}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all focus:outline-none ${
          userRole === 'counselor'
            ? 'bg-gov-blue-600 text-white shadow-sm'
            : 'text-slate-600 hover:bg-slate-100'
        }`}
        title="Switch to Counselor Dashboard"
      >
        <User className="h-4 w-4" />
        <span className="hidden sm:inline">Counselor</span>
      </button>
      <button
        onClick={() => handleRoleChange('institution')}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all focus:outline-none ${
          userRole === 'institution'
            ? 'bg-gov-blue-600 text-white shadow-sm'
            : 'text-slate-600 hover:bg-slate-100'
        }`}
        title="Switch to Institution Dashboard"
      >
        <Users className="h-4 w-4" />
        <span className="hidden sm:inline">Institution</span>
      </button>
    </div>
  );
};
export default RoleSwitcher;
