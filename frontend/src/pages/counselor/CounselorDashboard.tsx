import React from 'react';
import { useMindBridge } from '../../context/MindBridgeContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  UserCheck2,
  AlertOctagon,
  Calendar,
  ChevronRight,
  Sparkles,
  MessageSquareWarning,
  FolderHeart
} from 'lucide-react';

export const CounselorDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { queue, appointments, assessments, complaints, activeUser } = useMindBridge();

  const totalAppointments = appointments.length;
  const pendingComplaints = complaints.filter(c => c.status !== 'Resolved').length;
  const activeCasesCount = assessments.length;

  // Priority Cases (Score under 60 or is crisis)
  const priorityCasesList = assessments
    .filter(a => a.wellnessScore < 60 || a.isCrisis)
    .slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Welcome & Shift banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-soft">
        <div className="space-y-1">
          <h2 className="text-xl md:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <span>Welcome, {activeUser.name}</span>
            <UserCheck2 className="h-6 w-6 text-indigo-600" />
          </h2>
          <p className="text-xs text-slate-500 font-medium">Campus Counseling Unit • Active Shift: 09:00 - 18:00 ({activeUser.id})</p>
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 flex items-center gap-2.5 text-xs font-semibold text-slate-700">
          <span className="h-2.5 w-2.5 bg-emerald-500 rounded-full animate-pulse"></span>
          <span>Cross-Portal Real-time Synchronization Active</span>
        </div>
      </div>

      {/* Stats Cards Row (Clickable Navigation) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Appointments Card */}
        <Card
          onClick={() => navigate('/counselor/appointments')}
          className="p-5 flex flex-col justify-between h-32 bg-white border border-slate-200 hover:border-indigo-500 hover:shadow-soft cursor-pointer transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Appointments</span>
            <Calendar className="h-4 w-4 text-indigo-500 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2">{totalAppointments} Total</div>
          <span className="text-[10px] text-indigo-600 font-semibold flex items-center gap-0.5">
            <span>Manage active student sessions</span>
            <ChevronRight className="h-3 w-3" />
          </span>
        </Card>

        {/* Active Cases Card */}
        <Card
          onClick={() => navigate('/counselor/cases')}
          className="p-5 flex flex-col justify-between h-32 bg-white border border-slate-200 hover:border-indigo-500 hover:shadow-soft cursor-pointer transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Active Cases</span>
            <FolderHeart className="h-4 w-4 text-indigo-500 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2">{activeCasesCount} Files</div>
          <span className="text-[10px] text-indigo-600 font-semibold flex items-center gap-0.5">
            <span>View student clinical cases & AI data</span>
            <ChevronRight className="h-3 w-3" />
          </span>
        </Card>

        {/* Complaints Card */}
        <Card
          onClick={() => navigate('/counselor/complaints')}
          className="p-5 flex flex-col justify-between h-32 bg-white border border-slate-200 hover:border-indigo-500 hover:shadow-soft cursor-pointer transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">My Complaints</span>
            <MessageSquareWarning className="h-4 w-4 text-amber-500 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2">{pendingComplaints} Pending</div>
          <span className="text-[10px] text-indigo-600 font-semibold flex items-center gap-0.5">
            <span>Lodge query to administration</span>
            <ChevronRight className="h-3 w-3" />
          </span>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Scheduled Appointments */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="bg-white border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <Calendar className="h-4 w-4 text-indigo-600" />
                <span>Scheduled Appointments ({appointments.length})</span>
              </h3>
              <button
                onClick={() => navigate('/counselor/appointments')}
                className="text-xs text-indigo-600 hover:text-indigo-800 font-bold flex items-center"
              >
                <span>Manage All</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              {appointments.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500">
                  No appointments scheduled.
                </div>
              ) : (
                appointments.map(ap => (
                  <div
                    key={ap.id}
                    onClick={() => navigate(`/counselor/cases?studentId=${ap.studentId}`)}
                    className="p-4 border border-slate-200 rounded-xl bg-slate-50/50 hover:bg-indigo-50/20 cursor-pointer transition-all flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{ap.studentName || ap.studentId}</span>
                        <Badge variant={ap.status === 'Approved' ? 'success' : 'warning'}>
                          {ap.status}
                        </Badge>
                        <Badge variant="primary" className="uppercase text-[9px]">{ap.mode}</Badge>
                      </div>
                      <p className="text-slate-500 mt-1">Slot: {ap.date} ({ap.timeSlot})</p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="py-1 px-3 text-xs font-semibold text-indigo-600 border-indigo-200"
                    >
                      Open Case File
                    </Button>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>

        {/* Right Column: Priority Risk Cases */}
        <div className="space-y-4 text-xs">
          <Card className="space-y-4 bg-white border border-slate-200">
            <div className="flex items-center gap-1 border-b border-slate-100 pb-3 mb-2 text-red-600">
              <AlertOctagon className="h-5 w-5 animate-pulse" />
              <h3 className="text-sm font-bold text-slate-800">Priority Clinical Files</h3>
            </div>
            
            <div className="space-y-3">
              {priorityCasesList.map(item => (
                <div
                  key={item.id}
                  className="p-3 border border-red-200 bg-red-50/10 rounded-xl space-y-2.5 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">{item.studentId}</span>
                    <Badge variant="danger">Score {item.wellnessScore}</Badge>
                  </div>
                  
                  <p className="text-slate-600 leading-normal line-clamp-2">
                    {item.aiSummary}
                  </p>
                  
                  <div className="flex justify-between items-center border-t border-slate-100 pt-2 text-[10px] text-slate-400 font-medium">
                    <span>Stress: {item.stressLevel}</span>
                    <button
                      onClick={() => navigate(`/counselor/cases?studentId=${item.studentId}`)}
                      className="text-indigo-600 hover:text-indigo-800 font-bold focus:outline-none"
                    >
                      Inspect File →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
export default CounselorDashboard;
