import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

interface ProtectedRouteProps {
  requiredRole?: 'User' | 'SuperUser'; // We can specify which role is allowed
}

interface DecodedToken {
  role: string;
  sub: string;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ requiredRole }) => {
  const token = localStorage.getItem('jwtToken');

  // 1. If no token exists at all, kick them to login
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  try {
    // 2. Decode the token to see the role
    const decodedToken = jwtDecode<DecodedToken>(token);
    const userRole = decodedToken.role;

    // 3. If the route requires a specific role and the user doesn't have it...
    if (requiredRole && userRole !== requiredRole) {
      // Kick them to a generic "Access Denied" page or their own dashboard
      return <Navigate to="/unauthorized" replace />;
    }

    // 4. If they pass all checks, let them see the page (Outlet)
    return <Outlet />;

  } catch (error) {
    // If the token is malformed/fake, clear it and send to login
    localStorage.removeItem('jwtToken');
    return <Navigate to="/login" replace />;
  }
};

export default ProtectedRoute;