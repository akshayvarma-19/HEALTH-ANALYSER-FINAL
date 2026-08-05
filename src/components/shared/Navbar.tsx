import React from 'react';
import { useMindBridge } from '../../context/MindBridgeContext';
import { Shield, Menu } from 'lucide-react';
import NotificationDropdown from './NotificationDropdown';

interface NavbarProps {
  onMenuToggle?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onMenuToggle }) => {
  const {
    userRole,
    activeUser,
    studentNotifications,
    counselorNotifications,
    institutionNotifications,
    markRead,
    markAllRead,
    clearNotifications
  } = useMindBridge();

  const getRoleLabel = () => {
    switch (userRole) {
      case 'student': return 'Student Portal';
      case 'counselor': return 'Counselor Portal';
      case 'institution': return 'Institution Admin';
      default: return '';
    }
  };

  const getPortalNotifications = () => {
    switch (userRole) {
      case 'student': return studentNotifications;
      case 'counselor': return counselorNotifications;
      case 'institution': return institutionNotifications;
      default: return [];
    }
  };

  const currentNotifs = getPortalNotifications();

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 h-16 flex items-center justify-between px-6 shadow-sm">
      <div className="flex items-center gap-4">
        {onMenuToggle && (
          <button 
            onClick={onMenuToggle}
            className="md:hidden p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg focus:outline-none"
            aria-label="Toggle menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        )}
        <div className="flex items-center gap-2.5">
          <div className="bg-indigo-600 text-white p-1.5 rounded-lg flex-shrink-0 shadow-sm">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold text-slate-900 tracking-tight leading-none">MindBridge<span className="text-indigo-600">.ai</span></h1>
              <span className="hidden sm:inline-block px-1.5 py-0.5 rounded text-[10px] bg-indigo-50 text-indigo-700 font-bold border border-indigo-200">
                SaaS Platform
              </span>
            </div>
            <p className="text-[10px] text-slate-500 font-medium">Enterprise Mental Health System</p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* User Account Badge */}
        <div className="hidden sm:flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <div className="flex flex-col text-left">
            <span className="text-xs font-bold text-slate-800 leading-tight">{activeUser?.name || 'Active User'}</span>
            <span className="text-[9px] text-indigo-600 font-semibold">{getRoleLabel()} ({activeUser?.id})</span>
          </div>
        </div>

        {/* Independent Reusable Notifications Dropdown */}
        <NotificationDropdown
          notifications={currentNotifs}
          onMarkRead={(id) => markRead(userRole, id)}
          onMarkAllRead={() => markAllRead(userRole)}
          onClearAll={() => clearNotifications(userRole)}
        />
      </div>
    </header>
  );
};
export default Navbar;
