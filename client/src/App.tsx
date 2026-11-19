import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import UserDashboard from './pages/UserDashboard';
import AdminDashboard from './pages/AdminDashboard';
import StockPurchases from './pages/StockPurchases'; // <-- NEW
// import LowStock from './pages/LowStock'; // <-- NEW
import Unauthorized from './pages/Unauthorized';
import Profile from './pages/Profile';
import ProtectedRoute from './routes/ProtectedRoute';
import Basket from './pages/Basket';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/user" element={<UserDashboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/basket" element={<Basket />} />
        </Route>

        <Route element={<ProtectedRoute requiredRole="SuperUser" />}>
          <Route path="/admin" element={<AdminDashboard />} />
          {/* NEW ROUTES */}
          <Route path="/admin/stock-purchases" element={<StockPurchases />} />
          {/* <Route path="/admin/low-stock" element={<LowStock />} /> */}
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;