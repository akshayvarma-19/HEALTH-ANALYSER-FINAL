import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/db';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { logger } from '../config/logger';
import { evaluateAssessment, generateFollowUpQuestions } from '../services/gemini.service';

const dynamicAssessmentSchema = z.object({
  answers: z.array(z.object({
    questionText: z.string(),
    value: z.number().min(0).max(3),
  })).length(7),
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

    const parseResult = dynamicAssessmentSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ success: false, message: 'Invalid assessment answers', errors: parseResult.error.flatten() });
    }

    const answersInput = parseResult.data.answers;

    // Fetch the latest daily mood to provide extra context to Gemini
    const latestLog = await prisma.dailyWellnessLog.findFirst({
      where: { studentId: student.id },
      orderBy: { createdAt: 'desc' },
    });
    const dailyMood = latestLog ? latestLog.mood : null;

    const evaluationFormat = answersInput.map(a => ({ question: a.questionText, answer: a.value }));

    // Call Gemini/Groq API to generate personalized summary, suggestions, and scores
    const aiEvaluation = await evaluateAssessment(evaluationFormat, dailyMood, student.user.name, student.studentIdCode);
    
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
          create: answersInput.map((ans, idx) => ({
            questionId: `q${idx + 1}`,
            questionText: ans.questionText,
            scoreValue: ans.value,
            answerLabel: getAnswerLabel(ans.value),
          })),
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

export async function getAssessmentQuestionsController(req: AuthenticatedRequest, res: Response) {
  try {
    const studentUserId = req.user?.userId;
    const student = await prisma.student.findUnique({ where: { userId: studentUserId }, include: { user: true } });

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const previousAssessment = await prisma.assessment.findFirst({
      where: { studentId: student.id },
      orderBy: { createdAt: 'desc' },
      include: { answers: true }
    });

    if (!previousAssessment) {
      return res.status(200).json({ success: true, questions: [] }); // Empty means use default
    }

    let context = `Previous GAD-7 Score: ${previousAssessment.gad7Score}/21\n`;
    context += `AI Summary: ${previousAssessment.aiSummary}\n`;
    context += `Previous Answers:\n`;
    previousAssessment.answers.forEach(a => {
      context += `- ${a.questionText}: ${a.answerLabel}\n`;
    });

    const questions = await generateFollowUpQuestions(student.user.name, context);

    return res.status(200).json({ success: true, questions });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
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
      rating: c.rating,
      languages: c.languages.split(',').map(l => l.trim()),
      status: c.status
    }));

    return res.status(200).json({
      success: true,
      counselors: formattedCounselors,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
}
