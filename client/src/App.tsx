import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import UserDashboard from './pages/UserDashboard';
import AdminDashboard from './pages/AdminDashboard';
import StockPurchases from './pages/StockPurchases';
import Unauthorized from './pages/Unauthorized';
import Profile from './pages/Profile';
import ProtectedRoute from './routes/ProtectedRoute';
import Basket from './pages/Basket';
import UserOrders from './pages/UserOrders';
import AdminOrders from './pages/AdminOrders';
import Catalogue from './pages/Catalogue';
import Wallet from './pages/Wallet'; 
import Checkout from './pages/Checkout';
import OrderSuccess from './pages/OrderSuccess';
import AdminCheckout from './pages/AdminCheckout';


function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        {/* USER ROUTES */}
        <Route element={<ProtectedRoute requiredRole="User" />}>
          {/* Changed to /dashboard to match UserNav */}
          <Route path="/dashboard" element={<UserDashboard />} /> 
          {/* Added the separate Catalogue route */}
          <Route path="/catalogue" element={<Catalogue />} /> 
          {/* Added the Wallet route */}
          <Route path="/wallet" element={<Wallet />} /> 
          
          <Route path="/profile" element={<Profile />} />
          <Route path="/basket" element={<Basket />} />
          <Route path="/userorders" element={<UserOrders />} />

          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order-success" element={<OrderSuccess />} />
        </Route>



        {/* ADMIN ROUTES */}
        <Route element={<ProtectedRoute requiredRole="SuperUser" />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/stock-purchases" element={<StockPurchases />} />
          <Route path="/admin/adminorders" element={<AdminOrders />} />
          <Route path="/admin/assisted-checkout" element={<AdminCheckout />} />
        </Route>

        {/* FALLBACK */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;