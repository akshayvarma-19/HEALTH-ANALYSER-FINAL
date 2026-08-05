export interface Counselor {
  id: string;
  name: string;
  specialties: string[];
  rating: number;
  languages: string[];
  image: string;
  availability: string[];
  status: 'Available' | 'Busy' | 'Offline';
  workload: number; // percentage of current capacity
}

export interface StudentQueueItem {
  id: string; // e.g. "STU-8823"
  riskLevel: 'High' | 'Medium' | 'Low';
  waitTime: number; // in minutes
  reason: string;
  assessmentId: string;
  timestamp: string;
}

export interface Appointment {
  id: string;
  studentId: string;
  studentName?: string;
  counselorId: string;
  date: string;
  timeSlot: string;
  status: 'Pending' | 'Approved' | 'Completed' | 'Cancelled';
  mode: 'Video' | 'Audio' | 'In-Person';
  notes?: string;
}

export interface WellnessAssessment {
  id: string;
  studentId: string;
  date: string;
  wellnessScore: number;
  stressLevel: 'Low' | 'Moderate' | 'High' | 'Severe';
  sleepQuality: 'Poor' | 'Average' | 'Good' | 'Excellent';
  aiSummary: string;
  suggestedActivities: string[];
  recommendedCounselorId: string;
  whyThisScore: string;
  confidence: number;
  escalationReason?: string;
  isCrisis: boolean;
  answers: {
    mood: number;
    sleep: number;
    stress: number;
    anxiety: string[];
    safety: string;
    academic: number;
    loneliness: number;
    appetite: string;
    exercise: number;
  };
}

export interface DailyLog {
  date: string; // YYYY-MM-DD
  mood: number; // 1-5
  waterIntake: number; // ml
  sleepHours: number;
  exerciseMins: number;
  habitsCompleted: string[];
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt?: string;
}

export interface CampusPulseMetric {
  category: string; // "Stress" | "Anxiety" | "Sleep" | "Burnout" | "Academic Pressure" | "Placement Anxiety" | "Homesickness"
  score: number; // 0 - 100
  trend: 'up' | 'down' | 'stable';
  details: string;
}

export interface DepartmentAggregated {
  department: string;
  count: number;
  averageStress: number;
  averageAnxiety: number;
  averageSleep: number;
  averageBurnout: number;
  averageAcademic: number;
}

export interface CampusHotspot {
  location: string;
  type: 'Hostel' | 'Department' | 'General';
  stressLevel: 'Low' | 'Medium' | 'High';
  avgScore: number;
  studentCount: number;
}

// Initial Data Seeds
export const initialCounselors: Counselor[] = [
  {
    id: 'c1',
    name: 'Dr. Ananya Sen',
    specialties: ['Anxiety', 'Stress Management', 'Depression', 'Academic Pressure'],
    rating: 4.9,
    languages: ['English', 'Hindi', 'Bengali'],
    image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=150',
    availability: ['09:00 - 10:00', '10:00 - 11:00', '14:00 - 15:00', '16:00 - 17:00'],
    status: 'Available',
    workload: 65,
  },
  {
    id: 'c2',
    name: 'Dr. Vivek Sharma',
    specialties: ['Academic Burnout', 'Career Placement Anxiety', 'Homesickness'],
    rating: 4.8,
    languages: ['English', 'Hindi', 'Punjabi'],
    image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=150',
    availability: ['11:00 - 12:00', '12:00 - 13:00', '15:00 - 16:00'],
    status: 'Available',
    workload: 40,
  },
  {
    id: 'c3',
    name: 'Prof. Meera Nair',
    specialties: ['Relationship Conflicts', 'Loneliness', 'Self-Esteem Issues'],
    rating: 4.7,
    languages: ['English', 'Malayalam', 'Tamil'],
    image: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=150',
    availability: ['09:00 - 10:00', '13:00 - 14:00', '15:00 - 16:00'],
    status: 'Busy',
    workload: 85,
  },
  {
    id: 'c4',
    name: 'Dr. Rajesh Patel',
    specialties: ['Crisis Counseling', 'Sleep Disorders', 'Grief & Trauma'],
    rating: 4.9,
    languages: ['English', 'Hindi', 'Gujarati'],
    image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=150',
    availability: ['10:00 - 11:00', '14:00 - 15:00', '16:00 - 17:00', '17:00 - 18:00'],
    status: 'Available',
    workload: 50,
  }
];

export const initialQueue: StudentQueueItem[] = [
  {
    id: 'STU-4912',
    riskLevel: 'Medium',
    waitTime: 12,
    reason: 'Severe sleep deprivation and placement stress.',
    assessmentId: 'a101',
    timestamp: '2026-08-04T18:45:00Z',
  },
  {
    id: 'STU-9921',
    riskLevel: 'Low',
    waitTime: 25,
    reason: 'Experiencing mild homesickness and exam stress.',
    assessmentId: 'a102',
    timestamp: '2026-08-04T18:32:00Z',
  }
];

