import React from 'react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { useMindBridge } from '../../context/MindBridgeContext';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { HeartHandshake, EyeOff, AlertTriangle, ShieldCheck } from 'lucide-react';

export const CampusPulse: React.FC = () => {
  const { campusPulse } = useMindBridge();

  // Pie chart stressors breakdown
  const stressorCategories = [
    { name: 'Academic Load', value: 38, color: '#1d75c7' },
    { name: 'Placement Anxiety', value: 32, color: '#0f766e' },
    { name: 'Sleep Deprivation', value: 16, color: '#ef4444' },
    { name: 'Homesickness', value: 10, color: '#f59e0b' },
    { name: 'Social/Peer pressure', value: 4, color: '#6b7280' }
  ];

  // Stress trend over months
  const monthlyTrendData = [
    { month: 'Sep', StressScore: 54, AnxietyScore: 48 },
    { month: 'Oct', StressScore: 58, AnxietyScore: 52 },
    { month: 'Nov', StressScore: 68, AnxietyScore: 60 }, // Midterms
    { month: 'Dec', StressScore: 50, AnxietyScore: 45 },
    { month: 'Jan', StressScore: 48, AnxietyScore: 42 },
    { month: 'Feb', StressScore: 62, AnxietyScore: 55 }  // Placements
  ];

  const getTrendColor = (trend: string) => {
    if (trend === 'up') return 'danger';
    if (trend === 'down') return 'success';
    return 'neutral';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 bg-gov-blue-50 text-gov-blue-600 rounded-xl">
            <HeartHandshake className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-slate-900">Campus Pulse Diagnostics</h2>
            <p className="text-xs text-slate-500 font-medium">Aggregated real-time metrics representing general campus health.</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-slate-600 bg-white border border-slate-200 px-3.5 py-2 rounded-xl shadow-sm">
          <EyeOff className="h-4.5 w-4.5 text-gov-blue-600" />
          <span className="font-semibold">Privacy Aggregation Guard Enabled</span>
        </div>
      </div>

      {/* Aggregate Indicators grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Core Metrics Bar Chart */}
        <Card className="md:col-span-2 bg-white border border-slate-200 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2 mb-4">
              Overview Campus Mental Wellness Score (Scale 0-100)
            </h3>
            <div className="h-64 w-full text-[10px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={campusPulse} layout="vertical" margin={{ top: 5, right: 10, left: 15, bottom: 0 }}>
                  <XAxis type="number" stroke="#94a3b8" tickLine={false} domain={[0, 100]} />
                  <YAxis dataKey="category" type="category" stroke="#94a3b8" tickLine={false} width={100} />
                  <Tooltip />
                  <Bar dataKey="score" fill="#1d75c7" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Card>

        {/* Stress Factors Donut */}
        <Card className="bg-white border border-slate-200 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2 mb-4">
              Primary Stress Factors
            </h3>
            <div className="h-48 w-full flex items-center justify-center text-[10px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stressorCategories}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={65}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {stressorCategories.map((entry, idx) => (
                      <Cell key={`cell-${idx}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-2 border-t border-slate-100 pt-3 text-[10px] font-semibold text-slate-600">
            {stressorCategories.map(item => (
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
      </div>

      {/* Trend chart */}
      <Card className="bg-white border border-slate-200">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-800">Monthly Stress & Anxiety Vector Trends</h3>
            <p className="text-[10px] text-slate-400">Monthly aggregate variations tracked across final semesters.</p>
          </div>
          <div className="flex items-center gap-3 text-[10px] font-bold">
            <span className="text-gov-blue-600">● Aggregate Stress Score</span>
            <span className="text-gov-teal-600">● Aggregate Anxiety Score</span>
          </div>
        </div>

        <div className="h-60 w-full text-[10px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={monthlyTrendData} margin={{ top: 10, right: 10, left: -30, bottom: 0 }}>
              <XAxis dataKey="month" stroke="#94a3b8" tickLine={false} />
              <YAxis stroke="#94a3b8" tickLine={false} domain={[30, 80]} />
              <Tooltip />
              <Line type="monotone" dataKey="StressScore" stroke="#1d75c7" strokeWidth={2.5} name="Stress Score" />
              <Line type="monotone" dataKey="AnxietyScore" stroke="#0d9488" strokeWidth={2.5} name="Anxiety Score" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
};
export default CampusPulse;
