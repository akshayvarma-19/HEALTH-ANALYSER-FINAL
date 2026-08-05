import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MindBridgeProvider } from './context/MindBridgeContext';

// Layouts
import StudentLayout from './layouts/StudentLayout';
import CounselorLayout from './layouts/CounselorLayout';
import InstitutionLayout from './layouts/InstitutionLayout';

// Gateway Page
import LandingPage from './pages/LandingPage';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import AIConsultation from './pages/student/AIConsultation';
import AppointmentBooking from './pages/student/AppointmentBooking';
import AIChat from './pages/student/AIChat';
import DailyWellness from './pages/student/DailyWellness';
import StudentProfile from './pages/student/StudentProfile';

// Counselor Pages
import CounselorDashboard from './pages/counselor/CounselorDashboard';
import CounselorQueue from './pages/counselor/CounselorQueue';
import CounselorAppointments from './pages/counselor/CounselorAppointments';
import CounselorCases from './pages/counselor/CounselorCases';
import CounselorNotes from './pages/counselor/CounselorNotes';
import CounselorAnalytics from './pages/counselor/CounselorAnalytics';
import CounselorProfile from './pages/counselor/CounselorProfile';

// Institution Pages
import InstitutionDashboard from './pages/institution/InstitutionDashboard';
import CampusPulse from './pages/institution/CampusPulse';
import InstitutionAnalytics from './pages/institution/InstitutionAnalytics';
import CampusHotspots from './pages/institution/CampusHotspots';
import InstitutionCounselors from './pages/institution/InstitutionCounselors';
import InstitutionReports from './pages/institution/InstitutionReports';
import InstitutionSettings from './pages/institution/InstitutionSettings';

export const App: React.FC = () => {
  return (
    <MindBridgeProvider>
      <BrowserRouter>
        <Routes>
          {/* Gateway Portal */}
          <Route path="/" element={<LandingPage />} />

          {/* Student Sub-routes */}
          <Route path="/student" element={<StudentLayout />}>
            <Route index element={<StudentDashboard />} />
            <Route path="assessment" element={<AIConsultation />} />
            <Route path="appointments" element={<AppointmentBooking />} />
            <Route path="chat" element={<AIChat />} />
            <Route path="wellness" element={<DailyWellness />} />
            <Route path="profile" element={<StudentProfile />} />
            <Route path="*" element={<Navigate to="/student" replace />} />
          </Route>

          {/* Counselor Sub-routes */}
          <Route path="/counselor" element={<CounselorLayout />}>
            <Route index element={<CounselorDashboard />} />
            <Route path="queue" element={<CounselorQueue />} />
            <Route path="appointments" element={<CounselorAppointments />} />
            <Route path="cases" element={<CounselorCases />} />
            <Route path="notes" element={<CounselorNotes />} />
            <Route path="analytics" element={<CounselorAnalytics />} />
            <Route path="profile" element={<CounselorProfile />} />
            <Route path="*" element={<Navigate to="/counselor" replace />} />
          </Route>

          {/* Institution Sub-routes */}
          <Route path="/institution" element={<InstitutionLayout />}>
            <Route index element={<InstitutionDashboard />} />
            <Route path="pulse" element={<CampusPulse />} />
            <Route path="analytics" element={<InstitutionAnalytics />} />
            <Route path="hotspots" element={<CampusHotspots />} />
            <Route path="counselors" element={<InstitutionCounselors />} />
            <Route path="reports" element={<InstitutionReports />} />
            <Route path="settings" element={<InstitutionSettings />} />
            <Route path="*" element={<Navigate to="/institution" replace />} />
          </Route>

          {/* Fallback redirection */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </MindBridgeProvider>
  );
};

export default App;
