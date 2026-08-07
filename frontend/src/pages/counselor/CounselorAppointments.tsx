import React from 'react';
import { useMindBridge } from '../../context/MindBridgeContext';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Table } from '../../components/ui/Table';
import { Button } from '../../components/ui/Button';
import { useNavigate } from 'react-router-dom';
import { Calendar, User, Check, X, CheckCircle, ChevronRight, AlertTriangle } from 'lucide-react';

export const CounselorAppointments: React.FC = () => {
  const navigate = useNavigate();
  const { appointments, assessments, updateAppointmentStatus } = useMindBridge();

  const handleStatusChange = (id: string, status: 'Approved' | 'Completed' | 'Cancelled') => {
    updateAppointmentStatus(id, status);
  };

  const getStudentRisk = (studentId: string) => {
    const studentAssessment = assessments.find(a => a.studentId === studentId);
    if (!studentAssessment) return { level: 'Medium', variant: 'warning' as const };
    
    const dbPriority = studentAssessment.riskPriority?.toUpperCase();
    if (dbPriority === 'HIGH' || studentAssessment.isCrisis) return { level: 'High', variant: 'danger' as const };
    if (dbPriority === 'MEDIUM') return { level: 'Medium', variant: 'warning' as const };
    if (dbPriority === 'LOW') return { level: 'Low', variant: 'success' as const };
    
    // Fallback just in case
    return { level: 'Medium', variant: 'warning' as const };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl md:text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Calendar className="h-6 w-6 text-indigo-600" />
          <span>Counselor Appointments Scheduler</span>
        </h2>
        <p className="text-xs text-slate-500 font-medium">Manage student booking requests, view risk priority, and open active student cases.</p>
      </div>

      <Card className="bg-white border border-slate-200">
        <h3 className="text-xs font-bold text-slate-800 border-b border-slate-100 pb-3 mb-4">
          Scheduled Appointments ({appointments.length})
        </h3>

        {appointments.length === 0 ? (
          <p className="text-xs text-slate-500 py-6 text-center">No appointments scheduled.</p>
        ) : (
          <Table headers={['Student ID / Name', 'Risk Priority', 'Scheduled Date', 'Time Slot', 'Mode', 'Status', 'Actions']}>
            {appointments.map(ap => {
              const risk = getStudentRisk(ap.studentId);
              return (
                <tr
                  key={ap.id}
                  className="hover:bg-slate-50/80 transition-colors"
                >
                  <td
                    className="px-6 py-4 cursor-pointer group"
                    onClick={() => navigate(`/counselor/cases?studentId=${ap.studentId}`)}
                  >
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-indigo-500 group-hover:scale-110 transition-transform" />
                      <div>
                        <div className="font-bold text-slate-900 group-hover:text-indigo-600 flex items-center gap-1 transition-colors">
                          <span>{ap.studentName || ap.studentId}</span>
                          <ChevronRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                        <span className="text-[10px] text-slate-400 font-semibold">{ap.studentId}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant={risk.variant}>
                      {risk.level} Priority
                    </Badge>
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-700">
                    {ap.date}
                  </td>
                  <td className="px-6 py-4 font-medium">
                    {ap.timeSlot}
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant="primary" className="uppercase">{ap.mode}</Badge>
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant={ap.status.toLowerCase() === 'approved' ? 'success' : ap.status.toLowerCase() === 'completed' ? 'neutral' : 'warning'}>
                      {ap.status}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 flex gap-2">
                    {ap.status.toLowerCase() === 'pending' && (
                      <>
                        <Button
                          variant="primary"
                          size="sm"
                          className="py-1 px-2.5 text-[10px] gap-1 font-semibold bg-indigo-600 hover:bg-indigo-700 text-white"
                          onClick={() => handleStatusChange(ap.id, 'Approved')}
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>Confirm</span>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="py-1 px-2.5 text-[10px] text-red-600 hover:bg-red-50 hover:text-red-700"
                          onClick={() => handleStatusChange(ap.id, 'Cancelled')}
                        >
                          <X className="h-3.5 w-3.5" />
                          <span>Cancel</span>
                        </Button>
                      </>
                    )}
                    {(ap.status.toLowerCase() === 'approved' || ap.status.toLowerCase() === 'pending') && (
                      <>
                        {ap.mode.toLowerCase() === 'video' && (
                          <Button
                            variant="primary"
                            size="sm"
                            className="py-1 px-2.5 text-[10px] gap-1 font-semibold bg-indigo-600 hover:bg-indigo-700 text-white"
                            onClick={() => window.open(`/counselor/session/${ap.id}`, '_blank')}
                          >
                            <span>Join Session</span>
                          </Button>
                        )}
                        {ap.status.toLowerCase() === 'approved' && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="py-1 px-2.5 text-[10px] gap-1 font-semibold"
                            onClick={() => handleStatusChange(ap.id, 'Completed')}
                          >
                            <CheckCircle className="h-3.5 w-3.5 text-emerald-600" />
                            <span>Complete Session</span>
                          </Button>
                        )}
                      </>
                    )}
                    {(ap.status.toLowerCase() === 'completed' || ap.status.toLowerCase() === 'cancelled') && (
                      <span className="text-slate-400 italic text-[10px]">Completed</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </Table>
        )}
      </Card>
    </div>
  );
};
export default CounselorAppointments;
