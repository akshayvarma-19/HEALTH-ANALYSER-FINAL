export interface TriageAppointmentItem {
  id: string;
  appointmentCode: string;
  studentId: string;
  studentName: string;
  counselorId: string;
  date: string;
  timeSlot: string;
  mode: string;
  status: string;
  riskPriority: 'HIGH' | 'MEDIUM' | 'LOW';
  gad7Score: number;
  createdAt: Date | string;
}

export function sortAppointmentsByTriage<T extends TriageAppointmentItem>(appointments: T[]): T[] {
  const riskWeightMap: Record<string, number> = {
    HIGH: 3,
    MEDIUM: 2,
    LOW: 1
  };

  return [...appointments].sort((a, b) => {
    // 1. Sort by Risk Priority (High -> Medium -> Low)
    const riskDiff = (riskWeightMap[b.riskPriority] || 1) - (riskWeightMap[a.riskPriority] || 1);
    if (riskDiff !== 0) return riskDiff;

    // 2. Sort by Higher Score First
    const scoreDiff = (b.gad7Score || 0) - (a.gad7Score || 0);
    if (scoreDiff !== 0) return scoreDiff;

    // 3. Sort by Earlier Appointment Date / Time First
    const dateA = new Date(`${a.date} ${a.timeSlot.split('-')[0] || ''}`).getTime() || new Date(a.createdAt).getTime();
    const dateB = new Date(`${b.date} ${b.timeSlot.split('-')[0] || ''}`).getTime() || new Date(b.createdAt).getTime();
    return dateA - dateB;
  });
}
