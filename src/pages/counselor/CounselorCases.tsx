import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useMindBridge } from '../../context/MindBridgeContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import {
  FolderHeart,
  Calendar,
  Activity,
  Info,
  Clock,
  ShieldCheck,
  Video,
  Sparkles,
  CheckCircle2,
  X,
  AlertTriangle
} from 'lucide-react';

export const CounselorCases: React.FC = () => {
  const location = useLocation();
  const { assessments, appointments } = useMindBridge();

  // Read studentId from query params if passed (e.g. ?studentId=STU-101)
  const queryParams = new URLSearchParams(location.search);
  const paramStudentId = queryParams.get('studentId');

  const distinctCases = Array.from(new Set([
    ...assessments.map(a => a.studentId),
    ...appointments.map(a => a.studentId)
  ]));

  const [selectedCaseId, setSelectedCaseId] = useState<string>(
    paramStudentId || distinctCases[0] || 'STU-101'
  );
  const [activeTab, setActiveTab] = useState<'ai' | 'trends' | 'timeline'>('ai');
  const [isSessionActive, setIsSessionActive] = useState(false);

  useEffect(() => {
    if (paramStudentId && distinctCases.includes(paramStudentId)) {
      setSelectedCaseId(paramStudentId);
    }
  }, [paramStudentId]);

  const activeCaseAssessments = assessments.filter(a => a.studentId === selectedCaseId);
  const latestAssessment = activeCaseAssessments[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <FolderHeart className="h-6 w-6 text-indigo-600" />
            <span>Student Active Case Files</span>
          </h2>
          <p className="text-xs text-slate-500 font-medium">Real-time clinical history, AI consultation data, and tele-health workspace.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-2 px-4 py-2 shadow-sm"
            onClick={() => setIsSessionActive(true)}
          >
            <Video className="h-4 w-4" />
            <span>Join Tele-Session</span>
          </Button>
          <div className="hidden md:flex items-center gap-1 text-[10px] text-slate-500 bg-white border border-slate-200 px-3 py-1.5 rounded-lg shadow-sm">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <span>HIPAA Encrypted</span>
          </div>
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
                        ? 'border-indigo-500 bg-indigo-50/20 shadow-sm'
                        : 'border-slate-200 bg-white hover:bg-slate-50/50'
                    }`}
                  >
                    <div className="flex justify-between items-center text-xs font-bold">
                      <span className="text-slate-900">{id}</span>
                      {latest && (
                        <Badge variant={latest.isCrisis ? 'danger' : latest.wellnessScore >= 70 ? 'success' : 'warning'}>
                          Score {latest.wellnessScore}
                        </Badge>
                      )}
                    </div>
                    <span className="text-[9px] text-slate-400 font-semibold block">Assessment Date: {latest?.date || 'Today'}</span>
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
                  Case Record: {selectedCaseId}
                </h3>
                <p className="text-[10px] text-slate-500 font-semibold">Real-time synchronized student assessment file</p>
              </div>
              {latestAssessment && (
                <div className="flex items-center gap-2">
                  <Badge variant={latestAssessment.isCrisis ? 'danger' : 'neutral'}>
                    Risk Status: {latestAssessment.isCrisis ? 'CRITICAL - HIGH' : latestAssessment.stressLevel}
                  </Badge>
                  <Button
                    size="sm"
                    className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5"
                    onClick={() => setIsSessionActive(true)}
                  >
                    <Video className="h-3.5 w-3.5" />
                    <span>Join Session</span>
                  </Button>
                </div>
              )}
            </div>

            {/* Tab selection (No Clinical Notes tab) */}
            <div className="flex border-b border-slate-100 bg-slate-50/30">
              {[
                { id: 'ai', label: 'AI Diagnostic Data', icon: Info },
                { id: 'trends', label: 'Stress & Risk Metrics', icon: Activity },
                { id: 'timeline', label: 'Case Timeline', icon: Clock }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-4 py-3 font-bold text-xs border-b-2 flex items-center gap-1.5 focus:outline-none transition-all ${
                    activeTab === tab.id
                      ? 'border-indigo-600 text-indigo-600 bg-white'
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
              
              {/* AI Diagnostic Data (Submitted from Student Portal) */}
              {activeTab === 'ai' && (
                <div className="space-y-5 animate-in fade-in duration-200">
                  {latestAssessment ? (
                    <>
                      <div className="flex items-center justify-between p-3.5 bg-indigo-50/40 border border-indigo-100 rounded-xl">
                        <div className="flex items-center gap-2">
                          <Sparkles className="h-5 w-5 text-indigo-600" />
                          <span className="font-bold text-slate-800 text-xs">AI Consultation Summary</span>
                        </div>
                        <span className="text-[10px] font-semibold text-slate-500">Submitted on: {latestAssessment.date}</span>
                      </div>

                      {/* AI Summary Box */}
                      <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                        <span className="font-bold text-slate-800 block text-xs">Diagnostic Assessment Summary:</span>
                        <p className="text-slate-700 leading-relaxed text-xs">{latestAssessment.aiSummary}</p>
                      </div>

                      {/* Risk Score & Key Metrics Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                          <span className="text-[9px] text-slate-400 font-bold uppercase">Wellness Score</span>
                          <div className="text-xl font-extrabold text-indigo-600">{latestAssessment.wellnessScore} / 100</div>
                        </div>
                        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                          <span className="text-[9px] text-slate-400 font-bold uppercase">Stress Category</span>
                          <div className="text-xl font-extrabold text-amber-600">{latestAssessment.stressLevel}</div>
                        </div>
                        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                          <span className="text-[9px] text-slate-400 font-bold uppercase">Safety Risk Flag</span>
                          <div className={`text-xl font-extrabold ${latestAssessment.answers?.safety === 'Yes' ? 'text-red-600' : 'text-emerald-600'}`}>
                            {latestAssessment.answers?.safety === 'Yes' ? 'CRITICAL YES' : 'Clear / No'}
                          </div>
                        </div>
                      </div>

                      {/* AI Recommendations */}
                      <div className="space-y-2">
                        <span className="font-bold text-slate-800 text-xs block">AI Clinical Recommendations:</span>
                        <div className="space-y-1.5">
                          {latestAssessment.suggestedActivities.map((act, idx) => (
                            <div key={idx} className="flex items-center gap-2 p-2.5 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-700">
                              <CheckCircle2 className="h-4 w-4 text-teal-600 flex-shrink-0" />
                              <span>{act}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="py-12 text-center text-slate-400">
                      No AI consultations submitted yet for student {selectedCaseId}.
                    </div>
                  )}
                </div>
              )}

              {/* Stress & Risk Metrics (No Water or Mood Ratings) */}
              {activeTab === 'trends' && (
                <div className="space-y-5 animate-in fade-in duration-200">
                  <div>
                    <h4 className="font-bold text-slate-800">Student Stress & Risk Level Overview</h4>
                    <p className="text-[10px] text-slate-400">Clinical risk metrics compiled from latest AI consultations.</p>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                      <span className="text-xs font-bold text-slate-800 block">Overall Wellness Index</span>
                      <div className="text-2xl font-black text-indigo-600">
                        {latestAssessment ? `${latestAssessment.wellnessScore} / 100` : 'N/A'}
                      </div>
                      <p className="text-[10px] text-slate-500">{latestAssessment?.whyThisScore || 'Based on latest AI evaluation.'}</p>
                    </div>

                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                      <span className="text-xs font-bold text-slate-800 block">Current Stress Status</span>
                      <div className="text-2xl font-black text-amber-600">
                        {latestAssessment ? latestAssessment.stressLevel : 'Moderate'}
                      </div>
                      <p className="text-[10px] text-slate-500">Confidence Rating: {latestAssessment?.confidence || 90}%</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Case Timeline */}
              {activeTab === 'timeline' && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  <h4 className="font-bold text-slate-800">Chronological Case Events</h4>
                  
                  <div className="relative border-l border-slate-200 pl-4 ml-2 space-y-5 pt-2">
                    {latestAssessment && (
                      <div className="relative">
                        <span className="absolute -left-[21px] top-0 h-3 w-3 rounded-full bg-indigo-600 border border-white" />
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
                  </div>
                </div>
              )}

            </div>
          </Card>
        </div>
      </div>

      {/* Live Tele-Session Video Modal */}
      {isSessionActive && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full p-6 space-y-4 text-white relative shadow-2xl">
            <button
              onClick={() => setIsSessionActive(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 text-indigo-400 font-bold text-sm">
              <Video className="h-5 w-5 animate-pulse text-indigo-400" />
              <span>Live Virtual Counseling Room — {selectedCaseId}</span>
            </div>

            <div className="h-64 bg-slate-950 border border-slate-800 rounded-xl flex flex-col items-center justify-center gap-3 relative overflow-hidden">
              <div className="absolute top-3 left-3 bg-red-500/20 text-red-400 border border-red-500/30 px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1">
                <span className="h-2 w-2 bg-red-500 rounded-full animate-ping" />
                <span>LIVE SESSION CONNECTED</span>
              </div>
              <div className="h-20 w-20 bg-indigo-600/30 text-indigo-400 rounded-full flex items-center justify-center text-3xl font-extrabold border border-indigo-500/40">
                {selectedCaseId}
              </div>
              <p className="text-xs text-slate-400">Encrypted HD Video & Audio Stream Active</p>
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-slate-400">Session duration: 00:04:12</span>
              <Button
                className="bg-red-600 hover:bg-red-700 text-white font-bold text-xs px-4 py-2"
                onClick={() => setIsSessionActive(false)}
              >
                End Tele-Consultation
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default CounselorCases;
