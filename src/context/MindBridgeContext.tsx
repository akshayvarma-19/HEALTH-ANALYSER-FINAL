import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Counselor,
  StudentQueueItem,
  Appointment,
  WellnessAssessment,
  DailyLog,
  Badge,
  DepartmentAggregated,
  CampusHotspot,
  CounselorComplaint,
  RoleNotification,
  demoStudents,
  demoCounselors,
  initialComplaints,
  initialCounselors,
  initialQueue,
  initialAppointments,
  initialAssessments,
  initialDailyLogs,
  initialBadges,
  initialDepartmentsAggregated,
  initialHotspots,
  initialStudentNotifications,
  initialCounselorNotifications,
  initialInstitutionNotifications
} from '../data/dummyData';

export interface CounselorNote {
  id: string;
  studentId: string;
  date: string;
  text: string;
  tags: string[];
  followUpDate?: string;
}

export interface ActiveUser {
  role: 'student' | 'counselor' | 'institution';
  id: string;
  name: string;
  email: string;
  department?: string;
  title?: string;
}

interface MindBridgeContextType {
  userRole: 'student' | 'counselor' | 'institution';
  setUserRole: (role: 'student' | 'counselor' | 'institution') => void;
  activeUser: ActiveUser;
  isAuthenticated: boolean;
  login: (role: 'student' | 'counselor' | 'institution', user: { id: string; name: string; email: string; department?: string; title?: string }) => void;
  logout: () => void;
  switchUser: (role: 'student' | 'counselor' | 'institution', id?: string) => void;
  
  counselors: Counselor[];
  queue: StudentQueueItem[];
  appointments: Appointment[];
  assessments: WellnessAssessment[];
  dailyLogs: DailyLog[];
  badges: Badge[];
  counselorNotes: CounselorNote[];
  complaints: CounselorComplaint[];
  
  // Aggregated Institution Metrics
  departmentsAggregated: DepartmentAggregated[];
  hotspots: CampusHotspot[];
  
  // Independent Portal Notifications
  studentNotifications: RoleNotification[];
  counselorNotifications: RoleNotification[];
  institutionNotifications: RoleNotification[];
  addNotification: (title: string, description: string, type?: string) => void;
  markRead: (role: 'student' | 'counselor' | 'institution', id: string) => void;
  markAllRead: (role: 'student' | 'counselor' | 'institution') => void;
  clearNotifications: (role: 'student' | 'counselor' | 'institution') => void;
  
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
  submitComplaint: (category: CounselorComplaint['category'], subject: string, description: string) => void;
  
  // Institution Actions
  resolveComplaint: (complaintId: string, resolutionNote?: string) => void;
}

const MindBridgeContext = createContext<MindBridgeContextType | undefined>(undefined);

