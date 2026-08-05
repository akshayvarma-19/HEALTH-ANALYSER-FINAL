import React from 'react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { useNavigate } from 'react-router-dom';
import { useMindBridge } from '../../context/MindBridgeContext';
import {
  Users,
  UserCheck,
  TrendingUp,
  AlertTriangle,
  ChevronRight,
  ShieldCheck,
  Building,
  GraduationCap,
  MessageSquareWarning
} from 'lucide-react';

export const InstitutionDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { activeUser, counselors, complaints, assessments } = useMindBridge();

  const totalStudentsEnrolled = 4820;
  const activeStudents = 840;
  const totalCounselors = counselors.length; // 2 counselors in demo, extensible
  const avgWellnessScore = Math.round(
    assessments.reduce((acc, curr) => acc + curr.wellnessScore, 0) / (assessments.length || 1)
  );

  const pendingComplaints = complaints.filter(c => c.status !== 'Resolved').length;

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
            <span>Welcome, {activeUser.name} (Administration)</span>
            <Building className="h-5 w-5 text-indigo-600" />
          </h2>
          <p className="text-xs text-slate-500 font-medium">Campus Mental Health SaaS Platform • Aggregate Administration View</p>
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 flex items-center gap-2 text-xs font-semibold text-slate-700">
          <ShieldCheck className="h-4.5 w-4.5 text-teal-600" />
          <span>Strict De-Identification & Privacy Protocol Active</span>
        </div>
      </div>

      {/* Metric Cards Grid (Strictly 4 Metrics Required) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Total Students Enrolled */}
        <Card className="p-5 flex flex-col justify-between h-32 bg-white border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Total Students Enrolled</span>
            <GraduationCap className="h-4 w-4 text-indigo-500" />
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2">{totalStudentsEnrolled.toLocaleString()}</div>
          <span className="text-[10px] text-slate-500 mt-1">Campus wide directory</span>
        </Card>

        {/* 2. Active Students */}
        <Card className="p-5 flex flex-col justify-between h-32 bg-white border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Active Students</span>
            <Users className="h-4 w-4 text-teal-500" />
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2">{activeStudents.toLocaleString()}</div>
          <span className="text-[10px] text-emerald-600 font-semibold mt-1">Monthly active users</span>
        </Card>

        {/* 3. Total Counselors */}
        <Card className="p-5 flex flex-col justify-between h-32 bg-white border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Total Counselors</span>
            <UserCheck className="h-4 w-4 text-indigo-500" />
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2">{totalCounselors} On-Duty</div>
          <span className="text-[10px] text-slate-500 mt-1">Certified staff members</span>
        </Card>

        {/* 4. Average Wellness Score */}
        <Card className="p-5 flex flex-col justify-between h-32 bg-white border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Average Wellness Score</span>
            <TrendingUp className="h-4 w-4 text-teal-500" />
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2">{avgWellnessScore} / 100</div>
          <span className="text-[10px] text-emerald-600 font-semibold mt-1">Stable campus wellness rating</span>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column: Alerts/Warnings & Counselor Queries link */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="bg-white border border-slate-200">
            <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-3 mb-4">
              Campus Cohort Warnings & Alerts
            </h3>

            <div className="space-y-4">
              {systemAlerts.map(alert => (
                <div
                  key={alert.id}
                  className={`p-4 rounded-xl border flex gap-3 items-start text-xs ${
                    alert.level === 'warning'
                      ? 'border-amber-200 bg-amber-50/15'
                      : 'border-indigo-200 bg-indigo-50/10'
                  }`}
                >
                  <AlertTriangle className={`h-5 w-5 flex-shrink-0 mt-0.5 ${
                    alert.level === 'warning' ? 'text-amber-600' : 'text-indigo-600'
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
          <div>
            <Card
              onClick={() => navigate('/institution/queries')}
              className="border border-slate-200 cursor-pointer hover:border-indigo-500 hover:shadow-soft flex justify-between items-center bg-white p-4"
            >
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl">
                  <MessageSquareWarning className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">Counselor Queries ({pendingComplaints})</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">Manage counselor complaints & administration feedback</p>
                </div>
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
              <span className="text-teal-600 font-extrabold text-base">≥ 10</span>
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
