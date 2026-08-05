import React from 'react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { useMindBridge } from '../../context/MindBridgeContext';
import { UserCog, ShieldCheck, Mail, Hash, User } from 'lucide-react';

export const StudentProfile: React.FC = () => {
  const { activeUser } = useMindBridge();

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h2 className="text-xl md:text-2xl font-bold text-slate-900 flex items-center gap-2">
          <UserCog className="h-6 w-6 text-indigo-600" />
          <span>Student Profile</span>
        </h2>
        <p className="text-xs text-slate-500 font-medium">Your verified portal account credentials.</p>
      </div>

      <Card className="bg-white border border-slate-200 p-6 md:p-8 space-y-6 shadow-sm">
        <div className="flex items-center gap-4 pb-6 border-b border-slate-100">
          <div className="h-16 w-16 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center font-bold text-2xl border border-indigo-100 shadow-sm">
            {activeUser.name ? activeUser.name.charAt(0) : 'S'}
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">{activeUser.name || 'Aarav Sharma'}</h3>
            <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-100">
              Verified Student Account
            </span>
          </div>
        </div>

        {/* Profile Credentials Display Only */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
            <div className="flex items-center gap-1.5 text-slate-400 font-bold text-[10px] uppercase">
              <User className="h-3.5 w-3.5 text-indigo-500" />
              <span>Student Name</span>
            </div>
            <div className="font-extrabold text-sm text-slate-900">{activeUser.name}</div>
          </div>

          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
            <div className="flex items-center gap-1.5 text-slate-400 font-bold text-[10px] uppercase">
              <Hash className="h-3.5 w-3.5 text-indigo-500" />
              <span>Student ID</span>
            </div>
            <div className="font-extrabold text-sm text-slate-900">{activeUser.id}</div>
          </div>

          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
            <div className="flex items-center gap-1.5 text-slate-400 font-bold text-[10px] uppercase">
              <Mail className="h-3.5 w-3.5 text-indigo-500" />
              <span>Student Email</span>
            </div>
            <div className="font-extrabold text-sm text-slate-900">{activeUser.email}</div>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
          <span className="flex items-center gap-1">
            <ShieldCheck className="h-4 w-4 text-emerald-500" />
            Protected by enterprise encryption
          </span>
          <span>Role: Student Account</span>
        </div>
      </Card>
    </div>
  );
};
export default StudentProfile;
