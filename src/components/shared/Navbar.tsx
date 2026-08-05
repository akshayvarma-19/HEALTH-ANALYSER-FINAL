import React, { useState } from 'react';
import { useMindBridge } from '../../context/MindBridgeContext';
import { Bell, Shield, Menu, Check } from 'lucide-react';

interface NavbarProps {
  onMenuToggle?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onMenuToggle }) => {
  const { notifications, markNotificationsAsRead, userRole } = useMindBridge();
  const [showNotif, setShowNotif] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  const getRoleLabel = () => {
    switch (userRole) {
      case 'student': return 'Student Portal';
      case 'counselor': return 'Counselor Dashboard';
      case 'institution': return 'Institution Admin';
      default: return '';
    }
  };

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
          <div className="bg-gov-blue-600 text-white p-1.5 rounded-lg flex-shrink-0">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold text-slate-900 tracking-tight leading-none">MindBridge</h1>
              <span className="hidden sm:inline-block px-1.5 py-0.5 rounded text-[10px] bg-gov-blue-50 text-gov-blue-700 font-semibold border border-gov-blue-200">
                GOVT OF INDIA
              </span>
            </div>
            <p className="text-[10px] text-slate-500 font-medium">National Student Support Platform</p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden sm:flex items-center gap-2 bg-slate-50 px-3 py-1 rounded-full border border-slate-200">
          <span className="h-2 w-2 rounded-full bg-gov-teal-500 animate-pulse"></span>
          <span className="text-xs font-semibold text-slate-700">{getRoleLabel()}</span>
        </div>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowNotif(!showNotif)}
            className="relative p-2 text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors focus:outline-none"
            aria-label="Notifications"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 h-4 w-4 bg-red-500 text-[10px] font-bold text-white rounded-full flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotif && (
            <>
              <div 
                className="fixed inset-0 z-40" 
                onClick={() => setShowNotif(false)}
              />
              <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-b border-slate-200">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Notifications</h4>
                  {unreadCount > 0 && (
                    <button
                      onClick={() => {
                        markNotificationsAsRead();
                        setShowNotif(false);
                      }}
                      className="text-xs text-gov-blue-600 hover:text-gov-blue-800 font-semibold flex items-center gap-0.5 focus:outline-none"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Mark read</span>
                    </button>
                  )}
                </div>
                <div className="max-h-60 overflow-y-auto divide-y divide-slate-100">
                  {notifications.length === 0 ? (
                    <div className="px-4 py-6 text-center text-xs text-slate-500">
                      No notifications
                    </div>
                  ) : (
                    notifications.map(n => (
                      <div key={n.id} className={`p-4 text-xs ${n.read ? 'bg-white' : 'bg-gov-blue-50/20'}`}>
                        <div className="flex justify-between items-start gap-2 mb-1">
                          <span className="font-semibold text-slate-800">{n.title}</span>
                          <span className="text-[10px] text-slate-400 whitespace-nowrap">{n.time}</span>
                        </div>
                        <p className="text-slate-600 leading-relaxed">{n.description}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
export default Navbar;
