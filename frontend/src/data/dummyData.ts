export interface StudentAccount {
  id: string;
  name: string;
  email: string;
  department: string;
}

export const demoStudents: StudentAccount[] = [];

export interface CounselorAccount {
  id: string;
  name: string;
  email: string;
  title: string;
  specialties: string[];
}

export const demoCounselors: CounselorAccount[] = [];

export interface CounselorComplaint {
  id: string;
  counselorId: string;
  counselorName: string;
  date: string;
  category: 'Workload' | 'Infrastructure' | 'Student Behavior' | 'Technical' | 'Other';
  subject: string;
  description: string;
  status: 'Pending' | 'In Review' | 'Resolved';
  resolutionNote?: string;
}

export const initialComplaints: CounselorComplaint[] = [];

export interface Counselor {
  id: string;
  name: string;
  specialties: string[];
  rating: number;
  languages: string[];
  image: string;
  availability: string[];
  status: 'Available' | 'Busy' | 'Offline';
  workload: number;
}

export interface StudentQueueItem {
  id: string;
  riskLevel: 'High' | 'Medium' | 'Low';
  waitTime: number;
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
  riskPriority?: 'High' | 'Medium' | 'Low';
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
  date: string;
  mood: number;
  waterIntake: number;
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

export interface RoleNotification {
  id: string;
  title: string;
  description: string;
  time: string;
  read: boolean;
}

export const initialStudentNotifications: RoleNotification[] = [];
export const initialCounselorNotifications: RoleNotification[] = [];
export const initialInstitutionNotifications: RoleNotification[] = [];

export const initialCounselors: Counselor[] = [];
export const initialQueue: StudentQueueItem[] = [];
export const initialAppointments: Appointment[] = [];
export const initialAssessments: WellnessAssessment[] = [];
export const initialDailyLogs: DailyLog[] = [];

export const initialBadges: Badge[] = [
  { id: 'b1', name: 'Mindfulness Master', description: 'Log meditation habit 5 days in a row.', icon: 'BrainCircuit' },
  { id: 'b2', name: 'Hydration Hero', description: 'Meet daily water intake goal of 2.5L.', icon: 'Droplets' },
  { id: 'b3', name: 'Streak Starter', description: 'Log your wellness details 3 days in a row.', icon: 'Zap' },
  { id: 'b4', name: 'Wellness Explorer', description: 'Complete your first comprehensive AI assessment.', icon: 'Compass' },
  { id: 'b5', name: 'Early Bird', description: 'Wake up with a 7+ sleep hour check-in.', icon: 'Sun' },
  { id: 'b6', name: 'Consistency King', description: 'Maintain a 15-day wellness streak.', icon: 'Award' }
];

export const initialDepartmentsAggregated: DepartmentAggregated[] = [];
export const initialHotspots: CampusHotspot[] = [];
