import React from 'react';
import PortalLoginForm from '../../components/auth/PortalLoginForm';

export const InstitutionLoginPage: React.FC = () => {
  return (
    <PortalLoginForm
      role="institution"
      title="Institutional SaaS Admin Login"
      subtitle="Sign in to view aggregate wellness metrics, counselor directory, and administrative queries."
      redirectPath="/institution"
    />
  );
};
export default InstitutionLoginPage;
