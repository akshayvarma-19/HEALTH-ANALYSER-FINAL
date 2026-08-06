import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/db';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { logger } from '../config/logger';
import { syncActiveCaseFromAssessment } from '../services/active-case.service';
import { evaluateAssessment } from '../services/gemini.service';

const gad7Schema = z.object({
  q1: z.number().min(0).max(3),
  q2: z.number().min(0).max(3),
  q3: z.number().min(0).max(3),
  q4: z.number().min(0).max(3),
  q5: z.number().min(0).max(3),
  q6: z.number().min(0).max(3),
  q7: z.number().min(0).max(3),
});

const appointmentSchema = z.object({
  counselorId: z.string().optional(),
  date: z.string().min(1, 'Date is required'),
  timeSlot: z.string().min(1, 'Time slot is required'),
  mode: z.string().default('Video'),
});

const dailyLogSchema = z.object({
  mood: z.number().min(1).max(5).default(3),
  waterIntake: z.number().min(0).default(0),
  sleepHours: z.number().min(0).max(24).default(7),
  exerciseMins: z.number().min(0).default(0),
  habitsCompleted: z.array(z.string()).default([]),
});

export async function submitAssessmentController(req: AuthenticatedRequest, res: Response) {
  try {
    const studentUserId = req.user?.userId;
    const student = await prisma.student.findUnique({
      where: { userId: studentUserId },
      include: { user: true },
    });

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const parseResult = gad7Schema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ success: false, message: 'Invalid GAD-7 answers', errors: parseResult.error.flatten() });
    }

    const answersInput = parseResult.data;

    // Fetch the latest daily mood to provide extra context to Gemini
    const latestLog = await prisma.dailyWellnessLog.findFirst({
      where: { studentId: student.id },
      orderBy: { createdAt: 'desc' },
    });
    const dailyMood = latestLog ? latestLog.mood : null;

    // Call Gemini API to generate personalized summary, suggestions, and scores
    const aiEvaluation = await evaluateAssessment(answersInput, dailyMood, student.user.name, student.studentIdCode);
    
    if (!aiEvaluation) {
      return res.status(500).json({ success: false, message: 'AI Assessment Service is currently unavailable. Please try again later.' });
    }

    const gad7Calc = aiEvaluation;

    // Find a default counselor
    const defaultCounselor = await prisma.counselor.findFirst();

    const assessment = await prisma.assessment.create({
      data: {
        studentId: student.id,
        wellnessScore: gad7Calc.wellnessScore,
        gad7Score: gad7Calc.gad7Score,
        anxietySeverity: gad7Calc.anxietySeverity,
        riskPriority: gad7Calc.riskPriority,
        stressLevel: gad7Calc.stressLevel,
        sleepQuality: 'Average',
        aiSummary: gad7Calc.aiSummary,
        suggestedActivities: JSON.stringify(gad7Calc.suggestedActivities),
        recommendedCounselorId: defaultCounselor?.id,
        whyThisScore: gad7Calc.whyThisScore,
        confidence: 95,
        isCrisis: gad7Calc.isCrisis,
        answers: {
          create: [
            { questionId: 'q1', questionText: 'Feeling nervous, anxious or on edge', scoreValue: answersInput.q1, answerLabel: getAnswerLabel(answersInput.q1) },
            { questionId: 'q2', questionText: 'Unable to stop worrying', scoreValue: answersInput.q2, answerLabel: getAnswerLabel(answersInput.q2) },
            { questionId: 'q3', questionText: 'Worrying too much', scoreValue: answersInput.q3, answerLabel: getAnswerLabel(answersInput.q3) },
            { questionId: 'q4', questionText: 'Trouble relaxing', scoreValue: answersInput.q4, answerLabel: getAnswerLabel(answersInput.q4) },
            { questionId: 'q5', questionText: 'Restlessness', scoreValue: answersInput.q5, answerLabel: getAnswerLabel(answersInput.q5) },
            { questionId: 'q6', questionText: 'Easily annoyed or irritable', scoreValue: answersInput.q6, answerLabel: getAnswerLabel(answersInput.q6) },
            { questionId: 'q7', questionText: 'Feeling afraid something awful might happen', scoreValue: answersInput.q7, answerLabel: getAnswerLabel(answersInput.q7) },
          ],
        },
      },
      include: { answers: true },
    });

    if (gad7Calc.isCrisis) {
      await prisma.student.update({
        where: { id: student.id },
        data: { crisisMode: true },
      });
    }

    await syncActiveCaseFromAssessment(student, assessment, defaultCounselor);

    return res.status(201).json({
      success: true,
      message: 'Assessment submitted successfully',
      assessment: {
        ...assessment,
        suggestedActivities: gad7Calc.suggestedActivities,
        recommendedCounselorId: defaultCounselor?.counselorCode || 'CNS-201',
      },
    });
  } catch (error: any) {
    logger.error(`Assessment Submit Error: ${error.message}`);
    return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
}

