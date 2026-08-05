import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useMindBridge } from '../../context/MindBridgeContext';
import {
  LayoutDashboard,
  BrainCircuit,
  CalendarDays,
  MessageSquareMore,
  UserCog,
  FolderHeart,
  MessageSquareWarning,
  Settings,
  Users,
  HelpCircle,
  ShieldCheck,
  LogOut
} from 'lucide-react';

interface SidebarProps {
  onLinkClick?: () => void;
}

interface NavItem {
  name: string;
  path: string;
  icon: React.ComponentType<any>;
  badge?: string | number;
}

export const Sidebar: React.FC<SidebarProps> = ({ onLinkClick }) => {
  const navigate = useNavigate();
  const { userRole, complaints, logout } = useMindBridge();

  const pendingComplaintsCount = complaints.filter(c => c.status !== 'Resolved').length;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getStudentItems = (): NavItem[] => [
    { name: 'Dashboard', path: '/student', icon: LayoutDashboard },
    { name: 'AI Consultation', path: '/student/assessment', icon: BrainCircuit },
    { name: 'Book Appointment', path: '/student/appointments', icon: CalendarDays },
    { name: 'AI Chat Assist', path: '/student/chat', icon: MessageSquareMore },
    { name: 'My Profile', path: '/student/profile', icon: UserCog },
  ];

  const getCounselorItems = (): NavItem[] => [
    { name: 'Dashboard', path: '/counselor', icon: LayoutDashboard },
    { name: 'Appointments', path: '/counselor/appointments', icon: CalendarDays },
    { name: 'Active Cases', path: '/counselor/cases', icon: FolderHeart },
    { name: 'Complaints', path: '/counselor/complaints', icon: MessageSquareWarning },
    { name: 'Work Profile', path: '/counselor/profile', icon: UserCog },
  ];

  const getInstitutionItems = (): NavItem[] => [
    { name: 'Admin Dashboard', path: '/institution', icon: LayoutDashboard },
    { name: 'Counselors Directory', path: '/institution/counselors', icon: Users },
    { name: 'Queries', path: '/institution/queries', icon: HelpCircle, badge: pendingComplaintsCount > 0 ? pendingComplaintsCount : undefined },
    { name: 'System Settings', path: '/institution/settings', icon: Settings },
  ];

  const getNavItems = () => {
    switch (userRole) {
      case 'student': return getStudentItems();
      case 'counselor': return getCounselorItems();
      case 'institution': return getInstitutionItems();
      default: return [];
    }
  };

  const items = getNavItems();

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 h-full flex flex-col justify-between">
      {/* Brand Header */}
      <div className="p-6 border-b border-slate-800 bg-slate-950 flex flex-col gap-1">
        <span className="text-[10px] text-teal-400 font-bold uppercase tracking-wider">MindBridge.ai</span>
        <span className="text-sm font-semibold text-white">Enterprise Mental Health</span>
      </div>

      {/* Nav Menu */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {items.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/student' || item.path === '/counselor' || item.path === '/institution'}
            onClick={onLinkClick}
            className={({ isActive }) =>
              `flex items-center justify-between px-4 py-3 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`
            }
          >
            <div className="flex items-center gap-3">
              <item.icon className="h-4 w-4 flex-shrink-0" />
              <span>{item.name}</span>
            </div>
            {item.badge !== undefined && (
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                typeof item.badge === 'number' && item.badge > 0 ? 'bg-amber-500 text-white' : 'bg-slate-700 text-slate-300'
              }`}>
                {item.badge}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom Footer & Logout Button */}
      <div className="border-t border-slate-800 bg-slate-950/80 p-4 space-y-3">
        <div className="text-[10px] text-slate-500 leading-normal flex gap-2 items-start">
          <ShieldCheck className="h-4 w-4 text-emerald-500 flex-shrink-0" />
          <span>Confidential service. Secured under HIPAA & SOC2.</span>
        </div>

        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 border border-red-500/20 rounded-xl text-xs font-bold transition-colors cursor-pointer focus:outline-none"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};
export default Sidebar;
