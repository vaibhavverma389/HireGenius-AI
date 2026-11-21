import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Spinner } from '../common/Spinner';

export const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect user to their appropriate dashboard if they attempt to access another role's zone
    const targetDashboard =
      user.role === 'admin'
        ? '/dashboard/admin'
        : user.role === 'recruiter'
        ? '/dashboard/recruiter'
        : '/dashboard/candidate';

    return <Navigate to={targetDashboard} replace />;
  }

  return children;
};
