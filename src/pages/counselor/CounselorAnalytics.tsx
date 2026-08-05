import React from 'react';
import { Card } from '../../components/ui/Card';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { BarChart3, TrendingUp, Users, ShieldAlert, Award } from 'lucide-react';

export const CounselorAnalytics: React.FC = () => {
  // Mock analytics vectors
  const riskDistribution = [
    { name: 'High Risk', value: 12, color: '#ef4444' },
    { name: 'Medium Risk', value: 28, color: '#f59e0b' },
    { name: 'Low Risk', value: 64, color: '#10b981' }
  ];

  const sessionDurationTrends = [
    { week: 'Wk 1', AvgMinutes: 38 },
    { week: 'Wk 2', AvgMinutes: 44 },
    { week: 'Wk 3', AvgMinutes: 41 },
    { week: 'Wk 4', AvgMinutes: 45 },
    { week: 'Wk 5', AvgMinutes: 42 }
  ];

  const satisfactionMetrics = [
    { rating: '5 Stars', count: 94 },
    { rating: '4 Stars', count: 26 },
    { rating: '3 Stars', count: 6 },
    { rating: '2 Stars', count: 2 },
    { rating: '1 Star', count: 0 }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl md:text-2xl font-bold text-slate-900 flex items-center gap-2">
          <BarChart3 className="h-6 w-6 text-gov-blue-600" />
          <span>Counseling Unit Analytics</span>
        </h2>
        <p className="text-xs text-slate-500 font-medium">De-identified aggregate reports of counselor performance, caseload splits, and ratings.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Risk splits pie */}
        <Card className="bg-white border border-slate-200 flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold text-slate-800 border-b border-slate-100 pb-2 mb-4">
              Patient Risk Distribution
            </h3>
            
            <div className="h-52 w-full flex items-center justify-center text-[10px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={riskDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={65}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {riskDistribution.map((entry, idx) => (
                      <Cell key={`cell-${idx}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          <div className="space-y-2 border-t border-slate-100 pt-3 text-[10px] font-bold text-slate-600">
            {riskDistribution.map(item => (
              <div key={item.name} className="flex justify-between items-center">
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span>{item.name}</span>
                </span>
                <span>{item.value}%</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Handling times bar */}
        <Card className="bg-white border border-slate-200">
          <h3 className="text-xs font-bold text-slate-800 border-b border-slate-100 pb-2 mb-4">
            Average Session Duration (weekly)
          </h3>
          <div className="h-52 w-full text-[10px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sessionDurationTrends} margin={{ top: 5, right: 5, left: -30, bottom: 0 }}>
                <XAxis dataKey="week" stroke="#94a3b8" tickLine={false} />
                <YAxis stroke="#94a3b8" tickLine={false} domain={[0, 60]} />
                <Tooltip />
                <Bar dataKey="AvgMinutes" fill="#1d75c7" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-[9px] text-slate-400 mt-2 text-center">Goal: Maintain sessions between 35-50 minutes.</p>
        </Card>

        {/* Satisfaction Rating */}
        <Card className="bg-white border border-slate-200">
          <h3 className="text-xs font-bold text-slate-800 border-b border-slate-100 pb-2 mb-4">
            Student Satisfaction Rating
          </h3>
          <div className="h-52 w-full text-[10px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={satisfactionMetrics} layout="vertical" margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
                <XAxis type="number" stroke="#94a3b8" tickLine={false} />
                <YAxis dataKey="rating" type="category" stroke="#94a3b8" tickLine={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#0d9488" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-[9px] text-slate-400 mt-2 text-center">Aggregate de-identified feedback questionnaires.</p>
        </Card>
      </div>
    </div>
  );
};
export default CounselorAnalytics;