export const MindBridgeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Read session storage for persistence on refresh
  const storedSessionStr = sessionStorage.getItem('mindbridge_session');
  let initialAuth = false;
  let initialRole: 'student' | 'counselor' | 'institution' = 'student';
  let initialUser: ActiveUser = {
    role: 'student',
    id: demoStudents[0].id,
    name: demoStudents[0].name,
    email: demoStudents[0].email,
    department: demoStudents[0].department
  };

  if (storedSessionStr) {
    try {
      const parsed = JSON.parse(storedSessionStr);
      if (parsed && parsed.isAuthenticated && parsed.activeUser) {
        initialAuth = true;
        initialRole = parsed.activeUser.role;
        initialUser = parsed.activeUser;
      }
    } catch (e) {
      // Ignore JSON parse error
    }
  }

  const [userRole, setUserRole] = useState<'student' | 'counselor' | 'institution'>(initialRole);
  const [activeUser, setActiveUser] = useState<ActiveUser>(initialUser);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(initialAuth);

  const login = (
    role: 'student' | 'counselor' | 'institution',
    user: { id: string; name: string; email: string; department?: string; title?: string }
  ) => {
    const newUser: ActiveUser = {
      role,
      id: user.id,
      name: user.name,
      email: user.email,
      department: user.department,
      title: user.title
    };
    setUserRole(role);
    setActiveUser(newUser);
    setIsAuthenticated(true);
    sessionStorage.setItem('mindbridge_session', JSON.stringify({ isAuthenticated: true, activeUser: newUser }));
  };

  const logout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('mindbridge_session');
  };

  const switchUser = (role: 'student' | 'counselor' | 'institution', id?: string) => {
    setUserRole(role);
    let newUser: ActiveUser;
    if (role === 'student') {
      const match = demoStudents.find(s => s.id === id) || demoStudents[0];
      newUser = {
        role: 'student',
        id: match.id,
        name: match.id === 'STU-101' ? 'Akshay' : match.id === 'STU-102' ? 'Deshana' : match.name,
        email: match.email,
        department: match.department
      };
    } else if (role === 'counselor') {
      const match = demoCounselors.find(c => c.id === id) || demoCounselors[0];
      newUser = {
        role: 'counselor',
        id: match.id,
        name: match.id === 'CNS-201' ? 'Ram' : match.name,
        email: match.email,
        title: match.title
      };
    } else {
      newUser = {
        role: 'institution',
        id: 'INS-501',
        name: 'SRM',
        email: 'admin@srm.edu'
      };
    }
    setActiveUser(newUser);
    setIsAuthenticated(true);
    sessionStorage.setItem('mindbridge_session', JSON.stringify({ isAuthenticated: true, activeUser: newUser }));
  };

  const [counselors, setCounselors] = useState<Counselor[]>(initialCounselors);
  const [queue, setQueue] = useState<StudentQueueItem[]>(initialQueue);
  const [appointments, setAppointments] = useState<Appointment[]>(initialAppointments);
  const [assessments, setAssessments] = useState<WellnessAssessment[]>(initialAssessments);
  const [dailyLogs, setDailyLogs] = useState<DailyLog[]>(initialDailyLogs);
  const [badges, setBadges] = useState<Badge[]>(initialBadges);
  const [counselorNotes, setCounselorNotes] = useState<CounselorNote[]>([
    {
      id: 'n1',
      studentId: 'STU-101',
      date: '2026-08-04',
      text: 'Student reported difficulty staying focused during tests due to excessive caffeine intake and racing thoughts. Advised reduction of stimulants after 4:00 PM and introduced the 4-7-8 breathing exercise.',
      tags: ['Academic Pressure', 'Anxiety'],
      followUpDate: '2026-08-11'
    }
  ]);
  const [complaints, setComplaints] = useState<CounselorComplaint[]>(initialComplaints);
  const [departmentsAggregated, setDepartmentsAggregated] = useState<DepartmentAggregated[]>(initialDepartmentsAggregated);
  const [hotspots, setHotspots] = useState<CampusHotspot[]>(initialHotspots);
  const [crisisModeActive, setCrisisModeActive] = useState<boolean>(false);
  const [consentAccepted, setConsentAccepted] = useState<boolean>(false);

  // Independent Notifications per Portal
  const [studentNotifications, setStudentNotifications] = useState<RoleNotification[]>(initialStudentNotifications);
  const [counselorNotifications, setCounselorNotifications] = useState<RoleNotification[]>(initialCounselorNotifications);
  const [institutionNotifications, setInstitutionNotifications] = useState<RoleNotification[]>(initialInstitutionNotifications);

  const markRead = (role: 'student' | 'counselor' | 'institution', id: string) => {
    if (role === 'student') {
      setStudentNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    } else if (role === 'counselor') {
      setCounselorNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    } else {
      setInstitutionNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    }
  };

  const markAllRead = (role: 'student' | 'counselor' | 'institution') => {
    if (role === 'student') {
      setStudentNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } else if (role === 'counselor') {
      setCounselorNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } else {
      setInstitutionNotifications(prev => prev.map(n => ({ ...n, read: true })));
    }
  };

  const addNotification = (title: string, description: string, type?: string) => {
    const newItem: RoleNotification = {
      id: `notif-${Date.now()}`,
      title,
      description,
      time: 'Just now',
      read: false
    };
    if (userRole === 'student') {
      setStudentNotifications(prev => [newItem, ...prev]);
    } else if (userRole === 'counselor') {
      setCounselorNotifications(prev => [newItem, ...prev]);
    } else {
      setInstitutionNotifications(prev => [newItem, ...prev]);
    }
  };

  const clearNotifications = (role: 'student' | 'counselor' | 'institution') => {
    if (role === 'student') {
      setStudentNotifications([]);
    } else if (role === 'counselor') {
      setCounselorNotifications([]);
    } else {
      setInstitutionNotifications([]);
    }
  };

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

  // Student: Submit Assessment
  const submitAssessment = (answers: WellnessAssessment['answers']) => {
    let score = 100;
    score -= (5 - answers.mood) * 3;
    score -= (answers.stress - 1) * 2;
    score -= (answers.academic - 1) * 1.5;
    score -= (answers.loneliness - 1) * 2.5;
    if (answers.sleep < 7) {
      score -= Math.max(0, (7 - answers.sleep) * 3.5);
    }
    score -= Math.min(15, answers.anxiety.length * 3);
    if (answers.exercise < 30) {
      score -= (30 - answers.exercise) * 0.2;
    }
    if (answers.appetite === 'Yes') {
      score -= 5;
    }
    let isCrisis = answers.safety === 'Yes';
    if (isCrisis) {
      score -= 30;
    }
    score = Math.max(10, Math.min(100, Math.round(score)));

    let stressLevel: WellnessAssessment['stressLevel'] = 'Low';
    if (answers.stress >= 9 || isCrisis) {
      stressLevel = 'Severe';
    } else if (answers.stress >= 7) {
      stressLevel = 'High';
    } else if (answers.stress >= 4) {
      stressLevel = 'Moderate';
    }

    let sleepQuality: WellnessAssessment['sleepQuality'] = 'Good';
    if (answers.sleep < 5) {
      sleepQuality = 'Poor';
    } else if (answers.sleep < 7) {
      sleepQuality = 'Average';
    } else if (answers.sleep >= 9) {
      sleepQuality = 'Excellent';
    }

    let aiSummary = `Assessment indicates a wellness score of ${score}/100. `;
    const suggestions: string[] = [];
    let recommendedCounselorId = 'CNS-201';

    if (isCrisis) {
      aiSummary += 'CRITICAL: Student has expressed safety concerns or extreme distress. Immediate support is required.';
      suggestions.push('Contact emergency crisis line 1800-599-0019', 'Speak to an on-duty medical professional', 'Practice grounding breathing techniques (5-5-5)');
      recommendedCounselorId = 'CNS-202';
    } else if (stressLevel === 'High' || stressLevel === 'Severe') {
      aiSummary += 'Student is undergoing severe stress, primarily centered on academic and exam performance. Rest patterns are disrupted.';
      suggestions.push('Book a 1-on-1 counseling consultation', '5-Minute Box Breathing', 'Reduce screen-time after 9 PM');
      recommendedCounselorId = 'CNS-201';
    } else {
      aiSummary += 'Overall mental health shows stable markers with mild localized stress. Social support networks and regular habits are healthy.';
      suggestions.push('Participate in Campus Wellness Peer Groups', '15-Minute Outdoor Walk', 'Log habits daily');
      recommendedCounselorId = 'CNS-201';
    }

    const whyThisScore = `Score calculated at ${score} due to ${stressLevel.toLowerCase()} stress metrics, ${sleepQuality.toLowerCase()} sleeping duration (${answers.sleep} hrs), and ${isCrisis ? 'CRITICAL safety symptoms.' : 'stable safety indicators.'}`;

    const newAssessment: WellnessAssessment = {
      id: `ass-${Date.now()}`,
      studentId: activeUser.id || 'STU-101',
      date: new Date().toISOString().split('T')[0],
      wellnessScore: score,
      stressLevel,
      sleepQuality,
      aiSummary: `${activeUser.name} (${activeUser.id}): ` + aiSummary,
      suggestedActivities: suggestions,
      recommendedCounselorId,
      whyThisScore,
      confidence: Math.round(90 + Math.random() * 8),
      isCrisis,
      answers
    };

    setAssessments(prev => [newAssessment, ...prev]);

    if (isCrisis || stressLevel === 'Severe' || stressLevel === 'High' || score < 50) {
      const riskLevel = isCrisis ? 'High' : (stressLevel === 'Severe' || score < 40 ? 'High' : 'Medium');
      const queueReason = isCrisis 
        ? 'CRITICAL Safety Flags Raised on Assessment.' 
        : `Assessment flagged: Score ${score}, Stress Level: ${stressLevel}`;
      
      const newQueueItem: StudentQueueItem = {
        id: activeUser.id || 'STU-101',
        riskLevel,
        waitTime: 0,
        reason: queueReason,
        assessmentId: newAssessment.id,
        timestamp: new Date().toISOString()
      };

      setQueue(prev => {
        const filtered = prev.filter(q => q.id !== newQueueItem.id);
        const updated = [newQueueItem, ...filtered];
        return updated.sort((a, b) => {
          const riskWeight = { High: 3, Medium: 2, Low: 1 };
          return riskWeight[b.riskLevel] - riskWeight[a.riskLevel];
        });
      });

      if (isCrisis) {
        setCrisisModeActive(true);
      }
    }

    setBadges(prev => 
      prev.map(b => b.id === 'b4' && !b.unlockedAt ? { ...b, unlockedAt: new Date().toISOString() } : b)
    );

    return newAssessment;
  };

  // Student: Book Appointment
  const bookAppointment = (appointment: Omit<Appointment, 'id' | 'status'>) => {
    const newAppointment: Appointment = {
      ...appointment,
      studentId: appointment.studentId || activeUser.id || 'STU-101',
      studentName: appointment.studentName || `${activeUser.name} (${activeUser.id || 'STU-101'})`,
      id: `ap-${Date.now()}`,
      status: 'Pending'
    };

    setAppointments(prev => [newAppointment, ...prev]);
  };

  // Student: Log habits & check-in daily
  const addDailyLog = (log: Omit<DailyLog, 'date'>) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const newLog: DailyLog = {
      ...log,
      date: todayStr
    };

    setDailyLogs(prev => {
      const filtered = prev.filter(l => l.date !== todayStr);
      const updated = [newLog, ...filtered];
      return updated.sort((a, b) => b.date.localeCompare(a.date));
    });

    if (log.waterIntake >= 2500) {
      setBadges(prev => prev.map(b => b.id === 'b2' && !b.unlockedAt ? { ...b, unlockedAt: new Date().toISOString() } : b));
    }
  };

  // Counselor Queue actions
  const joinQueueCall = (queueItemId: string) => {
    setQueue(prev => prev.filter(q => q.id !== queueItemId));
  };

  const completeQueueCall = (queueItemId: string) => {
    setQueue(prev => prev.filter(q => q.id !== queueItemId));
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
  };

  const updateAppointmentStatus = (appointmentId: string, status: Appointment['status']) => {
    setAppointments(prev => prev.map(ap => {
      if (ap.id === appointmentId) {
        return { ...ap, status };
      }
      return ap;
    }));
  };

  // Counselor: Submit Complaint
  const submitComplaint = (category: CounselorComplaint['category'], subject: string, description: string) => {
    const newComplaint: CounselorComplaint = {
      id: `cmp-${Date.now()}`,
      counselorId: activeUser.id,
      counselorName: activeUser.name,
      date: new Date().toISOString().split('T')[0],
      category,
      subject,
      description,
      status: 'Pending'
    };
    setComplaints(prev => [newComplaint, ...prev]);
  };

  // Institution: Resolve Complaint
  const resolveComplaint = (complaintId: string, resolutionNote?: string) => {
    setComplaints(prev => prev.map(c => {
      if (c.id === complaintId) {
        return {
          ...c,
          status: 'Resolved',
          resolutionNote: resolutionNote || 'Resolved by institution administration.'
        };
      }
      return c;
    }));
  };

  return (
    <MindBridgeContext.Provider value={{
      userRole,
      setUserRole,
      activeUser,
      isAuthenticated,
      login,
      logout,
      switchUser,
      counselors,
      queue,
      appointments,
      assessments,
      dailyLogs,
      badges,
      counselorNotes,
      complaints,
      departmentsAggregated,
      hotspots,
      studentNotifications,
      counselorNotifications,
      institutionNotifications,
      addNotification,
      markRead,
      markAllRead,
      clearNotifications,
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
      submitComplaint,
      resolveComplaint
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

