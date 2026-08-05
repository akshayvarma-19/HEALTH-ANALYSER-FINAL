import React from 'react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Activity,
  CalendarCheck,
  Heart,
  TrendingUp,
  AlertTriangle,
  ChevronRight,
  ShieldCheck,
  Building
} from 'lucide-react';

export const InstitutionDashboard: React.FC = () => {
  const navigate = useNavigate();

  // Aggregate numbers
  const stats = {
    totalStudents: 4820,
    activeUsers: 840,
    appointmentsBooked: 24,
    avgWellnessScore: 64,
    counselorAvailability: '85%'
  };

  const systemAlerts = [
    {
      id: 1,
      title: 'Academic Stress Spike',
      desc: '3rd Year Computer Science cohort shows a 12% increase in academic pressure ratings over the last 14 days.',
      level: 'warning'
    },
    {
      id: 2,
      title: 'Sleep Disruption Notice',
      desc: 'Hostel Block A aggregate sleep duration scores dropped below average (5.1 hours). Recommend sleep hygiene newsletters.',
      level: 'info'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-soft">
        <div className="space-y-1">
          <h2 className="text-xl md:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <span>Dean of Student Welfare Dashboard</span>
            <Building className="h-5 w-5 text-gov-blue-600" />
          </h2>
          <p className="text-xs text-slate-500 font-medium">Campus Mental Health SaaS Platform • Aggregate Administration View</p>
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 flex items-center gap-2 text-xs font-semibold text-slate-700">
          <ShieldCheck className="h-4.5 w-4.5 text-gov-teal-600" />
          <span>Strict De-Identification Active</span>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card className="p-5 flex flex-col justify-between h-32 bg-white">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Campus Enrollment</span>
          <div className="text-2xl font-black text-slate-900 mt-2">{stats.totalStudents}</div>
          <span className="text-[10px] text-slate-500 mt-1">Registered profiles</span>
        </Card>

        <Card className="p-5 flex flex-col justify-between h-32 bg-white">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Active Users (Mo.)</span>
          <div className="text-2xl font-black text-slate-900 mt-2">{stats.activeUsers}</div>
          <span className="text-[10px] text-slate-500 mt-1">17% monthly engagement</span>
        </Card>

        <Card className="p-5 flex flex-col justify-between h-32 bg-white">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Avg Wellness Score</span>
          <div className="text-2xl font-black text-slate-900 mt-2">{stats.avgWellnessScore}/100</div>
          <span className="text-[10px] text-slate-500 mt-1 flex items-center gap-0.5">
            <TrendingUp className="h-3 w-3 text-gov-teal-600" />
            <span className="text-gov-teal-600 font-semibold">+2% stable</span> this week
          </span>
        </Card>

        <Card className="p-5 flex flex-col justify-between h-32 bg-white">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Booked Today</span>
          <div className="text-2xl font-black text-slate-900 mt-2">{stats.appointmentsBooked} Sessions</div>
          <span className="text-[10px] text-slate-500 mt-1">Confirmed counselor hours</span>
        </Card>

        <Card className="p-5 flex flex-col justify-between h-32 bg-white">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Counselor Load</span>
          <div className="text-2xl font-black text-slate-900 mt-2">{stats.counselorAvailability}</div>
          <span className="text-[10px] text-slate-500 mt-1">Capacity buffer available</span>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column: Alerts/Warnings */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="bg-white border border-slate-200">
            <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-3 mb-4">
              Campus Cohort Warnings
            </h3>

            <div className="space-y-4">
              {systemAlerts.map(alert => (
                <div
                  key={alert.id}
                  className={`p-4 rounded-xl border flex gap-3 items-start text-xs ${
                    alert.level === 'warning'
                      ? 'border-amber-200 bg-amber-50/15'
                      : 'border-gov-blue-200 bg-gov-blue-50/10'
                  }`}
                >
                  <AlertTriangle className={`h-5 w-5 flex-shrink-0 mt-0.5 ${
                    alert.level === 'warning' ? 'text-amber-600' : 'text-gov-blue-600'
                  }`} />
                  <div className="space-y-1">
                    <h4 className="font-bold text-slate-900">{alert.title}</h4>
                    <p className="text-slate-600 leading-relaxed">{alert.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Quick Nav Links */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card
              onClick={() => navigate('/institution/pulse')}
              className="border border-slate-200 cursor-pointer hover:border-gov-blue-500 hover:shadow-soft flex justify-between items-center bg-white p-4"
            >
              <div>
                <h4 className="text-xs font-bold text-slate-800">Analyze Campus Pulse</h4>
                <p className="text-[10px] text-slate-400 mt-1">Aggregated stress & anxiety charts</p>
              </div>
              <ChevronRight className="h-5 w-5 text-slate-400" />
            </Card>

            <Card
              onClick={() => navigate('/institution/reports')}
              className="border border-slate-200 cursor-pointer hover:border-gov-blue-500 hover:shadow-soft flex justify-between items-center bg-white p-4"
            >
              <div>
                <h4 className="text-xs font-bold text-slate-800">Reports Generation</h4>
                <p className="text-[10px] text-slate-400 mt-1">Download monthly PDFs logs</p>
              </div>
              <ChevronRight className="h-5 w-5 text-slate-400" />
            </Card>
          </div>
        </div>

        {/* Right column: Resource Distribution Summary */}
        <div className="space-y-4">
          <Card className="bg-white border border-slate-200 space-y-3.5 text-xs text-slate-600">
            <h3 className="font-bold text-slate-800 border-b border-slate-100 pb-3 mb-2">
              Privacy Aggregation Policy
            </h3>
            <p className="leading-relaxed">
              In accordance with ethical data privacy guidelines, MindBridge filters all comparative databases.
            </p>
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg font-bold text-slate-800 flex items-center gap-2">
              <span className="text-gov-teal-600 font-extrabold text-base">≥ 10</span>
              <span>Minimum respondents required to list a cohort.</span>
            </div>
            <p className="text-[10px] text-slate-500 leading-normal">
              Departments or student hostel wings with fewer than 10 active diagnostic survey returns are automatically masked and displayed as null to prevent deduction of individual identity profiles.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
};
export default InstitutionDashboard;
