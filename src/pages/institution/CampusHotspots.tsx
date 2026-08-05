import React from 'react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Table } from '../../components/ui/Table';
import { useMindBridge } from '../../context/MindBridgeContext';
import { EyeOff, AlertTriangle, ShieldCheck, MapPin } from 'lucide-react';

export const CampusHotspots: React.FC = () => {
  const { hotspots } = useMindBridge();

  const getRiskBadge = (level: string) => {
    if (level === 'High') return 'danger';
    if (level === 'Medium') return 'warning';
    return 'success';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 bg-gov-blue-50 text-gov-blue-600 rounded-xl">
            <MapPin className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-slate-900">Campus Stress Hotspots</h2>
            <p className="text-xs text-slate-500 font-medium">De-identified aggregate analysis of stress indicators by residence dorms and departments.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Hotspots Map blocks list */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="bg-white border border-slate-200">
            <h3 className="text-xs font-bold text-slate-800 border-b border-slate-100 pb-3 mb-4">
              Stress Levels by Location
            </h3>

            <Table headers={['Campus Location', 'Type', 'Average Stress Index', 'Status']}>
              {hotspots.map((spot, idx) => (
                <tr key={idx} className={spot.stressLevel === 'High' ? 'bg-red-50/5' : ''}>
                  <td className="px-6 py-4 font-bold text-slate-900 flex items-center gap-2">
                    <MapPin className={`h-4 w-4 ${spot.stressLevel === 'High' ? 'text-red-500' : 'text-slate-400'}`} />
                    <span>{spot.location}</span>
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant="neutral">{spot.type}</Badge>
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-700">
                    {spot.avgScore} / 100
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant={getRiskBadge(spot.stressLevel)}>
                      {spot.stressLevel}
                    </Badge>
                  </td>
                </tr>
              ))}
            </Table>
          </Card>
        </div>

        {/* Right Info pane: allocate resources action */}
        <div className="space-y-4 text-xs text-slate-600 leading-relaxed">
          <Card className="space-y-4 bg-white border border-slate-200">
            <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2">
              Actionable Recommendations
            </h3>
            <p>
              Based on active aggregate hotspots, the following actions are recommended for resource distribution:
            </p>
            
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl bg-slate-50/50 p-3 space-y-3">
              <div className="space-y-1">
                <span className="font-bold text-slate-800">CSE & Hostel Block A Support:</span>
                <p className="text-[10px] text-slate-500">
                  Stress averages exceed 70/100. Action: Dispatch on-site weekly peer mindfulness guides and extend evening counselor slots.
                </p>
              </div>
              <div className="space-y-1 pt-2">
                <span className="font-bold text-slate-800">Hostel Block C:</span>
                <p className="text-[10px] text-slate-500">
                  Action: Introduce localized sleep hygiene seminar series to address aggregated night patterns drop.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
export default CampusHotspots;
