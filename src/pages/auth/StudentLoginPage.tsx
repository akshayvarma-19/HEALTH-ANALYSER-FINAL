import React from 'react';
import PortalLoginForm from '../../components/auth/PortalLoginForm';

export const StudentLoginPage: React.FC = () => {
  return (
    <PortalLoginForm
      role="student"
      title="Student Portal Login"
      subtitle="Sign in to access AI consultations, habit trackers, and counselor appointments."
      redirectPath="/student"
    />
  );
};
export default StudentLoginPage;
