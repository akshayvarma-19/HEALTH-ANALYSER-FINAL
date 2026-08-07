import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiClient } from '../api/client';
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

function calculateLocalGAD7(answers: any, studentName: string, studentId: string) {
  const scores = [
    Number(answers.q1) || 0,
    Number(answers.q2) || 0,
    Number(answers.q3) || 0,
    Number(answers.q4) || 0,
    Number(answers.q5) || 0,
    Number(answers.q6) || 0,
    Number(answers.q7) || 0,
  ];
  const gad7Score = scores.reduce((a, b) => a + b, 0);
  const wellnessScore = Math.max(10, Math.min(100, Math.round(100 - (gad7Score / 21) * 75)));
  const isCrisis = gad7Score >= 15;
  const stressLevel = gad7Score >= 15 ? 'Severe' : gad7Score >= 10 ? 'High' : gad7Score >= 5 ? 'Moderate' : 'Low';
  const aiSummary = `${studentName} (${studentId}): GAD-7 assessment completed with a score of ${gad7Score}/21.`;
  const suggestedActivities = isCrisis ? ['Tele-MANAS (14416)', '4-7-8 Breathing'] : ['5-Min Box Breathing', '15-Min Walk'];
  const whyThisScore = `GAD-7 score ${gad7Score}/21 (${stressLevel} stress metrics).`;
  return { gad7Score, wellnessScore, stressLevel, aiSummary, suggestedActivities, whyThisScore, isCrisis };
}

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
  submitAssessment: (answers: any) => Promise<WellnessAssessment> | WellnessAssessment;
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
    id: demoStudents[0]?.id || '',
    name: demoStudents[0]?.name || '',
    email: demoStudents[0]?.email || '',
    department: demoStudents[0]?.department || ''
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
  
  useEffect(() => {
    if (isAuthenticated && activeUser?.role === 'student') {
      apiClient.getStudentCounselors().then(data => {
        if (data && data.counselors && data.counselors.length > 0) {
          setCounselors(data.counselors);
        }
      }).catch(err => {
        console.error('Failed to fetch real counselors, falling back to dummy data:', err);
      });
    }
  }, [isAuthenticated, activeUser]);

  const [queue, setQueue] = useState<StudentQueueItem[]>(initialQueue);
  const [appointments, setAppointments] = useState<Appointment[]>(initialAppointments);
  
  useEffect(() => {
    if (isAuthenticated && activeUser) {
      if (activeUser.role === 'student') {
        apiClient.getStudentAppointments().then(data => {
          if (data && data.appointments && data.appointments.length > 0) {
            setAppointments(data.appointments);
          }
        }).catch(err => console.error('Failed to fetch real appointments:', err));

        apiClient.getDailyLogs().then(data => {
          if (data && data.logs) {
            setDailyLogs(data.logs);
          }
        }).catch(err => console.error('Failed to fetch real daily logs:', err));

        apiClient.getAssessmentHistory().then(data => {
          if (data && data.assessments) {
            setAssessments(data.assessments);
          }
        }).catch(err => console.error('Failed to fetch real assessments:', err));
      } else if (activeUser.role === 'counselor') {
        apiClient.getCounselorAppointments().then(data => {
          if (data && data.appointments && data.appointments.length > 0) {
            setAppointments(data.appointments);
          }
        }).catch(err => console.error('Failed to fetch real counselor appointments:', err));

        apiClient.getCounselorCases().then(data => {
          if (data && data.cases) {
            const allAssessments: any[] = [];
            data.cases.forEach((c: any) => {
              if (c.assessments) {
                allAssessments.push(...c.assessments);
              }
            });
            if (allAssessments.length > 0) {
              setAssessments(allAssessments);
            }
          }
        }).catch(err => console.error('Failed to fetch counselor cases:', err));
      }
    }
  }, [isAuthenticated, activeUser]);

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
  const submitAssessment = async (answers: any) => {
    try {
      const res = await apiClient.submitAssessment(answers);
      if (res && res.assessment) {
        const newAssessment: WellnessAssessment = {
          id: res.assessment.id,
          studentId: activeUser.id || 'STU-101',
          date: new Date().toISOString().split('T')[0],
          wellnessScore: res.assessment.wellnessScore,
          stressLevel: (res.assessment.stressLevel === 'SEVERE' ? 'Severe' : res.assessment.stressLevel === 'HIGH' ? 'High' : res.assessment.stressLevel === 'MODERATE' ? 'Moderate' : 'Low') as any,
          sleepQuality: res.assessment.sleepQuality || 'Good',
          aiSummary: res.assessment.aiSummary,
          suggestedActivities: res.assessment.suggestedActivities || [],
          recommendedCounselorId: res.assessment.recommendedCounselorId || 'CNS-201',
          whyThisScore: res.assessment.whyThisScore,
          confidence: res.assessment.confidence || 95,
          isCrisis: res.assessment.isCrisis,
          answers
        };
        setAssessments(prev => [newAssessment, ...prev]);
        if (newAssessment.isCrisis) setCrisisModeActive(true);
        return newAssessment;
      }
    } catch (err: any) {
      console.warn('Backend API submit failed, completing locally:', err?.message);
    }

    // Fallback local calculation
    const gad7Calc = calculateLocalGAD7(answers, activeUser.name, activeUser.id);
    const newAssessment: WellnessAssessment = {
      id: `ass-${Date.now()}`,
      studentId: activeUser.id || 'STU-101',
      date: new Date().toISOString().split('T')[0],
      wellnessScore: gad7Calc.wellnessScore,
      stressLevel: (gad7Calc.stressLevel === 'Severe' ? 'Severe' : gad7Calc.stressLevel === 'High' ? 'High' : gad7Calc.stressLevel === 'Moderate' ? 'Moderate' : 'Low') as any,
      sleepQuality: 'Good',
      aiSummary: gad7Calc.aiSummary,
      suggestedActivities: gad7Calc.suggestedActivities,
      recommendedCounselorId: 'CNS-201',
      whyThisScore: gad7Calc.whyThisScore,
      confidence: 95,
      isCrisis: gad7Calc.isCrisis,
      answers
    };
    setAssessments(prev => [newAssessment, ...prev]);
    if (newAssessment.isCrisis) setCrisisModeActive(true);
    return newAssessment;
  };

  // Student: Book Appointment
  const bookAppointment = async (appointment: Omit<Appointment, 'id' | 'status'>) => {
    try {
      const res = await apiClient.bookAppointment({
        counselorId: appointment.counselorId,
        date: appointment.date,
        timeSlot: appointment.timeSlot,
        mode: appointment.mode
      });
      if (res && res.appointment) {
        const newAppointment: Appointment = {
          ...appointment,
          id: res.appointment.id || `ap-${Date.now()}`,
          status: 'Pending'
        };
        setAppointments(prev => [newAppointment, ...prev]);
        return;
      }
    } catch (err: any) {
      console.warn('Backend book appointment failed, saving locally:', err?.message);
    }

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
  const addDailyLog = async (log: Omit<DailyLog, 'date'>) => {
    const todayStr = new Date().toISOString().split('T')[0];
    try {
      await apiClient.addDailyLog({
        mood: log.mood,
        waterIntake: log.waterIntake,
        sleepHours: log.sleepHours,
        exerciseMins: log.exerciseMins,
        habitsCompleted: log.habitsCompleted
      });
    } catch (e) {}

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
    // Optimistic UI update
    setAppointments(prev => prev.map(ap => {
      if (ap.id === appointmentId) {
        return { ...ap, status };
      }
      return ap;
    }));

    // Update backend
    apiClient.updateAppointmentStatus(appointmentId, status)
      .catch(err => console.error('Failed to update appointment status:', err));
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

