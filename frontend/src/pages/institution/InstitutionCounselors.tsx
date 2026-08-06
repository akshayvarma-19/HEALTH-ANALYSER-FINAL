import React from 'react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Table } from '../../components/ui/Table';
import { useMindBridge } from '../../context/MindBridgeContext';
import { Users, PhoneCall, Award, Calendar } from 'lucide-react';

export const InstitutionCounselors: React.FC = () => {
  const { counselors } = useMindBridge();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl md:text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Users className="h-6 w-6 text-gov-blue-600" />
          <span>Counselor Caseload Manager</span>
        </h2>
        <p className="text-xs text-slate-500 font-medium">Monitor active shifts, rating details, and current caseload allocations.</p>
      </div>

      <Card className="bg-white border border-slate-200">
        <h3 className="text-xs font-bold text-slate-800 border-b border-slate-100 pb-3 mb-4">
          Active Counselor Roster
        </h3>

        <Table headers={['Counselor Name', 'Status', 'Workload Capacity', 'Rating', 'Clinical Specialty']}>
          {counselors.map(c => (
            <tr key={c.id}>
              <td className="px-6 py-4 flex items-center gap-3">
                <img
                  src={c.image}
                  alt={c.name}
                  className="h-10 w-10 rounded-full object-cover border border-slate-200 flex-shrink-0"
                />
                <div>
                  <div className="font-bold text-slate-900">{c.name}</div>
                  <span className="text-[9px] text-slate-400 font-semibold block mt-0.5">Lang: {c.languages.slice(0,2).join(', ')}</span>
                </div>
              </td>
              <td className="px-6 py-4">
                <Badge variant={c.status === 'Available' ? 'success' : 'warning'}>
                  {c.status}
                </Badge>
              </td>
              <td className="px-6 py-4">
                <div className="space-y-1 w-28">
                  <div className="flex justify-between items-center text-[10px] text-slate-500 font-bold">
                    <span>{c.workload}%</span>
                    <span>Capacity</span>
                  </div>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${c.workload > 80 ? 'bg-red-500' : 'bg-gov-teal-600'}`}
                      style={{ width: `${c.workload}%` }}
                    />
                  </div>
                </div>
              </td>
              <td className="px-6 py-4 font-semibold text-slate-700">
                ★ {c.rating}
              </td>
              <td className="px-6 py-4">
                <div className="flex flex-wrap gap-1">
                  {c.specialties.map((s, idx) => (
                    <span 
                      key={idx}
                      className="text-[9px] bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded text-slate-600 font-semibold"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </td>
            </tr>
          ))}
        </Table>
      </Card>
    </div>
  );
};
export default InstitutionCounselors;
