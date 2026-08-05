import React, { useState } from 'react';
import { useMindBridge } from '../../context/MindBridgeContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Table } from '../../components/ui/Table';
import { Modal } from '../../components/ui/Modal';
import {
  ListOrdered,
  PhoneCall,
  CheckCircle,
  Eye,
  AlertTriangle,
  Info,
  Clock
} from 'lucide-react';

export const CounselorQueue: React.FC = () => {
  const { queue, assessments, joinQueueCall, completeQueueCall } = useMindBridge();
  const [selectedAssessmentId, setSelectedAssessmentId] = useState<string | null>(null);

  const activeAssessment = assessments.find(a => a.id === selectedAssessmentId);

  const handleJoinCall = (id: string) => {
    joinQueueCall(id);
  };

  const handleCompleteCall = (id: string) => {
    completeQueueCall(id);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl md:text-2xl font-bold text-slate-900 flex items-center gap-2">
          <ListOrdered className="h-6 w-6 text-gov-blue-600" />
          <span>Active Waiting Queue</span>
        </h2>
        <p className="text-xs text-slate-500 font-medium">Real-time triage queue sorted automatically by safety risk levels and wait duration.</p>
      </div>

      <Card className="bg-white border border-slate-200">
        <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-4">
          <h3 className="text-sm font-bold text-slate-800">Queue Listing</h3>
          <Badge variant="neutral" className="font-semibold text-slate-700">
            Total Waiting: {queue.length}
          </Badge>
        </div>

        {queue.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-500 flex flex-col items-center gap-2">
            <CheckCircle className="h-8 w-8 text-gov-teal-600" />
            <span>The queue is currently empty.</span>
          </div>
        ) : (
          <Table headers={['Student ID', 'Risk Priority', 'Wait Time', 'Triage Reason', 'Actions']}>
            {queue.map(item => (
              <tr 
                key={item.id}
                className={item.riskLevel === 'High' ? 'bg-red-50/10 border-l-4 border-l-red-500' : ''}
              >
                <td className="px-6 py-4 font-bold text-slate-900">{item.id}</td>
                <td className="px-6 py-4">
                  <Badge variant={item.riskLevel === 'High' ? 'danger' : item.riskLevel === 'Medium' ? 'warning' : 'neutral'}>
                    {item.riskLevel}
                  </Badge>
                </td>
                <td className="px-6 py-4 font-semibold text-slate-700">{item.waitTime} Mins</td>
                <td className="px-6 py-4 text-xs text-slate-500 max-w-sm truncate" title={item.reason}>
                  {item.reason}
                </td>
                <td className="px-6 py-4 flex items-center gap-2.5">
                  <Button
                    variant="outline"
                    size="sm"
                    className="py-1 px-2 text-[10px] gap-1 focus:outline-none"
                    onClick={() => setSelectedAssessmentId(item.assessmentId)}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Diagnostics</span>
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    className="py-1.5 px-3 text-[10px] gap-1 focus:outline-none"
                    onClick={() => handleJoinCall(item.id)}
                  >
                    <PhoneCall className="h-3.5 w-3.5" />
                    <span>Join Session</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="py-1.5 px-2 text-[10px] text-slate-500 hover:text-slate-700"
                    onClick={() => handleCompleteCall(item.id)}
                  >
                    Resolve
                  </Button>
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Card>

      {/* Triage Diagnostic Questionnaire Modal */}
      <Modal
        isOpen={!!selectedAssessmentId}
        onClose={() => setSelectedAssessmentId(null)}
        title="Student Diagnostic Answers"
        footer={
          <Button
            variant="primary"
            size="sm"
            onClick={() => setSelectedAssessmentId(null)}
            className="text-xs"
          >
            Dismiss
          </Button>
        }
      >
        {activeAssessment ? (
          <div className="space-y-4 text-xs">
            {/* AI Summary */}
            <div className="p-3.5 bg-gov-blue-50/50 border border-gov-blue-200 rounded-xl space-y-1">
              <span className="font-bold text-slate-800 flex items-center gap-1">
                <Info className="h-4 w-4 text-gov-blue-600" />
                <span>AI Clinical Summary</span>
              </span>
              <p className="text-slate-600 leading-relaxed pt-1">{activeAssessment.aiSummary}</p>
            </div>

            {/* Checklist results */}
            <div className="space-y-2">
              <h4 className="font-bold text-slate-800">Raw Answers Checklist:</h4>
              <div className="grid grid-cols-2 gap-3 bg-slate-50 border border-slate-200 rounded-xl p-3">
                <div>
                  <span className="text-slate-400 block text-[9px] uppercase font-bold">General Mood</span>
                  <span className="font-semibold text-slate-800">{activeAssessment.answers.mood} / 5</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[9px] uppercase font-bold">Sleep Log</span>
                  <span className="font-semibold text-slate-800">{activeAssessment.answers.sleep} Hours</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[9px] uppercase font-bold">Stress Index</span>
                  <span className="font-semibold text-slate-800">{activeAssessment.answers.stress} / 10</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[9px] uppercase font-bold">Academic Pressure</span>
                  <span className="font-semibold text-slate-800">{activeAssessment.answers.academic} / 10</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[9px] uppercase font-bold">Self-Harm Thoughts</span>
                  <span className={`font-extrabold ${activeAssessment.answers.safety === 'Yes' ? 'text-red-600' : 'text-slate-800'}`}>
                    {activeAssessment.answers.safety}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[9px] uppercase font-bold">Exercise Duration</span>
                  <span className="font-semibold text-slate-800">{activeAssessment.answers.exercise} mins/day</span>
                </div>
              </div>
            </div>

            {/* Anxiety symptoms */}
            <div className="space-y-1">
              <h4 className="font-bold text-slate-800">Reported Anxiety Symptoms:</h4>
              {activeAssessment.answers.anxiety.length === 0 ? (
                <span className="text-slate-400">None reported</span>
              ) : (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {activeAssessment.answers.anxiety.map((anx, idx) => (
                    <span 
                      key={idx}
                      className="px-2 py-0.5 bg-slate-100 border border-slate-200 rounded text-slate-700 font-semibold"
                    >
                      {anx}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-slate-100 pt-3 flex justify-between items-center text-[10px] text-slate-400 font-medium">
              <span>Assessment date: {activeAssessment.date}</span>
              <span>Model Confidence: {activeAssessment.confidence}%</span>
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-500">Loading diagnostic details...</p>
        )}
      </Modal>
    </div>
  );
};
export default CounselorQueue;
