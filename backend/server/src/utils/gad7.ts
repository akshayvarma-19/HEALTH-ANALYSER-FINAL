export interface GAD7Input {
  q1: number; // Feeling nervous, anxious or on edge
  q2: number; // Unable to stop worrying
  q3: number; // Worrying too much
  q4: number; // Trouble relaxing
  q5: number; // Restlessness
  q6: number; // Easily annoyed or irritable
  q7: number; // Feeling afraid something awful might happen
}

export interface GAD7Result {
  gad7Score: number;
  anxietySeverity: 'Minimal' | 'Mild' | 'Moderate' | 'Severe';
  riskPriority: 'LOW' | 'MEDIUM' | 'HIGH';
  wellnessScore: number; // 0 - 100
  stressLevel: 'LOW' | 'MODERATE' | 'HIGH' | 'SEVERE';
  aiSummary: string;
  suggestedActivities: string[];
  whyThisScore: string;
  isCrisis: boolean;
}

export function calculateGAD7Score(answers: GAD7Input, studentName: string, studentId: string): GAD7Result {
  const scores = [
    Math.min(3, Math.max(0, Number(answers.q1) || 0)),
    Math.min(3, Math.max(0, Number(answers.q2) || 0)),
    Math.min(3, Math.max(0, Number(answers.q3) || 0)),
    Math.min(3, Math.max(0, Number(answers.q4) || 0)),
    Math.min(3, Math.max(0, Number(answers.q5) || 0)),
    Math.min(3, Math.max(0, Number(answers.q6) || 0)),
    Math.min(3, Math.max(0, Number(answers.q7) || 0)),
  ];

  const gad7Score = scores.reduce((sum, s) => sum + s, 0);

  let anxietySeverity: 'Minimal' | 'Mild' | 'Moderate' | 'Severe' = 'Minimal';
  let riskPriority: 'LOW' | 'MEDIUM' | 'HIGH' = 'LOW';
  let stressLevel: 'LOW' | 'MODERATE' | 'HIGH' | 'SEVERE' = 'LOW';

  if (gad7Score >= 15) {
    anxietySeverity = 'Severe';
    riskPriority = 'HIGH';
    stressLevel = 'SEVERE';
  } else if (gad7Score >= 10) {
    anxietySeverity = 'Moderate';
    riskPriority = 'MEDIUM';
    stressLevel = 'HIGH';
  } else if (gad7Score >= 5) {
    anxietySeverity = 'Mild';
    riskPriority = 'LOW';
    stressLevel = 'MODERATE';
  } else {
    anxietySeverity = 'Minimal';
    riskPriority = 'LOW';
    stressLevel = 'LOW';
  }

  // Calculate wellness score out of 100 (inverse of 21-point GAD scale)
  const wellnessScore = Math.max(10, Math.min(100, Math.round(100 - (gad7Score / 21) * 75)));

  const isCrisis = gad7Score >= 15;

  let aiSummary = `${studentName} (${studentId}): GAD-7 assessment completed with a score of ${gad7Score}/21 (${anxietySeverity} Anxiety). `;
  const suggestedActivities: string[] = [];

  if (isCrisis) {
    aiSummary += 'CRITICAL: High anxiety markers detected. Immediate 1-on-1 counselor intervention recommended.';
    suggestedActivities.push(
      'Contact emergency crisis line Tele-MANAS (14416)',
      'Practice 4-7-8 deep breathing exercises',
      'Schedule priority session with assigned campus counselor'
    );
  } else if (gad7Score >= 10) {
    aiSummary += 'Moderate anxiety indicators observed. Student is experiencing heightened stress and worry regarding coursework/exams.';
    suggestedActivities.push(
      'Book a 1-on-1 counseling consultation',
      '5-Minute Box Breathing',
      'Reduce screen time and practice sleep hygiene'
    );
  } else if (gad7Score >= 5) {
    aiSummary += 'Mild anxiety markers present. Overall wellbeing is stable with localized stress triggers.';
    suggestedActivities.push(
      'Participate in Campus Wellness Peer Groups',
      '15-Minute Daily Outdoor Walk',
      'Log hydration and sleep daily'
    );
  } else {
    aiSummary += 'Minimal anxiety markers. Excellent mental wellbeing and stress resilience.';
    suggestedActivities.push(
      'Maintain regular sleep and exercise routine',
      'Engage in sports or campus extra-curriculars'
    );
  }

  const whyThisScore = `Score calculated at ${gad7Score}/21 on GAD-7 standardized scale (${anxietySeverity} Anxiety Risk). Overall wellness index rated at ${wellnessScore}/100.`;

  return {
    gad7Score,
    anxietySeverity,
    riskPriority,
    wellnessScore,
    stressLevel,
    aiSummary,
    suggestedActivities,
    whyThisScore,
    isCrisis
  };
}