export const initialAppointments: Appointment[] = [
  {
    id: 'ap1',
    studentId: 'STU-4912',
    studentName: 'Amit R. (Anonymous ID: STU-4912)',
    counselorId: 'c1',
    date: '2026-08-05',
    timeSlot: '09:00 - 10:00',
    status: 'Approved',
    mode: 'Video',
    notes: 'Follow-up regarding anxiety during mock tests.',
  },
  {
    id: 'ap2',
    studentId: 'STU-7731',
    studentName: 'Priya K. (Anonymous ID: STU-7731)',
    counselorId: 'c2',
    date: '2026-08-05',
    timeSlot: '11:00 - 12:00',
    status: 'Approved',
    mode: 'In-Person',
    notes: 'Placement anxiety and imposter syndrome.',
  },
  {
    id: 'ap3',
    studentId: 'STU-9921',
    studentName: 'Rohit S. (Anonymous ID: STU-9921)',
    counselorId: 'c3',
    date: '2026-08-06',
    timeSlot: '15:00 - 16:00',
    status: 'Pending',
    mode: 'Audio',
  }
];

export const initialAssessments: WellnessAssessment[] = [
  {
    id: 'a101',
    studentId: 'STU-4912',
    date: '2026-08-04',
    wellnessScore: 48,
    stressLevel: 'High',
    sleepQuality: 'Poor',
    aiSummary: 'Student is experiencing high levels of academic stress coupled with poor sleep (under 4 hours per night). Expresses significant concern regarding upcoming placement examinations.',
    suggestedActivities: ['5-Minute Exam De-stress Breathing', 'Progressive Muscle Relaxation', 'Strict Sleep Hygiene Schedule'],
    recommendedCounselorId: 'c1',
    whyThisScore: 'The wellness score is lowered by critical indicators in sleep quality, high academic pressure rating (9/10), and severe anxiety symptoms checklists.',
    confidence: 91,
    escalationReason: 'Elevated academic pressure + sleep quality scores meet automatic escalation threshold.',
    isCrisis: false,
    answers: {
      mood: 2,
      sleep: 3.5,
      stress: 8,
      anxiety: ['Muscle tension', 'Restlessness', 'Racing thoughts'],
      safety: 'No',
      academic: 9,
      loneliness: 3,
      appetite: 'Yes',
      exercise: 15,
    }
  },
  {
    id: 'a102',
    studentId: 'STU-9921',
    date: '2026-08-04',
    wellnessScore: 68,
    stressLevel: 'Moderate',
    sleepQuality: 'Average',
    aiSummary: 'Mild anxiety symptoms related to adjustment in the hostel environment. Student reports moderate homesickness but maintains good exercise habits and appetite.',
    suggestedActivities: ['Join Student Support Group', '10-Minute Mindful Walk', 'Call Home Scheduled Alarm'],
    recommendedCounselorId: 'c2',
    whyThisScore: 'High scores in physical exercise and appetite support the wellness rating, but homesickness and mild sleep disruptions hold it back from optimal range.',
    confidence: 88,
    isCrisis: false,
    answers: {
      mood: 3,
      sleep: 6,
      stress: 5,
      anxiety: ['Restlessness'],
      safety: 'No',
      academic: 5,
      loneliness: 4,
      appetite: 'No',
      exercise: 45,
    }
  }
];

export const initialDailyLogs: DailyLog[] = [
  { date: '2026-07-30', mood: 4, waterIntake: 2000, sleepHours: 7.5, exerciseMins: 30, habitsCompleted: ['meditation', 'reading'] },
  { date: '2026-07-31', mood: 3, waterIntake: 1500, sleepHours: 6.5, exerciseMins: 20, habitsCompleted: ['reading'] },
  { date: '2026-08-01', mood: 4, waterIntake: 2500, sleepHours: 7, exerciseMins: 40, habitsCompleted: ['meditation', 'reading', 'stretching'] },
  { date: '2026-08-02', mood: 5, waterIntake: 3000, sleepHours: 8, exerciseMins: 45, habitsCompleted: ['meditation', 'reading', 'stretching', 'gratefulness'] },
  { date: '2026-08-03', mood: 4, waterIntake: 2250, sleepHours: 7.5, exerciseMins: 30, habitsCompleted: ['meditation', 'reading', 'gratefulness'] },
  { date: '2026-08-04', mood: 3, waterIntake: 1750, sleepHours: 5.5, exerciseMins: 15, habitsCompleted: ['reading'] },
];

