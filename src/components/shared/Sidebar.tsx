import React from 'react';
import { NavLink } from 'react-router-dom';
import { useMindBridge } from '../../context/MindBridgeContext';
import {
  LayoutDashboard,
  BrainCircuit,
  CalendarDays,
  MessageSquareMore,
  Activity,
  UserCog,
  ListOrdered,
  FolderHeart,
  FileEdit,
  BarChart3,
  HeartHandshake,
  FileText,
  Settings,
  Users,
  AlertCircle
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
  const { userRole, queue, appointments } = useMindBridge();

  const getStudentItems = (): NavItem[] => [
    { name: 'Dashboard', path: '/student', icon: LayoutDashboard },
    { name: 'AI Consultation', path: '/student/assessment', icon: BrainCircuit },
    { name: 'Book Appointment', path: '/student/appointments', icon: CalendarDays },
    { name: 'AI Chat Assist', path: '/student/chat', icon: MessageSquareMore },
    { name: 'Daily Wellness', path: '/student/wellness', icon: Activity },
    { name: 'My Profile', path: '/student/profile', icon: UserCog },
  ];

  const getCounselorItems = (): NavItem[] => {
    const queueCount = queue.length;
    return [
      { name: 'Dashboard', path: '/counselor', icon: LayoutDashboard },
      { name: 'Waiting Queue', path: '/counselor/queue', icon: ListOrdered, badge: queueCount > 0 ? queueCount : undefined },
      { name: 'Appointments', path: '/counselor/appointments', icon: CalendarDays },
      { name: 'Active Cases', path: '/counselor/cases', icon: FolderHeart },
      { name: 'Session Notes', path: '/counselor/notes', icon: FileEdit },
      { name: 'Analytics', path: '/counselor/analytics', icon: BarChart3 },
      { name: 'Work Profile', path: '/counselor/profile', icon: UserCog },
    ];
  };

  const getInstitutionItems = (): NavItem[] => [
    { name: 'Admin Dashboard', path: '/institution', icon: LayoutDashboard },
    { name: 'Campus Pulse', path: '/institution/pulse', icon: HeartHandshake },
    { name: 'Pulse Analytics', path: '/institution/analytics', icon: BarChart3 },
    { name: 'Counselors Directory', path: '/institution/counselors', icon: Users },
    { name: 'Reports Desk', path: '/institution/reports', icon: FileText },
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
        <span className="text-[10px] text-gov-teal-400 font-bold uppercase tracking-wider">MindBridge Portal</span>
        <span className="text-sm font-semibold text-white">Government Mental Health</span>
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
                  ? 'bg-gov-blue-600 text-white shadow-sm'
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
                typeof item.badge === 'number' && item.badge > 0 ? 'bg-red-500 text-white animate-pulse' : 'bg-slate-700 text-slate-300'
              }`}>
                {item.badge}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Government Disclaimer footer */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/40 text-[10px] text-slate-500 leading-normal flex gap-2 items-start">
        <AlertCircle className="h-4 w-4 text-slate-500 flex-shrink-0" />
        <span>
          Confidential service. Secured under National Health Identity encryption standards.
        </span>
      </div>
    </aside>
  );
};
export default Sidebar;
