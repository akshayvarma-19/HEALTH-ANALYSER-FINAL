import React, { useState } from 'react';
import { useMindBridge } from '../../context/MindBridgeContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { CounselorComplaint } from '../../data/dummyData';
import { MessageSquareWarning, Send, Clock, CheckCircle2, AlertCircle } from 'lucide-react';

export const CounselorComplaints: React.FC = () => {
  const { complaints, submitComplaint, activeUser } = useMindBridge();

  const [category, setCategory] = useState<CounselorComplaint['category']>('Workload');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');

  // Filter complaints logged by current counselor or all counselor complaints
  const myComplaints = complaints.filter(
    c => c.counselorId === activeUser.id || c.counselorName === activeUser.name
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) return;

    submitComplaint(category, subject, description);
    setSubject('');
    setDescription('');
  };

  const getStatusBadge = (status: CounselorComplaint['status']) => {
    if (status === 'Resolved') return <Badge variant="success">Resolved</Badge>;
    if (status === 'In Review') return <Badge variant="warning">In Review</Badge>;
    return <Badge variant="neutral">Pending</Badge>;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <MessageSquareWarning className="h-6 w-6 text-indigo-600" />
            <span>Counselor Complaints & Queries</span>
          </h2>
          <p className="text-xs text-slate-500 font-medium">Lodge feedback, workload concerns, or technical queries directly to campus administration.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Submit Form */}
        <Card className="lg:col-span-1 bg-white border border-slate-200">
          <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-3 mb-4 flex items-center gap-2">
            <Send className="h-4 w-4 text-indigo-600" />
            <span>Submit New Complaint</span>
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value as any)}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5 font-medium text-slate-800 focus:outline-none focus:border-indigo-500"
              >
                <option value="Workload">Workload & Session Queue</option>
                <option value="Infrastructure">Infrastructure & Room Facilities</option>
                <option value="Student Behavior">Student Safety / Behavior Flag</option>
                <option value="Technical">Technical / Portal Issue</option>
                <option value="Other">Other Query</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Subject</label>
              <Input
                placeholder="Brief summary of issue..."
                value={subject}
                onChange={e => setSubject(e.target.value)}
                required
                className="text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Detailed Description</label>
              <textarea
                rows={4}
                placeholder="Describe your issue or request in detail..."
                value={description}
                onChange={e => setDescription(e.target.value)}
                required
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5 font-medium text-slate-800 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-2.5">
              Submit Complaint to Administration
            </Button>
          </form>
        </Card>

        {/* Complaints History List */}
        <Card className="lg:col-span-2 bg-white border border-slate-200 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-3 mb-4 flex items-center justify-between">
              <span>Your Logged Complaints ({myComplaints.length})</span>
              <span className="text-[10px] text-slate-400 font-normal">Real-time administration updates</span>
            </h3>

            {myComplaints.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-xs">
                <AlertCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <span>No complaints or queries logged yet.</span>
              </div>
            ) : (
              <div className="space-y-3">
                {myComplaints.map(c => (
                  <div key={c.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-900">{c.subject}</span>
                        <Badge variant="primary" className="text-[9px] uppercase">{c.category}</Badge>
                      </div>
                      {getStatusBadge(c.status)}
                    </div>

                    <p className="text-xs text-slate-600 font-medium leading-relaxed">{c.description}</p>

                    {c.resolutionNote && (
                      <div className="mt-2 p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 font-medium flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold block">Institution Admin Response:</span>
                          <span>{c.resolutionNote}</span>
                        </div>
                      </div>
                    )}

                    <div className="text-[10px] text-slate-400 flex items-center gap-2 pt-1">
                      <Clock className="h-3 w-3" />
                      <span>Logged on {c.date}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default CounselorComplaints;
