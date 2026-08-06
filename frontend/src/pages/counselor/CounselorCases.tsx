import React, { useEffect, useState } from 'react';
import { Activity, Clock, FolderHeart, RefreshCw, Sparkles } from 'lucide-react';
import { apiClient } from '../../api/client';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

type ActiveCase = {
  id: string;
  studentId: string;
  studentName: string;
  diagnosticSummary: string;
  metrics: { stressLevel: string; anxietyScore: number; anxietySeverity: string; depressionIndicator: number; overallRisk: string };
  recommendations: string[];
  status: string;
  priority: string;
  updatedAt: string;
  timeline: { id: string; type: string; description: string; createdAt: string }[];
};

export const CounselorCases: React.FC = () => {
  const [cases, setCases] = useState<ActiveCase[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const loadCases = async () => {
    setLoading(true);
    try {
      const result = await apiClient.getCounselorCases();
      setCases(result.cases || []);
      setSelectedId(current => result.cases?.some((item: ActiveCase) => item.id === current) ? current : result.cases?.[0]?.id || '');
      setError('');
    } catch (err: any) { setError(err?.message || 'Could not load active cases.'); } finally { setLoading(false); }
  };
  useEffect(() => { void loadCases(); const interval = window.setInterval(() => { void loadCases(); }, 15000); return () => window.clearInterval(interval); }, []);
  const selected = cases.find(item => item.id === selectedId);
  const riskVariant = (risk: string) => risk === 'HIGH' ? 'danger' as const : risk === 'MEDIUM' ? 'warning' as const : 'success' as const;

  return <div className="space-y-6">
    <div className="flex justify-between gap-4 items-start"><div><h2 className="text-xl md:text-2xl font-bold text-slate-900 flex items-center gap-2"><FolderHeart className="h-6 w-6 text-indigo-600" />Student Active Case Files</h2><p className="text-xs text-slate-500 font-medium">Live AI consultation cases, risk metrics, recommendations, and counselor timeline.</p></div><Button size="sm" onClick={() => void loadCases()}><RefreshCw className="h-4 w-4" />Refresh</Button></div>
    {error && <p className="text-xs text-red-600">{error}</p>}
    {loading && !cases.length ? <p className="py-8 text-center text-xs text-slate-500">Loading live cases…</p> : <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      <Card className="lg:col-span-1 bg-white border border-slate-200"><h3 className="text-xs font-bold mb-3">Active Cases ({cases.length})</h3>{cases.length ? <div className="space-y-2">{cases.map(item => <button key={item.id} type="button" onClick={() => setSelectedId(item.id)} className={`w-full text-left p-3 rounded-lg border ${item.id === selectedId ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200'}`}><div className="flex justify-between gap-2"><span className="font-bold text-xs">{item.studentName}</span><Badge variant={riskVariant(item.priority)}>{item.priority}</Badge></div><p className="text-[10px] text-slate-500 mt-1">{item.studentId}</p></button>)}</div> : <p className="text-xs text-slate-500">No active AI consultation cases assigned.</p>}</Card>
      <Card className="lg:col-span-3 bg-white border border-slate-200">{selected ? <div className="space-y-6"><div className="flex justify-between"><div><h3 className="font-bold text-slate-900">{selected.studentName}</h3><p className="text-xs text-slate-500">{selected.studentId} · {selected.status}</p></div><Badge variant={riskVariant(selected.priority)}>{selected.priority} priority</Badge></div><div className="p-4 border rounded-xl bg-slate-50"><p className="text-xs font-bold mb-2"><Sparkles className="inline h-4 w-4 text-indigo-600 mr-1" />AI Diagnostic Summary</p><p className="text-xs text-slate-700 leading-relaxed">{selected.diagnosticSummary}</p></div><div className="grid grid-cols-2 md:grid-cols-4 gap-3">{[['Stress', selected.metrics.stressLevel], ['Anxiety', `${selected.metrics.anxietyScore}/21`], ['Depression indicator', `${selected.metrics.depressionIndicator}/100`], ['Overall risk', selected.metrics.overallRisk]].map(([label, value]) => <div key={label} className="border rounded-lg p-3"><p className="text-[10px] text-slate-400">{label}</p><p className="font-bold text-sm">{value}</p></div>)}</div><div><p className="text-xs font-bold mb-2">AI Recommendations</p><ul className="space-y-1">{selected.recommendations.map(item => <li key={item} className="text-xs text-slate-700">• {item}</li>)}</ul></div><div><p className="text-xs font-bold mb-3"><Clock className="inline h-4 w-4 mr-1" />Complete Case Timeline</p><div className="space-y-3 border-l pl-4">{selected.timeline.map(event => <div key={event.id}><p className="text-xs font-semibold">{event.type} · {new Date(event.createdAt).toLocaleString()}</p><p className="text-xs text-slate-600">{event.description}</p></div>)}</div></div></div> : <p className="text-xs text-slate-500">Select a case to view its live details.</p>}</Card>
    </div>}
  </div>;
};
export default CounselorCases;