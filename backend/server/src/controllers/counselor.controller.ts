import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/db';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { sortAppointmentsByTriage, TriageAppointmentItem } from '../utils/triage';
import { logger } from '../config/logger';

const complaintSchema = z.object({
  category: z.string().min(1),
  subject: z.string().min(1),
  description: z.string().min(1),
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
        id: ap.appointmentCode || ap.id,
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
    const { status } = req.body; // Approved, Completed, Cancelled

    let dbStatus: 'PENDING' | 'APPROVED' | 'COMPLETED' | 'CANCELLED' = 'PENDING';
    const upStatus = status.toUpperCase();
    if (upStatus === 'APPROVED') dbStatus = 'APPROVED';
    else if (upStatus === 'COMPLETED') dbStatus = 'COMPLETED';
    else if (upStatus === 'CANCELLED') dbStatus = 'CANCELLED';

    const updated = await prisma.appointment.updateMany({
      where: { OR: [{ id: idParam }, { appointmentCode: idParam }] },
      data: { status: dbStatus },
    });

    return res.status(200).json({ success: true, message: 'Appointment status updated', updated });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to update appointment status' });
  }
}

export async function getAssignedStudentsCasesController(req: AuthenticatedRequest, res: Response) {
  try {
    const counselorUserId = req.user?.userId;
    const counselor = await prisma.counselor.findUnique({ where: { userId: counselorUserId } });

    if (!counselor) {
      return res.status(404).json({ success: false, message: 'Counselor profile not found' });
    }

    const appointments = await prisma.appointment.findMany({
      where: { counselorId: counselor.id },
      include: {
        student: {
          include: {
            user: true,
            assessments: { orderBy: { createdAt: 'desc' }, include: { answers: true } },
          },
        },
      },
    });

    const studentsMap = new Map();
    appointments.forEach(ap => {
      const s = ap.student;
      if (!studentsMap.has(s.studentIdCode)) {
        studentsMap.set(s.studentIdCode, {
          studentId: s.studentIdCode,
          studentName: s.user.name,
          email: s.user.email,
          assessments: s.assessments.map(a => ({
            id: a.id,
            studentId: s.studentIdCode,
            date: a.createdAt.toISOString().split('T')[0],
            wellnessScore: a.wellnessScore,
            gad7Score: a.gad7Score,
            stressLevel: a.stressLevel,
            sleepQuality: a.sleepQuality,
            aiSummary: a.aiSummary,
            suggestedActivities: parseActivities(a.suggestedActivities),
            whyThisScore: a.whyThisScore,
            confidence: a.confidence,
            isCrisis: a.isCrisis,
            answers: a.answers,
          })),
        });
      }
    });

    return res.status(200).json({
      success: true,
      cases: Array.from(studentsMap.values()),
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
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

export async function getCounselorProfileController(req: AuthenticatedRequest, res: Response) {
  try {
    const counselorUserId = req.user?.userId;
    const counselor = await prisma.counselor.findUnique({
      where: { userId: counselorUserId },
      include: { user: true },
    });

    if (!counselor) {
      return res.status(404).json({ success: false, message: 'Counselor profile not found' });
    }

    return res.status(200).json({
      success: true,
      profile: {
        id: counselor.id,
        name: counselor.user.name,
        email: counselor.user.email,
        employeeId: counselor.counselorCode,
        specialties: counselor.specialties.split(',').map(s => s.trim()),
        status: counselor.status,
        availability: counselor.availability,
        rating: counselor.rating,
        languages: counselor.languages.split(',').map(l => l.trim()),
      }
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
}

export async function updateCounselorProfileController(req: AuthenticatedRequest, res: Response) {
  try {
    const counselorUserId = req.user?.userId;
    const { status, availability } = req.body;
    
    const counselor = await prisma.counselor.findUnique({ where: { userId: counselorUserId } });
    if (!counselor) {
      return res.status(404).json({ success: false, message: 'Counselor profile not found' });
    }

    const updateData: any = {};
    if (status !== undefined) updateData.status = status;
    if (availability !== undefined) updateData.availability = availability;

    const updated = await prisma.counselor.update({
      where: { id: counselor.id },
      data: updateData,
      include: { user: true }
    });

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      profile: {
        id: updated.id,
        name: updated.user.name,
        email: updated.user.email,
        employeeId: updated.counselorCode,
        specialties: updated.specialties.split(',').map(s => s.trim()),
        status: updated.status,
        availability: updated.availability,
        rating: updated.rating,
        languages: updated.languages.split(',').map(l => l.trim()),
      }
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
}
