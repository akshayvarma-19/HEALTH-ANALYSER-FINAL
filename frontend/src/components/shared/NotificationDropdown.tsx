import React, { useState } from 'react';
import { Bell, Check, CheckCheck, Trash2, Inbox } from 'lucide-react';
import { RoleNotification } from '../../data/dummyData';

interface NotificationDropdownProps {
  notifications: RoleNotification[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onClearAll: () => void;
}

export const NotificationDropdown: React.FC<NotificationDropdownProps> = ({
  notifications,
  onMarkRead,
  onMarkAllRead,
  onClearAll,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="relative">
      {/* Bell Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors focus:outline-none cursor-pointer"
        aria-label="Notifications"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 h-4.5 w-4.5 bg-red-500 text-[10px] font-extrabold text-white rounded-full flex items-center justify-center border-2 border-white shadow-sm">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Panel */}
      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 mt-2 w-80 md:w-96 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 bg-slate-50/80 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Notifications</h4>
                {unreadCount > 0 && (
                  <span className="text-[10px] bg-indigo-50 text-indigo-700 font-bold px-2 py-0.5 rounded-full border border-indigo-200">
                    {unreadCount} new
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button
                    onClick={() => onMarkAllRead()}
                    className="text-[11px] text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1 focus:outline-none cursor-pointer"
                    title="Mark all notifications as read"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    <span>Read all</span>
                  </button>
                )}
                {notifications.length > 0 && (
                  <button
                    onClick={() => onClearAll()}
                    className="text-[11px] text-slate-500 hover:text-red-600 font-semibold flex items-center gap-1 focus:outline-none cursor-pointer"
                    title="Clear all notifications"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Clear</span>
                  </button>
                )}
              </div>
            </div>

            {/* List Body */}
            <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
              {notifications.length === 0 ? (
                <div className="px-4 py-10 text-center text-xs text-slate-400 flex flex-col items-center justify-center gap-2">
                  <Inbox className="h-8 w-8 text-slate-300" />
                  <span className="font-semibold text-slate-500">No notifications</span>
                  <span className="text-[10px] text-slate-400">All caught up! You're good to go.</span>
                </div>
              ) : (
                notifications.map(n => (
                  <div
                    key={n.id}
                    onClick={() => onMarkRead(n.id)}
                    className={`p-4 text-xs transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                      n.read ? 'bg-white hover:bg-slate-50/80' : 'bg-indigo-50/20 hover:bg-indigo-50/40 border-l-4 border-indigo-600'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex justify-between items-start gap-2">
                        <span className={`font-bold ${n.read ? 'text-slate-800' : 'text-indigo-900'}`}>{n.title}</span>
                      </div>
                      <p className="text-slate-600 text-[11px] leading-relaxed">{n.description}</p>
                      <span className="text-[9px] text-slate-400 font-medium block pt-0.5">{n.time}</span>
                    </div>

                    {!n.read && (
                      <span
                        className="h-2 w-2 rounded-full bg-indigo-600 flex-shrink-0 mt-1"
                        title="Unread"
                      />
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
export default NotificationDropdown;
