import { randomUUID } from 'crypto';
import { Assessment, Counselor, Student } from '@prisma/client';
import { prisma } from '../config/db';

export async function syncActiveCaseFromAssessment(student: Student & { user: { name: string } }, assessment: Assessment, counselor?: Counselor | null) {
  const depressionIndicator = Math.round(Math.max(0, 100 - assessment.wellnessScore) * 0.7);
  const caseId = randomUUID();
  await prisma.$executeRawUnsafe(
    `INSERT INTO active_cases (id, student_id, counselor_id, latest_assessment_id, diagnostic_summary, stress_level, anxiety_score, anxiety_severity, depression_indicator, overall_risk, recommendations, case_status, priority) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'OPEN', ?) ON DUPLICATE KEY UPDATE counselor_id=VALUES(counselor_id), latest_assessment_id=VALUES(latest_assessment_id), diagnostic_summary=VALUES(diagnostic_summary), stress_level=VALUES(stress_level), anxiety_score=VALUES(anxiety_score), anxiety_severity=VALUES(anxiety_severity), depression_indicator=VALUES(depression_indicator), overall_risk=VALUES(overall_risk), recommendations=VALUES(recommendations), priority=VALUES(priority), case_status='OPEN'`,
    caseId, student.id, counselor?.id || null, assessment.id, assessment.aiSummary, assessment.stressLevel, assessment.gad7Score, assessment.anxietySeverity, depressionIndicator, assessment.riskPriority, assessment.suggestedActivities, assessment.riskPriority,
  );
  const rows = await prisma.$queryRawUnsafe<{ id: string }[]>('SELECT id FROM active_cases WHERE student_id = ? LIMIT 1', student.id);
  const activeCaseId = rows[0].id;
  await prisma.$executeRawUnsafe('INSERT INTO case_timelines (id, active_case_id, event_type, description, metadata) VALUES (?, ?, ?, ?, ?)', randomUUID(), activeCaseId, 'AI_CONSULTATION', `${student.user.name} completed an AI consultation. GAD-7 score: ${assessment.gad7Score}/21; risk: ${assessment.riskPriority}.`, JSON.stringify({ assessmentId: assessment.id, answersRecorded: true }));
  return activeCaseId;
}

export function parseRecommendations(value: string): string[] { try { return JSON.parse(value); } catch { return value.split(',').map(item => item.trim()).filter(Boolean); } }