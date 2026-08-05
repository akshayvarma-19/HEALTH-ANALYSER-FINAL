import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Counselor,
  StudentQueueItem,
  Appointment,
  WellnessAssessment,
  DailyLog,
  Badge,
  CampusPulseMetric,
  DepartmentAggregated,
  CampusHotspot,
  initialCounselors,
  initialQueue,
  initialAppointments,
  initialAssessments,
  initialDailyLogs,
  initialBadges,
  initialCampusPulse,
  initialDepartmentsAggregated,
  initialHotspots
} from '../data/dummyData';

export interface AppNotification {
  id: string;
  title: string;
  description: string;
  time: string;
  type: 'info' | 'warning' | 'success' | 'alert';
  read: boolean;
}

export interface CounselorNote {
  id: string;
  studentId: string;
  date: string;
  text: string;
  tags: string[];
  followUpDate?: string;
}

interface MindBridgeContextType {
  userRole: 'student' | 'counselor' | 'institution';
  setUserRole: (role: 'student' | 'counselor' | 'institution') => void;
  
  counselors: Counselor[];
  queue: StudentQueueItem[];
  appointments: Appointment[];
  assessments: WellnessAssessment[];
  dailyLogs: DailyLog[];
  badges: Badge[];
  counselorNotes: CounselorNote[];
  
  // Aggregated Institution Metrics (updated dynamically, though anonymized)
  campusPulse: CampusPulseMetric[];
  departmentsAggregated: DepartmentAggregated[];
  hotspots: CampusHotspot[];
  
  // Notifications
  notifications: AppNotification[];
  addNotification: (title: string, description: string, type: AppNotification['type']) => void;
  markNotificationsAsRead: () => void;
  
  // Student Actions
  submitAssessment: (answers: WellnessAssessment['answers']) => WellnessAssessment;
  bookAppointment: (appointment: Omit<Appointment, 'id' | 'status'>) => void;
  addDailyLog: (log: Omit<DailyLog, 'date'>) => void;
  crisisModeActive: boolean;
  setCrisisModeActive: (active: boolean) => void;
  consentAccepted: boolean;
  setConsentAccepted: (accepted: boolean) => void;
  
  // Counselor Actions
  joinQueueCall: (queueItemId: string) => void;
  completeQueueCall: (queueItemId: string) => void;
  addCounselorNote: (studentId: string, text: string, tags: string[], followUpDate?: string) => void;
  updateAppointmentStatus: (appointmentId: string, status: Appointment['status']) => void;
  
  // Institution Actions
  updatePulseMetrics: () => void;
}

const MindBridgeContext = createContext<MindBridgeContextType | undefined>(undefined);