export const initialBadges: Badge[] = [
  { id: 'b1', name: 'Mindfulness Master', description: 'Log meditation habit 5 days in a row.', icon: 'BrainCircuit', unlockedAt: '2026-08-03T10:00:00Z' },
  { id: 'b2', name: 'Hydration Hero', description: 'Meet daily water intake goal of 2.5L.', icon: 'Droplets', unlockedAt: '2026-08-02T21:00:00Z' },
  { id: 'b3', name: 'Streak Starter', description: 'Log your wellness details 3 days in a row.', icon: 'Zap', unlockedAt: '2026-08-01T09:00:00Z' },
  { id: 'b4', name: 'Wellness Explorer', description: 'Complete your first comprehensive AI assessment.', icon: 'Compass', unlockedAt: '2026-08-04T12:00:00Z' },
  { id: 'b5', name: 'Early Bird', description: 'Wake up with a 7+ sleep hour check-in.', icon: 'Sun' },
  { id: 'b6', name: 'Consistency King', description: 'Maintain a 15-day wellness streak.', icon: 'Award' },
];

export const initialCampusPulse: CampusPulseMetric[] = [
  { category: 'Stress Level', score: 62, trend: 'up', details: 'Slightly elevated stress levels aggregated across the campus, particularly peaking in the pre-examination phases.' },
  { category: 'Anxiety', score: 55, trend: 'stable', details: 'Stable levels of mild to moderate anxiety symptoms reported, mostly correlated with placement season.' },
  { category: 'Sleep Health', score: 48, trend: 'down', details: 'Decline in average sleep duration (5.8 hours), showing a notable drop in the final year engineering cohort.' },
  { category: 'Burnout Index', score: 58, trend: 'up', details: 'Increased signs of academic exhaustion, particularly within competitive stream departments.' },
  { category: 'Academic Pressure', score: 70, trend: 'up', details: 'Highest score metric across the campus. Relates heavily to coursework deadlines and test schedules.' },
  { category: 'Placement Anxiety', score: 78, trend: 'up', details: 'Significant anxiety spikes recorded among third and fourth-year students during recruiter visits.' },
  { category: 'Homesickness', score: 42, trend: 'down', details: 'Gradual decline as the semester progresses and peer groups settle in.' }
];

export const initialDepartmentsAggregated: DepartmentAggregated[] = [
  { department: 'Computer Science & Engineering', count: 184, averageStress: 68, averageAnxiety: 58, averageSleep: 5.2, averageBurnout: 62, averageAcademic: 72 },
  { department: 'Electronics & Communication', count: 120, averageStress: 64, averageAnxiety: 56, averageSleep: 5.6, averageBurnout: 58, averageAcademic: 68 },
  { department: 'Information Technology', count: 96, averageStress: 66, averageAnxiety: 59, averageSleep: 5.4, averageBurnout: 60, averageAcademic: 70 },
  { department: 'Mechanical Engineering', count: 85, averageStress: 52, averageAnxiety: 46, averageSleep: 6.2, averageBurnout: 48, averageAcademic: 58 },
  { department: 'Electrical Engineering', count: 72, averageStress: 59, averageAnxiety: 50, averageSleep: 5.8, averageBurnout: 54, averageAcademic: 63 },
  { department: 'Civil Engineering', count: 48, averageStress: 48, averageAnxiety: 42, averageSleep: 6.5, averageBurnout: 42, averageAcademic: 52 },
  { department: 'Biotechnology', count: 32, averageStress: 50, averageAnxiety: 48, averageSleep: 6.0, averageBurnout: 46, averageAcademic: 55 },
  { department: 'Chemical Engineering', count: 8, averageStress: 0, averageAnxiety: 0, averageSleep: 0, averageBurnout: 0, averageAcademic: 0 } // Under 10 students (should be masked/omitted in comparative tables)
];

export const initialHotspots: CampusHotspot[] = [
  { location: 'Boys Hostel - Block A', type: 'Hostel', stressLevel: 'High', avgScore: 72, studentCount: 125 },
  { location: 'Boys Hostel - Block B', type: 'Hostel', stressLevel: 'Medium', avgScore: 58, studentCount: 140 },
  { location: 'Girls Hostel - Block C', type: 'Hostel', stressLevel: 'High', avgScore: 68, studentCount: 152 },
  { location: 'CSE Academic Building', type: 'Department', stressLevel: 'High', avgScore: 74, studentCount: 220 },
  { location: 'ECE Academic Building', type: 'Department', stressLevel: 'Medium', avgScore: 61, studentCount: 160 },
  { location: 'Mechanical Labs', type: 'Department', stressLevel: 'Low', avgScore: 45, studentCount: 95 },
  { location: 'Day Scholars (Off-Campus)', type: 'General', stressLevel: 'Medium', avgScore: 54, studentCount: 340 }
];
