import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MindBridgeProvider } from './context/MindBridgeContext';

// Layouts
import StudentLayout from './layouts/StudentLayout';
import CounselorLayout from './layouts/CounselorLayout';
import InstitutionLayout from './layouts/InstitutionLayout';

// Gateway & Login Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import StudentLoginPage from './pages/auth/StudentLoginPage';
import CounselorLoginPage from './pages/auth/CounselorLoginPage';
import InstitutionLoginPage from './pages/auth/InstitutionLoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import AIConsultation from './pages/student/AIConsultation';
import AppointmentBooking from './pages/student/AppointmentBooking';
import AIChat from './pages/student/AIChat';
import DailyWellness from './pages/student/DailyWellness';
import StudentProfile from './pages/student/StudentProfile';

import SessionRoom from './pages/SessionRoom';

// Counselor Pages
import CounselorDashboard from './pages/counselor/CounselorDashboard';
import CounselorQueue from './pages/counselor/CounselorQueue';
import CounselorAppointments from './pages/counselor/CounselorAppointments';
import CounselorCases from './pages/counselor/CounselorCases';
import CounselorNotes from './pages/counselor/CounselorNotes';
import CounselorAnalytics from './pages/counselor/CounselorAnalytics';
import CounselorComplaints from './pages/counselor/CounselorComplaints';
import CounselorProfile from './pages/counselor/CounselorProfile';

// Institution Pages
import InstitutionDashboard from './pages/institution/InstitutionDashboard';
import InstitutionAnalytics from './pages/institution/InstitutionAnalytics';
import CampusHotspots from './pages/institution/CampusHotspots';
import InstitutionCounselors from './pages/institution/InstitutionCounselors';
import InstitutionQueries from './pages/institution/InstitutionQueries';
import InstitutionReports from './pages/institution/InstitutionReports';
import InstitutionSettings from './pages/institution/InstitutionSettings';

// Auth Route Guard
import ProtectedRoute from './components/auth/ProtectedRoute';

export const App: React.FC = () => {
  return (
    <MindBridgeProvider>
      <BrowserRouter>
        <Routes>
          {/* Gateway & Login */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/student/login" element={<StudentLoginPage />} />
          <Route path="/counselor/login" element={<CounselorLoginPage />} />
          <Route path="/institution/login" element={<InstitutionLoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected Student Sub-routes */}
          <Route element={<ProtectedRoute requiredRole="student" />}>
            <Route path="/student" element={<StudentLayout />}>
              <Route index element={<StudentDashboard />} />
              <Route path="dashboard" element={<Navigate to="/student" replace />} />
              <Route path="assessment" element={<AIConsultation />} />
              <Route path="appointments" element={<AppointmentBooking />} />
              <Route path="session/:id" element={<SessionRoom />} />
              <Route path="chat" element={<AIChat />} />
              <Route path="wellness" element={<DailyWellness />} />
              <Route path="profile" element={<StudentProfile />} />
              <Route path="*" element={<Navigate to="/student" replace />} />
            </Route>
          </Route>

          {/* Protected Counselor Sub-routes */}
          <Route element={<ProtectedRoute requiredRole="counselor" />}>
            <Route path="/counselor" element={<CounselorLayout />}>
              <Route index element={<CounselorDashboard />} />
              <Route path="dashboard" element={<Navigate to="/counselor" replace />} />
              <Route path="queue" element={<CounselorQueue />} />
              <Route path="appointments" element={<CounselorAppointments />} />
              <Route path="session/:id" element={<SessionRoom />} />
              <Route path="cases" element={<CounselorCases />} />
              <Route path="complaints" element={<CounselorComplaints />} />
              <Route path="notes" element={<CounselorNotes />} />
              <Route path="analytics" element={<CounselorAnalytics />} />
              <Route path="profile" element={<CounselorProfile />} />
              <Route path="*" element={<Navigate to="/counselor" replace />} />
            </Route>
          </Route>

          {/* Protected Institution Sub-routes */}
          <Route element={<ProtectedRoute requiredRole="institution" />}>
            <Route path="/institution" element={<InstitutionLayout />}>
              <Route index element={<InstitutionDashboard />} />
              <Route path="dashboard" element={<Navigate to="/institution" replace />} />
              <Route path="analytics" element={<InstitutionAnalytics />} />
              <Route path="hotspots" element={<CampusHotspots />} />
              <Route path="counselors" element={<InstitutionCounselors />} />
              <Route path="queries" element={<InstitutionQueries />} />
              <Route path="reports" element={<InstitutionReports />} />
              <Route path="settings" element={<InstitutionSettings />} />
              <Route path="*" element={<Navigate to="/institution" replace />} />
            </Route>
          </Route>

          {/* Fallback redirection */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </MindBridgeProvider>
  );
};

export default App;
