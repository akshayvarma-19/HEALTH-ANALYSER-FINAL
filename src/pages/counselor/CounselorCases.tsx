import React, { useState } from 'react';
import { useMindBridge } from '../../context/MindBridgeContext';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import {
  FolderHeart,
  Calendar,
  Activity,
  Heart,
  TrendingUp,
  Info,
  Clock,
  ChevronRight,
  ShieldCheck,
  FileSpreadsheet
} from 'lucide-react';
export const CounselorCases: React.FC = () => {
  const { assessments, counselorNotes, dailyLogs } = useMindBridge();
  const [selectedCaseId, setSelectedCaseId] = useState<string>(
    assessments[0]?.studentId || 'STU-4912'
  );
  const [activeTab, setActiveTab] = useState<'trends' | 'timeline' | 'ai' | 'notes'>('trends');

  // Distinct list of cases (Student IDs)
  const distinctCases = Array.from(new Set(assessments.map(a => a.studentId)));

  const activeCaseAssessments = assessments.filter(a => a.studentId === selectedCaseId);
  const latestAssessment = activeCaseAssessments[0];
  const activeCaseNotes = counselorNotes.filter(n => n.studentId === selectedCaseId);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <FolderHeart className="h-6 w-6 text-gov-blue-600" />
            <span>Anonymized Student Case Files</span>
          </h2>
          <p className="text-xs text-slate-500 font-medium">Study long-term student wellness timelines, logs, and clinical history.</p>
        </div>
        <div className="flex items-center gap-1 text-[10px] text-slate-500 bg-white border border-slate-200 px-3 py-1.5 rounded-lg shadow-sm">
          <ShieldCheck className="h-4.5 w-4.5 text-gov-teal-600" />
          <span>Locked clinical credentials active</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Side: Case Directory List */}
        <div className="lg:col-span-1 space-y-3">
          <Card className="bg-white border border-slate-200 p-4">
            <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-3">Case Directory</h3>
            <div className="space-y-2">
              {distinctCases.map(id => {
                const isSelected = selectedCaseId === id;
                const caseAssessments = assessments.filter(a => a.studentId === id);
                const latest = caseAssessments[0];
                return (
                  <div
                    key={id}
                    onClick={() => setSelectedCaseId(id)}
                    className={`p-3 rounded-xl border text-left cursor-pointer transition-all flex flex-col gap-1.5 ${
                      isSelected
                        ? 'border-gov-blue-500 bg-gov-blue-50/15'
                        : 'border-slate-200 bg-white hover:bg-slate-50/40'
                    }`}
                  >
                    <div className="flex justify-between items-center text-xs font-bold">
                      <span className="text-slate-900">{id === 'STU-CURRENT' ? 'STU-CURRENT (Active)' : id}</span>
                      {latest && (
                        <Badge variant={latest.isCrisis ? 'danger' : latest.wellnessScore >= 70 ? 'success' : 'warning'}>
                          Score {latest.wellnessScore}
                        </Badge>
                      )}
                    </div>
                    <span className="text-[9px] text-slate-400 font-semibold block">Last Checked: {latest?.date || 'Today'}</span>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Right Side: Case Details Workspace */}
        <div className="lg:col-span-3">
          <Card className="bg-white border border-slate-200 h-full flex flex-col">
            {/* Header Area */}
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-800">
                  Case Record: {selectedCaseId === 'STU-CURRENT' ? 'STU-CURRENT (Active)' : selectedCaseId}
                </h3>
                <p className="text-[10px] text-slate-500 font-semibold">Anonymized parameters | Enrolled Department: Computer Science</p>
              </div>
              {latestAssessment && (
                <div className="flex items-center gap-2">
                  <Badge variant={latestAssessment.isCrisis ? 'danger' : 'neutral'}>
                    Risk Status: {latestAssessment.isCrisis ? 'CRITICAL - HIGH' : latestAssessment.stressLevel}
                  </Badge>
                </div>
              )}
            </div>

            {/* Tab selection */}
            <div className="flex border-b border-slate-100 bg-slate-50/30">
              {[
                { id: 'trends', label: 'Wellness Trends', icon: Activity },
                { id: 'timeline', label: 'Case Timeline', icon: Clock },
                { id: 'ai', label: 'AI Diagnostic', icon: Info },
                { id: 'notes', label: 'Clinical Notes', icon: FileSpreadsheet }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-4 py-3 font-bold text-xs border-b-2 flex items-center gap-1.5 focus:outline-none transition-all ${
                    activeTab === tab.id
                      ? 'border-gov-blue-600 text-gov-blue-600 bg-white'
                      : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50/30'
                  }`}
                >
                  <tab.icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>

            {/* Tab Contents */}
            <div className="p-6 flex-1 text-xs text-slate-600 leading-relaxed">
              
              {/* Wellness Trends */}
              {activeTab === 'trends' && (
                <div className="space-y-5 animate-in fade-in duration-200">
                  <div>
                    <h4 className="font-bold text-slate-800">Mood & Sleep Metrics Tracking</h4>
                    <p className="text-[10px] text-slate-400">Values aggregated over recent habit check-ins.</p>
                  </div>
                  
                  {/* Summary Metric Cards */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                      <span className="text-[9px] text-slate-400 font-bold uppercase block">Average Mood</span>
                      <span className="text-base font-extrabold text-gov-blue-600">
                        {dailyLogs.length > 0
                          ? (dailyLogs.reduce((acc, curr) => acc + curr.mood, 0) / dailyLogs.length).toFixed(1)
                          : 'N/A'} / 5
                      </span>
                    </div>
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                      <span className="text-[9px] text-slate-400 font-bold uppercase block">Average Sleep</span>
                      <span className="text-base font-extrabold text-gov-teal-600">
                        {dailyLogs.length > 0
                          ? (dailyLogs.reduce((acc, curr) => acc + curr.sleepHours, 0) / dailyLogs.length).toFixed(1)
                          : 'N/A'} hrs
                      </span>
                    </div>
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                      <span className="text-[9px] text-slate-400 font-bold uppercase block">Stress Index</span>
                      <span className="text-base font-extrabold text-amber-600">
                        {latestAssessment?.stressLevel || 'Moderate'}
                      </span>
                    </div>
                  </div>

                  {/* Detailed Log Table */}
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-slate-700 block">Daily Log History</span>
                    <div className="border border-slate-200 rounded-xl overflow-hidden">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 border-b border-slate-200 text-[10px] text-slate-500 font-bold uppercase">
                          <tr>
                            <th className="p-2.5">Date</th>
                            <th className="p-2.5">Mood Rating</th>
                            <th className="p-2.5">Sleep Hours</th>
                            <th className="p-2.5">Water Intake</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-medium text-slate-600">
                          {dailyLogs.slice(0, 5).map((log, idx) => (
                            <tr key={idx} className="hover:bg-slate-50/50">
                              <td className="p-2.5">{log.date}</td>
                              <td className="p-2.5 font-bold text-gov-blue-600">{log.mood} / 5</td>
                              <td className="p-2.5 font-bold text-gov-teal-600">{log.sleepHours} hrs</td>
                              <td className="p-2.5">{log.waterIntake} ml</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* Case Timeline */}
              {activeTab === 'timeline' && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  <h4 className="font-bold text-slate-800">Chronological Event logs</h4>
                  
                  <div className="relative border-l border-slate-200 pl-4 ml-2 space-y-5 pt-2">
                    {/* Diagnostic evaluation event */}
                    {latestAssessment && (
                      <div className="relative">
                        <span className="absolute -left-[21px] top-0 h-3 w-3 rounded-full bg-gov-blue-600 border border-white" />
                        <div className="flex items-center gap-2 font-bold text-slate-700">
                          <Calendar className="h-3.5 w-3.5" />
                          <span>{latestAssessment.date}</span>
                          <Badge variant="primary" className="text-[9px]">AI Diagnostic Checklist</Badge>
                        </div>
                        <p className="text-slate-500 mt-1">
                          Completed AI consultation. Wellness rating scored at {latestAssessment.wellnessScore}/100.
                        </p>
                      </div>
                    )}

                    {/* Note entries */}
                    {activeCaseNotes.map(n => (
                      <div key={n.id} className="relative">
                        <span className="absolute -left-[21px] top-0 h-3 w-3 rounded-full bg-gov-teal-600 border border-white" />
                        <div className="flex items-center gap-2 font-bold text-slate-700">
                          <Calendar className="h-3.5 w-3.5" />
                          <span>{n.date}</span>
                          <Badge variant="secondary" className="text-[9px]">Counseling Session Log</Badge>
                        </div>
                        <p className="text-slate-500 mt-1 line-clamp-2">
                          {n.text}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* AI Diagnostics Summary */}
              {activeTab === 'ai' && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  {latestAssessment ? (
                    <>
                      <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
                        <span className="font-bold text-slate-800">Summary Analysis:</span>
                        <p className="text-slate-600 leading-relaxed">{latestAssessment.aiSummary}</p>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <span className="text-[9px] text-slate-400 uppercase font-bold">Recommended Counselor</span>
                          <span className="font-semibold text-slate-800 block mt-0.5">Ananya Sen (Crisis Specialist)</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-slate-400 uppercase font-bold">Self-Harm Risk Flags</span>
                          <span className={`font-extrabold block mt-0.5 ${latestAssessment.answers.safety === 'Yes' ? 'text-red-600' : 'text-slate-800'}`}>
                            {latestAssessment.answers.safety}
                          </span>
                        </div>
                      </div>
                    </>
                  ) : (
                    <p className="text-slate-500">No assessments logged for this case file.</p>
                  )}
                </div>
              )}

              {/* Counselor Notes History */}
              {activeTab === 'notes' && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  <h4 className="font-bold text-slate-800">Session Logs Directory</h4>
                  
                  {activeCaseNotes.length === 0 ? (
                    <p className="text-slate-500">No clinical session notes entered yet. Open 'Session Notes' tab to add a record.</p>
                  ) : (
                    <div className="space-y-4">
                      {activeCaseNotes.map(n => (
                        <div key={n.id} className="p-4 border border-slate-200 rounded-xl bg-white space-y-2">
                          <div className="flex justify-between items-center text-xs font-bold text-slate-800">
                            <span>Logged on {n.date}</span>
                            <div className="flex gap-1">
                              {n.tags.map((tag, idx) => (
                                <Badge key={idx} variant="primary" className="text-[8px]">
                                  {tag}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          <p className="text-slate-600 leading-normal font-medium">{n.text}</p>
                          {n.followUpDate && (
                            <span className="block text-[9px] text-amber-600 font-bold bg-amber-50 w-fit px-2 py-0.5 rounded border border-amber-200">
                              Follow-up reminder set: {n.followUpDate}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
export default CounselorCases;
