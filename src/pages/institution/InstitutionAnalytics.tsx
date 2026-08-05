import React from 'react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Table } from '../../components/ui/Table';
import { useMindBridge } from '../../context/MindBridgeContext';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { BarChart3, EyeOff, Lock, AlertCircle } from 'lucide-react';

export const InstitutionAnalytics: React.FC = () => {
  const { departmentsAggregated } = useMindBridge();

  // Year comparison data
  const yearWiseData = [
    { year: '1st Year', StressIndex: 58, BurnoutIndex: 44 },
    { year: '2nd Year', StressIndex: 60, BurnoutIndex: 50 },
    { year: '3rd Year', StressIndex: 72, BurnoutIndex: 65 }, // Peak due to placements/internships
    { year: '4th Year', StressIndex: 64, BurnoutIndex: 58 }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 bg-gov-blue-50 text-gov-blue-600 rounded-xl">
            <BarChart3 className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-slate-900">Comparative Pulse Analytics</h2>
            <p className="text-xs text-slate-500 font-medium">Departmental and year-wise breakdown metrics. Enforces strict privacy rules.</p>
          </div>
        </div>
      </div>

      {/* Privacy Alert */}
      <div className="bg-slate-100 border border-slate-200 rounded-xl p-4 flex gap-3 items-start text-xs text-slate-600 leading-normal">
        <AlertCircle className="h-5 w-5 text-slate-400 flex-shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-slate-800">Privacy Anonymity Guard:</span> Cohorts with fewer than 10 total respondents are automatically excluded or masked to prevent the ability to cross-reference or trace individual identity logs.
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Grid: Department comparison table */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="bg-white border border-slate-200">
            <h3 className="text-xs font-bold text-slate-800 border-b border-slate-100 pb-3 mb-4">
              Departmental Well-being Comparison
            </h3>

            <Table headers={['Department', 'Responses', 'Avg Stress', 'Avg Sleep', 'Burnout Index']}>
              {departmentsAggregated.map((dept, idx) => {
                const isMasked = dept.count < 10;
                return (
                  <tr key={idx} className={isMasked ? 'bg-slate-50 text-slate-400' : ''}>
                    <td className="px-6 py-4 font-bold text-slate-900">
                      {dept.department}
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-700">
                      {dept.count}
                    </td>
                    <td className="px-6 py-4">
                      {isMasked ? (
                        <span className="inline-flex items-center gap-1 text-[10px] text-slate-400 bg-slate-200 px-2 py-0.5 rounded font-bold uppercase">
                          <Lock className="h-3 w-3" />
                          <span>Locked</span>
                        </span>
                      ) : (
                        <span>{dept.averageStress}/100</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {isMasked ? (
                        <span>—</span>
                      ) : (
                        <span>{dept.averageSleep} hrs</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {isMasked ? (
                        <span>—</span>
                      ) : (
                        <span>{dept.averageBurnout}/100</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </Table>
          </Card>
        </div>

        {/* Right Grid: Year Comparison chart */}
        <Card className="bg-white border border-slate-200">
          <h3 className="text-xs font-bold text-slate-800 border-b border-slate-100 pb-3 mb-4">
            Comparison by Academic Year
          </h3>
          
          <div className="h-60 w-full text-[10px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={yearWiseData} margin={{ top: 5, right: 5, left: -30, bottom: 0 }}>
                <XAxis dataKey="year" stroke="#94a3b8" tickLine={false} />
                <YAxis stroke="#94a3b8" tickLine={false} domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="StressIndex" fill="#1d75c7" name="Stress Index" radius={[4, 4, 0, 0]} />
                <Bar dataKey="BurnoutIndex" fill="#0d9488" name="Burnout Index" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          
          <div className="flex justify-center gap-4 text-[10px] font-bold border-t border-slate-100 pt-3 mt-2">
            <span className="text-gov-blue-600">● Stress Index</span>
            <span className="text-gov-teal-600">● Burnout Index</span>
          </div>
        </Card>
      </div>
    </div>
  );
};
export default InstitutionAnalytics;
