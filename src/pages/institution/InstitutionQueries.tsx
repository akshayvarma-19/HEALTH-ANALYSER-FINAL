import React, { useState } from 'react';
import { useMindBridge } from '../../context/MindBridgeContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { CounselorComplaint } from '../../data/dummyData';
import { HelpCircle, CheckCircle2, Clock, MessageSquare, AlertCircle, Filter } from 'lucide-react';

export const InstitutionQueries: React.FC = () => {
  const { complaints, resolveComplaint } = useMindBridge();
  const [selectedFilter, setSelectedFilter] = useState<'All' | 'Pending' | 'Resolved'>('All');
  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [noteInput, setNoteInput] = useState('');

  const filteredComplaints = complaints.filter(c => {
    if (selectedFilter === 'Pending') return c.status !== 'Resolved';
    if (selectedFilter === 'Resolved') return c.status === 'Resolved';
    return true;
  });

  const handleConfirmResolve = (id: string) => {
    resolveComplaint(id, noteInput || 'Action taken and resolved by administration.');
    setResolvingId(null);
    setNoteInput('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <HelpCircle className="h-6 w-6 text-indigo-600" />
            <span>Counselor Queries & Complaint Management</span>
          </h2>
          <p className="text-xs text-slate-500 font-medium">Review, investigate, and resolve grievances submitted by university clinical staff.</p>
        </div>

        {/* Filter buttons */}
        <div className="flex items-center gap-1.5 bg-white border border-slate-200 p-1 rounded-xl shadow-sm text-xs font-semibold">
          <Filter className="h-3.5 w-3.5 text-slate-400 ml-2" />
          {(['All', 'Pending', 'Resolved'] as const).map(f => (
            <button
              key={f}
              onClick={() => setSelectedFilter(f)}
              className={`px-3 py-1 rounded-lg transition-all ${
                selectedFilter === f
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Complaints Directory Table / Cards */}
      <Card className="bg-white border border-slate-200">
        <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-3 mb-4 flex items-center justify-between">
          <span>Active Grievances & Service Requests ({filteredComplaints.length})</span>
          <span className="text-[10px] text-slate-400 font-normal">Real-time status synchronization</span>
        </h3>

        {filteredComplaints.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-xs">
            <AlertCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <span>No complaint queries match the selected filter.</span>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredComplaints.map(c => (
              <div key={c.id} className="p-4 border border-slate-200 rounded-xl bg-slate-50/40 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-900">{c.subject}</span>
                    <Badge variant="primary" className="text-[9px] uppercase">{c.category}</Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    {c.status === 'Resolved' ? (
                      <Badge variant="success">Resolved</Badge>
                    ) : (
                      <Badge variant="warning">Action Required</Badge>
                    )}
                    <span className="text-[10px] text-slate-400">{c.date}</span>
                  </div>
                </div>

                <div className="text-xs text-slate-600 font-medium leading-relaxed">
                  <span className="text-slate-500 font-semibold block mb-0.5">
                    Submitted by: <strong className="text-slate-800">{c.counselorName}</strong> ({c.counselorId})
                  </span>
                  <p className="bg-white p-3 rounded-lg border border-slate-200 text-slate-700 mt-1">
                    {c.description}
                  </p>
                </div>

                {c.status === 'Resolved' ? (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 font-medium flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold block">Resolution Record:</span>
                      <span>{c.resolutionNote}</span>
                    </div>
                  </div>
                ) : resolvingId === c.id ? (
                  <div className="p-3 bg-indigo-50/50 border border-indigo-200 rounded-lg space-y-2">
                    <label className="block text-xs font-bold text-slate-800">Enter Resolution Action Note:</label>
                    <input
                      type="text"
                      placeholder="e.g. Schedule updated, tech support dispatched..."
                      value={noteInput}
                      onChange={e => setNoteInput(e.target.value)}
                      className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2 font-medium focus:outline-none focus:border-indigo-500"
                    />
                    <div className="flex gap-2 justify-end">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-xs"
                        onClick={() => setResolvingId(null)}
                      >
                        Cancel
                      </Button>
                      <Button
                        size="sm"
                        className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                        onClick={() => handleConfirmResolve(c.id)}
                      >
                        Confirm Resolution
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex justify-end">
                    <Button
                      size="sm"
                      className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5"
                      onClick={() => {
                        setResolvingId(c.id);
                        setNoteInput('');
                      }}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Mark Query as Resolved</span>
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

export default InstitutionQueries;
