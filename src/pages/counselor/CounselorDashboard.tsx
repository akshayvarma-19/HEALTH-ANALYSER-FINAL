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
  Clock,
  AlertOctagon,
  Calendar,
  ChevronRight,
  Sparkles,
  PhoneCall
} from 'lucide-react';

export const CounselorDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { queue, appointments, counselors, assessments } = useMindBridge();

  const totalWaiting = queue.length;
  const highRiskCount = queue.filter(q => q.riskLevel === 'High').length;
  
  // Scheduled today
  const todayStr = new Date().toISOString().split('T')[0];
  const scheduledToday = appointments.filter(ap => ap.date === todayStr && ap.status === 'Approved');

  // Priority Cases (Score under 50 or is crisis)
  const priorityCasesList = assessments
    .filter(a => a.wellnessScore < 60 || a.isCrisis)
    .slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Welcome & Shift banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-soft">
        <div className="space-y-1">
          <h2 className="text-xl md:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <span>Welcome, Counselor</span>
            <UserCheck2 className="h-6 w-6 text-gov-blue-600" />
          </h2>
          <p className="text-xs text-slate-500 font-medium">Campus Counseling Unit • Online Shift: 09:00 - 18:00</p>
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 flex items-center gap-2.5 text-xs font-semibold text-slate-700">
          <span className="h-2.5 w-2.5 bg-emerald-500 rounded-full animate-pulse"></span>
          <span>Receiving Queue Assessments Live</span>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-5 flex flex-col justify-between h-32 bg-white">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Waiting Queue</span>
          <div className="text-2xl font-black text-slate-900 mt-2">{totalWaiting} Students</div>
          <span className="text-[10px] text-slate-500 flex items-center gap-1 mt-1">
            <span className="font-semibold text-red-600">{highRiskCount} critical risk</span> in queue
          </span>
        </Card>

        <Card className="p-5 flex flex-col justify-between h-32 bg-white">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Sessions Today</span>
          <div className="text-2xl font-black text-slate-900 mt-2">{scheduledToday.length} Active</div>
          <span className="text-[10px] text-slate-500 mt-1">Confirmed schedule sessions</span>
        </Card>

        <Card className="p-5 flex flex-col justify-between h-32 bg-white">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Avg Session Time</span>
          <div className="text-2xl font-black text-slate-900 mt-2">42 Mins</div>
          <span className="text-[10px] text-slate-500 mt-1">Within optimal guidelines</span>
        </Card>

        <Card className="p-5 flex flex-col justify-between h-32 bg-white">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Students Helped</span>
          <div className="text-2xl font-black text-slate-900 mt-2">128 Total</div>
          <span className="text-[10px] text-slate-500 mt-1">This academic semester</span>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Waiting Queue Drawer */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="bg-white border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <span>Active Waiting Queue</span>
                {totalWaiting > 0 && <span className="h-2 w-2 bg-red-500 rounded-full animate-ping"></span>}
              </h3>
              <button
                onClick={() => navigate('/counselor/queue')}
                className="text-xs text-gov-blue-600 hover:text-gov-blue-800 font-bold flex items-center"
              >
                <span>View Full Queue</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              {queue.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500">
                  Waiting queue is empty. Active students are stable.
                </div>
              ) : (
                queue.slice(0, 3).map(item => (
                  <div
                    key={item.id}
                    className="p-4 border border-slate-200 rounded-xl bg-slate-50/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-800">{item.id}</span>
                        <Badge variant={item.riskLevel === 'High' ? 'danger' : item.riskLevel === 'Medium' ? 'warning' : 'neutral'}>
                          Risk: {item.riskLevel}
                        </Badge>
                      </div>
                      <p className="text-slate-500 mt-1">{item.reason}</p>
                    </div>
                    <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                      <span className="text-[10px] text-slate-400 font-semibold">{item.waitTime}m wait</span>
                      <Button
                        variant="primary"
                        size="sm"
                        className="py-1.5 px-3 text-xs font-semibold"
                        onClick={() => navigate('/counselor/queue')}
                      >
                        Join Call
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>

          {/* Today's Appointments */}
          <Card className="bg-white border border-slate-200">
            <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-3 mb-4">
              Today's Schedule ({scheduledToday.length} bookings)
            </h3>
            
            <div className="space-y-3">
              {scheduledToday.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500">
                  No appointments confirmed for today yet.
                </div>
              ) : (
                scheduledToday.map(ap => {
                  const counselor = counselors.find(c => c.id === ap.counselorId);
                  return (
                    <div
                      key={ap.id}
                      className="p-4 border border-slate-200 rounded-xl bg-white flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-gov-blue-50 text-gov-blue-600 rounded-lg">
                          <Calendar className="h-4.5 w-4.5" />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-800">{ap.studentName || 'Student Profile'}</h4>
                          <span className="text-[10px] text-slate-400 font-medium">Assigned: {counselor?.name}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-right">
                        <div>
                          <div className="font-bold text-slate-800">{ap.timeSlot}</div>
                          <Badge variant="primary" className="text-[9px] uppercase mt-0.5">{ap.mode}</Badge>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          className="py-1 px-2.5 text-[10px]"
                          onClick={() => navigate('/counselor/notes')}
                        >
                          Add Notes
                        </Button>
                      </div>
                    </div>
                  );
                })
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
                    <span>Stress Level: {item.stressLevel}</span>
                    <button
                      onClick={() => navigate('/counselor/cases')}
                      className="text-gov-blue-600 hover:text-gov-blue-800 font-bold focus:outline-none"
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
