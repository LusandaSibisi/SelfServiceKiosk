import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register'; // <-- ADD THIS IMPORT
import UserDashboard from './pages/UserDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Unauthorized from './pages/Unauthorized';
import ProtectedRoute from './routes/ProtectedRoute';
import Profile from './pages/Profile';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} /> 
        <Route path="/unauthorized" element={<Unauthorized />} />

        {/* Protected Routes (Any logged-in user can access) */}
        <Route element={<ProtectedRoute />}>
          <Route path="/user" element={<UserDashboard />} />
        </Route>

        {/* Admin Only Routes (Must be logged in AND be a SuperUser) */}
        <Route element={<ProtectedRoute requiredRole="SuperUser" />}>
          <Route path="/admin" element={<AdminDashboard />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path="/user" element={<UserDashboard />} />
           <Route path="/profile" element={<Profile />} /> 
        </Route>

        {/* Default: Redirect to login if they hit an unknown URL */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;