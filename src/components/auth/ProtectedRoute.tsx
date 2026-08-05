import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useMindBridge } from '../../context/MindBridgeContext';

interface ProtectedRouteProps {
  requiredRole: 'student' | 'counselor' | 'institution';
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ requiredRole }) => {
  const { isAuthenticated, activeUser } = useMindBridge();

  if (!isAuthenticated || activeUser.role !== requiredRole) {
    return <Navigate to={`/${requiredRole}/login`} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