function getAnswerLabel(val: number): string {
  switch (val) {
    case 0: return 'Not at all';
    case 1: return 'Several days';
    case 2: return 'More than half the days';
    case 3: return 'Nearly every day';
    default: return 'Not at all';
  }
}

export async function getAssessmentHistoryController(req: AuthenticatedRequest, res: Response) {
  try {
    const studentUserId = req.user?.userId;
    const student = await prisma.student.findUnique({ where: { userId: studentUserId } });

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const assessments = await prisma.assessment.findMany({
      where: { studentId: student.id },
      orderBy: { createdAt: 'desc' },
      include: { answers: true },
    });

    return res.status(200).json({
      success: true,
      assessments: assessments.map(a => ({
        ...a,
        suggestedActivities: parseActivities(a.suggestedActivities),
      })),
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
}

function parseActivities(activities: string): string[] {
  try {
    return JSON.parse(activities);
  } catch {
    return activities.split(',').map(s => s.trim());
  }
}

export async function bookAppointmentController(req: AuthenticatedRequest, res: Response) {
  try {
    const studentUserId = req.user?.userId;
    const student = await prisma.student.findUnique({
      where: { userId: studentUserId },
      include: { user: true },
    });

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const parseResult = appointmentSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ success: false, message: 'Invalid appointment details', errors: parseResult.error.flatten() });
    }

    const { counselorId, date, timeSlot, mode } = parseResult.data;

    let targetCounselor = await prisma.counselor.findFirst({ include: { user: true } });
    if (counselorId) {
      const match = await prisma.counselor.findFirst({
        where: { OR: [{ id: counselorId }, { counselorCode: counselorId }] },
        include: { user: true },
      });
      if (match) targetCounselor = match;
    }

    if (!targetCounselor) {
      return res.status(404).json({ success: false, message: 'No counselor available' });
    }

    const configuredSlots = targetCounselor.availability.split(',').map(slot => slot.trim());
    if (!configuredSlots.includes(timeSlot)) {
      return res.status(400).json({ success: false, message: 'Selected time slot is not available for this counselor' });
    }
    const conflictingBooking = await prisma.appointment.findFirst({
      where: { counselorId: targetCounselor.id, date, timeSlot, status: { in: ['PENDING', 'APPROVED'] } },
    });
    if (conflictingBooking) {
      return res.status(409).json({ success: false, message: 'This time slot was just booked. Please choose another.' });
    }

    const latestAssessment = await prisma.assessment.findFirst({
      where: { studentId: student.id },
      orderBy: { createdAt: 'desc' },
    });

    const appointment = await prisma.appointment.create({
      data: {
        appointmentCode: `ap-${Date.now()}`,
        studentId: student.id,
        counselorId: targetCounselor.id,
        assessmentId: latestAssessment?.id,
        date,
        timeSlot,
        mode,
        status: 'PENDING',
      },
      include: { counselor: { include: { user: true } } },
    });

    // Notify Counselor
    await prisma.notification.create({
      data: {
        role: 'COUNSELOR',
        counselorId: targetCounselor.id,
        title: 'New Appointment Booking',
        description: `Student ${student.user.name} (${student.studentIdCode}) booked an appointment for ${date} (${timeSlot}).`,
        type: 'info',
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Appointment booked successfully',
      appointment: {
        ...appointment,
        studentName: student.user.name,
        counselorName: targetCounselor.user.name,
      },
    });
  } catch (error: any) {
    logger.error(`Book Appointment Error: ${error.message}`);
    return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
}

export async function getStudentAppointmentsController(req: AuthenticatedRequest, res: Response) {
  try {
    const studentUserId = req.user?.userId;
    const student = await prisma.student.findUnique({ where: { userId: studentUserId } });

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const appointments = await prisma.appointment.findMany({
      where: { studentId: student.id },
      orderBy: { createdAt: 'desc' },
      include: { counselor: { include: { user: true } } },
    });

    return res.status(200).json({
      success: true,
      appointments: appointments.map(a => ({
        id: a.appointmentCode || a.id,
        internalId: a.id,
        studentId: student.studentIdCode,
        studentName: req.user?.username,
        counselorId: a.counselor.counselorCode,
        counselorName: a.counselor.user.name,
        date: a.date,
        timeSlot: a.timeSlot,
        mode: a.mode,
        status: a.status === 'PENDING' ? 'Pending' : a.status === 'APPROVED' ? 'Approved' : a.status === 'COMPLETED' ? 'Completed' : 'Cancelled',
      })),
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
}

export async function addDailyLogController(req: AuthenticatedRequest, res: Response) {
  try {
    const studentUserId = req.user?.userId;
    const student = await prisma.student.findUnique({ where: { userId: studentUserId } });

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const parseResult = dailyLogSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ success: false, message: 'Invalid daily log data' });
    }

    const { mood, waterIntake, sleepHours, exerciseMins, habitsCompleted } = parseResult.data;
    const todayStr = new Date().toISOString().split('T')[0];

    const log = await prisma.dailyWellnessLog.create({
      data: {
        studentId: student.id,
        date: todayStr,
        mood,
        waterIntake,
        sleepHours,
        exerciseMins,
        habitsCompleted: habitsCompleted.join(','),
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Daily log recorded',
      log: {
        ...log,
        habitsCompleted: habitsCompleted,
      },
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
}

export async function getDailyLogsController(req: AuthenticatedRequest, res: Response) {
  try {
    const studentUserId = req.user?.userId;
    const student = await prisma.student.findUnique({ where: { userId: studentUserId } });

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const logs = await prisma.dailyWellnessLog.findMany({
      where: { studentId: student.id },
      orderBy: { createdAt: 'desc' },
      take: 14,
    });

    return res.status(200).json({
      success: true,
      logs: logs.map(l => ({
        id: l.id,
        date: l.date,
        mood: l.mood,
        waterIntake: l.waterIntake,
        sleepHours: l.sleepHours,
        exerciseMins: l.exerciseMins,
        habitsCompleted: l.habitsCompleted ? l.habitsCompleted.split(',') : [],
      })),
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
}

export async function getCounselorAvailabilityController(req: AuthenticatedRequest, res: Response) {
  try {
    const date = typeof req.query.date === 'string' && req.query.date ? req.query.date : new Date().toISOString().slice(0, 10);
    const counselors = await prisma.counselor.findMany({
      include: { user: true },
      orderBy: { user: { name: 'asc' } },
    });
    const bookings = await prisma.appointment.findMany({
      where: { date, status: { in: ['PENDING', 'APPROVED'] } },
      select: { counselorId: true, timeSlot: true },
    });
    const bookedSlots = new Map<string, Set<string>>();
    bookings.forEach(booking => {
      const slots = bookedSlots.get(booking.counselorId) || new Set<string>();
      slots.add(booking.timeSlot);
      bookedSlots.set(booking.counselorId, slots);
    });

    const availableCounselors = counselors.map(counselor => {
      const configuredSlots = counselor.availability.split(',').map(slot => slot.trim()).filter(Boolean);
      const freeSlots = configuredSlots.filter(slot => !bookedSlots.get(counselor.id)?.has(slot));
      return {
        id: counselor.counselorCode,
        internalId: counselor.id,
        name: counselor.user.name,
        availabilityStatus: freeSlots.length ? 'Available' : 'Fully Booked',
        availableTimeSlots: freeSlots,
        nextAvailableSlot: freeSlots[0] || null,
        specialties: counselor.specialties.split(',').map(item => item.trim()),
      };
    }).filter(counselor => counselor.availableTimeSlots.length > 0);

    return res.status(200).json({ success: true, date, totalAvailableCounselors: availableCounselors.length, counselors: availableCounselors });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to load counselor availability' });
  }
}

export async function getStudentCounselorsController(req: AuthenticatedRequest, res: Response) {
  try {
    const counselors = await prisma.counselor.findMany({
      include: {
        user: { select: { name: true, email: true } },
      },
    });

    const formattedCounselors = counselors.map(c => ({
      id: c.id,
      name: c.user.name,
      email: c.user.email,
      counselorCode: c.counselorCode,
      title: c.title,
      specialties: c.specialties.split(',').map(s => s.trim()),
      availability: c.availability.split(',').map(a => a.trim()),
      image: c.image || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200&h=200',
      rating: 4.8,
      languages: ['English', 'Hindi'],
      status: 'Available'
    }));

    return res.status(200).json({
      success: true,
      counselors: formattedCounselors,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
}
