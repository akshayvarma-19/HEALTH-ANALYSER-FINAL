import { Response } from 'express';
import { prisma } from '../config/db';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { logger } from '../config/logger';

export async function getInstitutionAnalyticsController(req: AuthenticatedRequest, res: Response) {
  try {
    const totalStudents = await prisma.student.count();
    const totalCounselors = await prisma.counselor.count();
    const totalAssessments = await prisma.assessment.count();

    const highRiskAssessments = await prisma.assessment.count({
      where: { riskPriority: 'HIGH' },
    });

    const departments = await prisma.department.findMany({
      include: { _count: { select: { students: true, counselors: true } } },
    });

    const departmentMetrics = departments.map(d => ({
      department: d.name,
      code: d.code,
      totalStudents: d._count.students || d.totalStudents,
      avgStressScore: d.avgStressScore,
      highRiskCount: d.highRiskCount,
      hotspotCount: d.hotspotCount,
    }));

    return res.status(200).json({
      success: true,
      analytics: {
        totalStudents,
        totalCounselors,
        totalAssessments,
        highRiskAssessments,
        departmentMetrics,
      },
    });
  } catch (error: any) {
    logger.error(`Institution Analytics Error: ${error.message}`);
    return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
}

export async function getInstitutionCounselorsController(req: AuthenticatedRequest, res: Response) {
  try {
    const counselors = await prisma.counselor.findMany({
      include: { user: true, department: true, _count: { select: { appointments: true } } },
    });

    return res.status(200).json({
      success: true,
      counselors: counselors.map(c => ({
        id: c.counselorCode,
        internalId: c.id,
        name: c.user.name,
        email: c.user.email,
        title: c.title,
        department: c.department?.name || 'General Counseling',
        specialties: c.specialties.split(',').map(s => s.trim()),
        activeAppointments: c._count.appointments,
        availability: c.availability.split(',').map(a => a.trim()),
        image: c.image || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=256',
      })),
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
}

export async function getInstitutionComplaintsController(req: AuthenticatedRequest, res: Response) {
  try {
    const complaints = await prisma.complaint.findMany({
      include: { counselor: { include: { user: true } } },
      orderBy: { createdAt: 'desc' },
    });

    return res.status(200).json({
      success: true,
      complaints: complaints.map(c => ({
        id: c.complaintCode || c.id,
        counselorId: c.counselor.counselorCode,
        counselorName: c.counselor.user.name,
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

export async function resolveComplaintController(req: AuthenticatedRequest, res: Response) {
  try {
    const idParam = String(req.params.id);
    const { resolutionNote } = req.body;

    const updated = await prisma.complaint.updateMany({
      where: { OR: [{ id: idParam }, { complaintCode: idParam }] },
      data: {
        status: 'RESOLVED',
        resolutionNote: resolutionNote || 'Resolved by administration',
      },
    });

    return res.status(200).json({ success: true, message: 'Complaint resolved', updated });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to resolve complaint' });
  }
}

export async function getCampusHotspotsController(req: AuthenticatedRequest, res: Response) {
  try {
    const hotspots = await prisma.campusHotspot.findMany({
      include: { department: true },
    });

    return res.status(200).json({
      success: true,
      hotspots: hotspots.map(h => ({
        id: h.id,
        department: h.department.name,
        location: h.locationName,
        riskLevel: h.riskLevel === 'HIGH' ? 'High Risk' : h.riskLevel === 'MEDIUM' ? 'Medium Risk' : 'Low Risk',
        reportedCount: h.reportedCount,
        description: h.description,
      })),
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
}
