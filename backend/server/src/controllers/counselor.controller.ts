import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/db';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { sortAppointmentsByTriage, TriageAppointmentItem } from '../utils/triage';
import { logger } from '../config/logger';
import { parseRecommendations } from '../services/active-case.service';

const complaintSchema = z.object({
  category: z.string().min(1),
  subject: z.string().min(1),
  description: z.string().min(1),
});

const appointmentStatusSchema = z.object({
  status: z.enum(['Approved', 'Completed', 'Cancelled']),
});

export async function getCounselorAppointmentsController(req: AuthenticatedRequest, res: Response) {
  try {
    const counselorUserId = req.user?.userId;
    const counselor = await prisma.counselor.findUnique({
      where: { userId: counselorUserId },
      include: { user: true },
    });

    if (!counselor) {
      return res.status(404).json({ success: false, message: 'Counselor profile not found' });
    }

    // Get appointments assigned to counselor
    const rawAppointments = await prisma.appointment.findMany({
      where: { counselorId: counselor.id },
      include: {
        student: { include: { user: true } },
        assessment: { include: { answers: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Map to triage items
    const triageItems: TriageAppointmentItem[] = rawAppointments.map(ap => {
      const ass = ap.assessment;
      return {
        id: ap.id,
        appointmentCode: ap.appointmentCode || ap.id,
        studentId: ap.student.studentIdCode,
        studentName: ap.student.user.name,
        counselorId: counselor.counselorCode,
        date: ap.date,
        timeSlot: ap.timeSlot,
        mode: ap.mode,
        status: ap.status === 'PENDING' ? 'Pending' : ap.status === 'APPROVED' ? 'Approved' : ap.status === 'COMPLETED' ? 'Completed' : 'Cancelled',
        riskPriority: ass ? (ass.riskPriority as 'HIGH' | 'MEDIUM' | 'LOW') : 'LOW',
        gad7Score: ass ? ass.gad7Score : 0,
        createdAt: ap.createdAt,
      };
    });

    // Automatic Triage Engine Sorting: High Risk -> Medium Risk -> Low Risk -> Higher Score -> Earlier Date
    const sortedAppointments = sortAppointmentsByTriage(triageItems);

    return res.status(200).json({
      success: true,
      appointments: sortedAppointments,
    });
  } catch (error: any) {
    logger.error(`Get Counselor Appointments Error: ${error.message}`);
    return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
}

export async function updateAppointmentStatusController(req: AuthenticatedRequest, res: Response) {
  try {
    const idParam = String(req.params.id);
    const counselorUserId = req.user?.userId;
    const counselor = await prisma.counselor.findUnique({ where: { userId: counselorUserId } });
    if (!counselor) {
      return res.status(404).json({ success: false, message: 'Counselor profile not found' });
    }

    const parsed = appointmentStatusSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: 'Invalid appointment status' });
    }
    const { status } = parsed.data;

    let dbStatus: 'PENDING' | 'APPROVED' | 'COMPLETED' | 'CANCELLED' = 'PENDING';
    if (status === 'Approved') dbStatus = 'APPROVED';
    else if (status === 'Completed') dbStatus = 'COMPLETED';
    else if (status === 'Cancelled') dbStatus = 'CANCELLED';

    const updated = await prisma.appointment.updateMany({
      where: {
        counselorId: counselor.id,
        OR: [{ id: idParam }, { appointmentCode: idParam }],
      },
      data: { status: dbStatus },
    });

    if (updated.count === 0) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    const appointmentRows = await prisma.$queryRawUnsafe<{ studentId: string }[]>('SELECT studentId FROM appointments WHERE counselorId = ? AND (id = ? OR appointmentCode = ?) LIMIT 1', counselor.id, idParam, idParam);
    if (appointmentRows[0]) {
      const caseRows = await prisma.$queryRawUnsafe<{ id: string }[]>('SELECT id FROM active_cases WHERE student_id = ? LIMIT 1', appointmentRows[0].studentId);
      if (caseRows[0]) {
        await prisma.$executeRawUnsafe('INSERT INTO case_timelines (id, active_case_id, event_type, description) VALUES (UUID(), ?, ?, ?)', caseRows[0].id, 'COUNSELOR_APPOINTMENT_ACTION', "Counselor changed appointment status to ${status}.");
      }
    }

    return res.status(200).json({ success: true, message: 'Appointment status updated', updated });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to update appointment status' });
  }
}
export async function getAssignedStudentsCasesController(req: AuthenticatedRequest, res: Response) {
  try {
    const counselor = await prisma.counselor.findUnique({ where: { userId: req.user?.userId } });
    if (!counselor) return res.status(404).json({ success: false, message: 'Counselor profile not found' });
    const rows = await prisma.$queryRawUnsafe<any[]>(`SELECT ac.*, s.studentIdCode AS studentId, u.name AS studentName FROM active_cases ac JOIN students s ON s.id = ac.student_id JOIN users u ON u.id = s.userId WHERE ac.counselor_id = ? ORDER BY FIELD(ac.priority, 'HIGH', 'MEDIUM', 'LOW'), ac.updated_at DESC`, counselor.id);
    const ids = rows.map(row => row.id);
    const timeline = ids.length ? await prisma.$queryRawUnsafe<any[]>(`SELECT * FROM case_timelines WHERE active_case_id IN (${ids.map(() => '?').join(',')}) ORDER BY created_at DESC`, ...ids) : [];
    return res.status(200).json({ success: true, cases: rows.map(row => ({ id: row.id, studentId: row.studentId, studentName: row.studentName, diagnosticSummary: row.diagnostic_summary, metrics: { stressLevel: row.stress_level, anxietyScore: row.anxiety_score, anxietySeverity: row.anxiety_severity, depressionIndicator: row.depression_indicator, overallRisk: row.overall_risk }, recommendations: parseRecommendations(row.recommendations), status: row.case_status, priority: row.priority, updatedAt: row.updated_at, timeline: timeline.filter(event => event.active_case_id === row.id).map(event => ({ id: event.id, type: event.event_type, description: event.description, metadata: event.metadata ? JSON.parse(event.metadata) : null, createdAt: event.created_at })) })) });
  } catch (error: any) { logger.error(`Get Active Cases Error: ${error.message}`); return res.status(500).json({ success: false, message: error.message || 'Internal server error' }); }
}
function parseActivities(activities: string): string[] {
  try { return JSON.parse(activities); } catch { return activities.split(',').map(s => s.trim()); }
}

export async function submitCounselorComplaintController(req: AuthenticatedRequest, res: Response) {
  try {
    const counselorUserId = req.user?.userId;
    const counselor = await prisma.counselor.findUnique({ where: { userId: counselorUserId } });

    if (!counselor) {
      return res.status(404).json({ success: false, message: 'Counselor profile not found' });
    }

    const parseResult = complaintSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ success: false, message: 'Invalid complaint fields' });
    }

    const { category, subject, description } = parseResult.data;

    const complaint = await prisma.complaint.create({
      data: {
        complaintCode: `cmp-${Date.now()}`,
        counselorId: counselor.id,
        category,
        subject,
        description,
        status: 'PENDING',
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Complaint submitted to administration',
      complaint: {
        id: complaint.complaintCode,
        category: complaint.category,
        subject: complaint.subject,
        description: complaint.description,
        status: 'Pending',
        date: complaint.createdAt.toISOString().split('T')[0],
      },
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
}

export async function getCounselorComplaintsController(req: AuthenticatedRequest, res: Response) {
  try {
    const counselorUserId = req.user?.userId;
    const counselor = await prisma.counselor.findUnique({ where: { userId: counselorUserId } });

    if (!counselor) {
      return res.status(404).json({ success: false, message: 'Counselor profile not found' });
    }

    const complaints = await prisma.complaint.findMany({
      where: { counselorId: counselor.id },
      orderBy: { createdAt: 'desc' },
    });

    return res.status(200).json({
      success: true,
      complaints: complaints.map(c => ({
        id: c.complaintCode || c.id,
        counselorId: counselor.counselorCode,
        counselorName: req.user?.username,
        category: c.category,
        subject: c.subject,
        description: c.description,
        status: c.status === 'PENDING' ? 'Pending' : 'Resolved',
        resolutionNote: c.resolutionNote,
        date: c.createdAt.toISOString().split('T')[0],
      })),
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
}
