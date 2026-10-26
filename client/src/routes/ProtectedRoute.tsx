import { Navigate, Outlet } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';
import SessionManager from '../components/SessionManager'; // <-- Import this

interface ProtectedRouteProps {
  requiredRole?: 'User' | 'SuperUser'; 
}

interface DecodedToken {
  role: string;
  sub: string;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ requiredRole }) => {
  const token = localStorage.getItem('jwtToken');

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  try {
    const decodedToken = jwtDecode<DecodedToken>(token);
    const userRole = decodedToken.role;

    if (requiredRole && userRole !== requiredRole) {
      return <Navigate to="/unauthorized" replace />;
    }

    // Wrap the Outlet with our SessionManager!
    return (
      <>
        <SessionManager /> 
        <Outlet />
      </>
    );

  } catch (error) {
    localStorage.removeItem('jwtToken');
    return <Navigate to="/login" replace />;
  }
};

export default ProtectedRoute;