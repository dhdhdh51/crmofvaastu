import { Navigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth.js';
import LoadingSpinner from './LoadingSpinner.jsx';

export default function PrivateRoute({ children, roles }) {
  const { user, loading, isLoggedIn } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!isLoggedIn || !user) {
    return <Navigate to="/login" replace />;
  }

  // Role clearance checks
  if (roles && !roles.includes(user.role_name)) {
    console.warn(`User role '${user.role_name}' lacks routing clearance.`);
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
