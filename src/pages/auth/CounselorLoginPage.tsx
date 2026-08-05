import React from 'react';
import PortalLoginForm from '../../components/auth/PortalLoginForm';

export const CounselorLoginPage: React.FC = () => {
  return (
    <PortalLoginForm
      role="counselor"
      title="Counselor Desk Login"
      subtitle="Sign in to review student active cases, appointments, and tele-health sessions."
      redirectPath="/counselor"
    />
  );
};
export default CounselorLoginPage;