export const MindBridgeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [userRole, setUserRole] = useState<'student' | 'counselor' | 'institution'>('student');
  const [counselors, setCounselors] = useState<Counselor[]>(initialCounselors);
  const [queue, setQueue] = useState<StudentQueueItem[]>(initialQueue);
  const [appointments, setAppointments] = useState<Appointment[]>(initialAppointments);
  const [assessments, setAssessments] = useState<WellnessAssessment[]>(initialAssessments);
  const [dailyLogs, setDailyLogs] = useState<DailyLog[]>(initialDailyLogs);
  const [badges, setBadges] = useState<Badge[]>(initialBadges);
  const [counselorNotes, setCounselorNotes] = useState<CounselorNote[]>([
    {
      id: 'n1',
      studentId: 'STU-4912',
      date: '2026-08-04',
      text: 'Student reported difficulty staying focused during tests due to excessive caffeine intake and racing thoughts. Advised reduction of stimulants after 4:00 PM and introduced the 4-7-8 breathing exercise.',
      tags: ['Academic Pressure', 'Anxiety'],
      followUpDate: '2026-08-11'
    }
  ]);
  const [campusPulse, setCampusPulse] = useState<CampusPulseMetric[]>(initialCampusPulse);
  const [departmentsAggregated, setDepartmentsAggregated] = useState<DepartmentAggregated[]>(initialDepartmentsAggregated);
  const [hotspots, setHotspots] = useState<CampusHotspot[]>(initialHotspots);
  const [crisisModeActive, setCrisisModeActive] = useState<boolean>(false);
  const [consentAccepted, setConsentAccepted] = useState<boolean>(false);
  
  const [notifications, setNotifications] = useState<AppNotification[]>([
    {
      id: 'notif-1',
      title: 'Welcome to MindBridge',
      description: 'Your secure, anonymous mental wellbeing portal is online.',
      time: '10 minutes ago',
      type: 'info',
      read: false,
    }
  ]);

  // Check consent from localStorage on load
  useEffect(() => {
    const consent = localStorage.getItem('mindbridge_consent');
    if (consent === 'true') {
      setConsentAccepted(true);
    }
  }, []);

  const handleSetConsentAccepted = (val: boolean) => {
    setConsentAccepted(val);
    localStorage.setItem('mindbridge_consent', String(val));
  };

  const addNotification = (title: string, description: string, type: AppNotification['type']) => {
    const newNotif: AppNotification = {
      id: `notif-${Date.now()}`,
      title,
      description,
      time: 'Just now',
      type,
      read: false,
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const markNotificationsAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  // Student: Submit Assessment
  const submitAssessment = (answers: WellnessAssessment['answers']) => {
    // 1. Calculate wellness score out of 100
    // Higher stress, higher anxiety list, poor sleep, safety risk => lower score
    let score = 100;
    
    // Mood (1 to 5) -> Contribution: up to 15 points
    score -= (5 - answers.mood) * 3;
    
    // Stress (1 to 10) -> Contribution: up to 20 points
    score -= (answers.stress - 1) * 2;
    
    // Academic Pressure (1 to 10) -> Contribution: up to 15 points
    score -= (answers.academic - 1) * 1.5;
    
    // Loneliness (1 to 5) -> Contribution: up to 10 points
    score -= (answers.loneliness - 1) * 2.5;
    
    // Sleep (under 7 hours starts reducing, under 4 hours is poor) -> up to 15 points
    if (answers.sleep < 7) {
      score -= Math.max(0, (7 - answers.sleep) * 3.5);
    }
    
    // Anxiety checklist length -> up to 15 points
    score -= Math.min(15, answers.anxiety.length * 3);
    
    // Exercise -> positive contributor: 0-30 mins reduces score, 30+ is optimal
    if (answers.exercise < 30) {
      score -= (30 - answers.exercise) * 0.2;
    }
    
    // Appetite changes
    if (answers.appetite === 'Yes') {
      score -= 5;
    }
    
    // Safety issue -> major drop
    let isCrisis = answers.safety === 'Yes';
    if (isCrisis) {
      score -= 30;
    }
    
    // Clamp score
    score = Math.max(10, Math.min(100, Math.round(score)));

    // Categorize stress
    let stressLevel: WellnessAssessment['stressLevel'] = 'Low';
    if (answers.stress >= 9 || isCrisis) {
      stressLevel = 'Severe';
    } else if (answers.stress >= 7) {
      stressLevel = 'High';
    } else if (answers.stress >= 4) {
      stressLevel = 'Moderate';
    }

    // Categorize sleep
    let sleepQuality: WellnessAssessment['sleepQuality'] = 'Good';
    if (answers.sleep < 5) {
      sleepQuality = 'Poor';
    } else if (answers.sleep < 7) {
      sleepQuality = 'Average';
    } else if (answers.sleep >= 9) {
      sleepQuality = 'Excellent';
    }

    // AI summary template matching answers
    let aiSummary = `Assessment indicates a wellness score of ${score}/100. `;
    const suggestions: string[] = [];
    let recommendedCounselorId = 'c2'; // Vivek Sharma default for academics

    if (isCrisis) {
      aiSummary += 'CRITICAL: Student has expressed safety concerns or extreme distress. Immediate support is required.';
      suggestions.push('Contact emergency crisis line 1800-599-0019', 'Speak to an on-duty medical professional', 'Practice grounding breathing techniques (5-5-5)');
      recommendedCounselorId = 'c4'; // Rajesh Patel (Crisis Specialty)
    } else if (stressLevel === 'High' || stressLevel === 'Severe') {
      aiSummary += 'Student is undergoing severe stress, primarily centered on academic and exam performance. Rest patterns are disrupted.';
      suggestions.push('Book a 1-on-1 counseling consultation', '5-Minute Box Breathing', 'Reduce screen-time after 9 PM');
      recommendedCounselorId = 'c1'; // Ananya Sen
    } else {
      aiSummary += 'Overall mental health shows stable markers with mild localized stress. Social support networks and regular habits are healthy.';
      suggestions.push('Participate in Campus Wellness Peer Groups', '15-Minute Outdoor Walk', 'Log habits daily');
      recommendedCounselorId = 'c2';
    }

    if (answers.loneliness >= 4) {
      recommendedCounselorId = 'c3'; // Meera Nair for Loneliness/Relationships
      suggestions.push('Engage in student clubs or joint reading sessions');
    }

    const whyThisScore = `Score calculated at ${score} due to ${stressLevel.toLowerCase()} stress metrics, ${sleepQuality.toLowerCase()} sleeping duration (${answers.sleep} hrs), and ${isCrisis ? 'CRITICAL safety symptoms.' : 'stable safety indicators.'}`;

    const newAssessment: WellnessAssessment = {
      id: `ass-${Date.now()}`,
      studentId: 'STU-CURRENT',
      date: new Date().toISOString().split('T')[0],
      wellnessScore: score,
      stressLevel,
      sleepQuality,
      aiSummary,
      suggestedActivities: suggestions,
      recommendedCounselorId,
      whyThisScore,
      confidence: Math.round(90 + Math.random() * 8),
      isCrisis,
      answers
    };

    // Save assessment
    setAssessments(prev => [newAssessment, ...prev]);

    // Handle Escalation & Queue Insertion (instant update to counselor queue!)
    if (isCrisis || stressLevel === 'Severe' || stressLevel === 'High' || score < 50) {
      const riskLevel = isCrisis ? 'High' : (stressLevel === 'Severe' || score < 40 ? 'High' : 'Medium');
      const queueReason = isCrisis 
        ? 'CRITICAL Safety Flags Raised on Assessment.' 
        : `Assessment flagged: Score ${score}, Stress Level: ${stressLevel}`;
      
      const newQueueItem: StudentQueueItem = {
        id: 'STU-CURRENT',
        riskLevel,
        waitTime: 0,
        reason: queueReason,
        assessmentId: newAssessment.id,
        timestamp: new Date().toISOString()
      };

      // Add to counselor queue (prioritize: High -> Medium -> Low)
      setQueue(prev => {
        const updated = [newQueueItem, ...prev];
        return updated.sort((a, b) => {
          const riskWeight = { High: 3, Medium: 2, Low: 1 };
          return riskWeight[b.riskLevel] - riskWeight[a.riskLevel];
        });
      });

      // Counselor notifications
      addNotification(
        isCrisis ? 'CRITICAL RISK DETECTED' : 'Assessment Alert',
        isCrisis ? 'High priority student entered waiting queue.' : 'New student assessment flagged for counselor queue.',
        isCrisis ? 'alert' : 'warning'
      );

      if (isCrisis) {
        setCrisisModeActive(true);
      }
    }

    // Award badge for completing assessment
    setBadges(prev => 
      prev.map(b => b.id === 'b4' && !b.unlockedAt ? { ...b, unlockedAt: new Date().toISOString() } : b)
    );

    // Dynamically update Campus Pulse data safely in an aggregated manner
    updatePulseMetrics();

    return newAssessment;
  };

  // Student: Book Appointment
  const bookAppointment = (appointment: Omit<Appointment, 'id' | 'status'>) => {
    const newAppointment: Appointment = {
      ...appointment,
      id: `ap-${Date.now()}`,
      status: 'Pending'
    };

    setAppointments(prev => [newAppointment, ...prev]);
    addNotification('Appointment Requested', `Session request submitted for ${appointment.date} at ${appointment.timeSlot}.`, 'success');
  };

  // Student: Log habits & check-in daily
  const addDailyLog = (log: Omit<DailyLog, 'date'>) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const newLog: DailyLog = {
      ...log,
      date: todayStr
    };

    setDailyLogs(prev => {
      // Remove today's log if it already exists, replace it
      const filtered = prev.filter(l => l.date !== todayStr);
      const updated = [newLog, ...filtered];
      return updated.sort((a, b) => b.date.localeCompare(a.date));
    });

    // Check badges unlocking logic
    // Hydration Hero: waterIntake >= 2500
    if (log.waterIntake >= 2500) {
      setBadges(prev => prev.map(b => b.id === 'b2' && !b.unlockedAt ? { ...b, unlockedAt: new Date().toISOString() } : b));
    }

    // Streak logic calculation (simple demo streak increment)
    addNotification('Check-in Logged', 'Daily habits logged. Keep up the streak!', 'success');
  };

  // Counselor Queue actions
  const joinQueueCall = (queueItemId: string) => {
    setQueue(prev => prev.filter(q => q.id !== queueItemId));
    addNotification('Session Started', `Now in active consultation with student ID: ${queueItemId}.`, 'info');
  };

  const completeQueueCall = (queueItemId: string) => {
    setQueue(prev => prev.filter(q => q.id !== queueItemId));
    addNotification('Session Completed', `Consultation with student ID: ${queueItemId} marked complete.`, 'success');
  };

  const addCounselorNote = (studentId: string, text: string, tags: string[], followUpDate?: string) => {
    const newNote: CounselorNote = {
      id: `note-${Date.now()}`,
      studentId,
      date: new Date().toISOString().split('T')[0],
      text,
      tags,
      followUpDate
    };
    setCounselorNotes(prev => [newNote, ...prev]);
    addNotification('Note Added', `A case file note was successfully recorded for ${studentId}.`, 'success');
  };

  const updateAppointmentStatus = (appointmentId: string, status: Appointment['status']) => {
    setAppointments(prev => prev.map(ap => {
      if (ap.id === appointmentId) {
        return { ...ap, status };
      }
      return ap;
    }));
    addNotification('Appointment Updated', `Appointment ${appointmentId} status changed to ${status}.`, 'info');
  };

  // Institution aggregation updates (mock recalculation)
  const updatePulseMetrics = () => {
    // Recalculate average campus scores slightly based on active assessments to simulate real data updates
    setCampusPulse(prev => prev.map(m => {
      if (m.category === 'Stress Level') {
        return { ...m, score: Math.round(62 + (Math.random() * 4 - 2)) };
      }
      if (m.category === 'Academic Pressure') {
        return { ...m, score: Math.round(70 + (Math.random() * 2 - 1)) };
      }
      return m;
    }));

    // Update Computer Science stats to show simulation
    setDepartmentsAggregated(prev => prev.map(d => {
      if (d.department === 'Computer Science & Engineering') {
        return { ...d, count: d.count + 1 };
      }
      return d;
    }));
  };

  return (
    <MindBridgeContext.Provider value={{
      userRole,
      setUserRole,
      counselors,
      queue,
      appointments,
      assessments,
      dailyLogs,
      badges,
      counselorNotes,
      campusPulse,
      departmentsAggregated,
      hotspots,
      notifications,
      addNotification,
      markNotificationsAsRead,
      submitAssessment,
      bookAppointment,
      addDailyLog,
      crisisModeActive,
      setCrisisModeActive,
      consentAccepted,
      setConsentAccepted: handleSetConsentAccepted,
      joinQueueCall,
      completeQueueCall,
      addCounselorNote,
      updateAppointmentStatus,
      updatePulseMetrics
    }}>
      {children}
    </MindBridgeContext.Provider>
  );
};

export const useMindBridge = () => {
  const context = useContext(MindBridgeContext);
  if (context === undefined) {
    throw new Error('useMindBridge must be used within a MindBridgeProvider');
  }
  return context;
};
