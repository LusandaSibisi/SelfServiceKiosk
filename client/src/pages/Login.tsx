import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom'; // <-- Updated import
import apiClient from '../api/apiClient';
import ErrorMessage from '../components/ErrorMessage';
import { FiEye, FiEyeOff } from 'react-icons/fi';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      let response;
      const config = { headers: { 'X-Skip-Auth-Redirect': 'true' } };

      try {
        response = await apiClient.post('/auth/login/superuser', { email, password }, config);
      } catch (err) {
        response = await apiClient.post('/auth/login/user', { email, password }, config);
      }
      
      const token = response.data.accessToken;
      localStorage.setItem('jwtToken', token);
      
      const decoded: any = JSON.parse(atob(token.split('.')[1]));
      
      if (decoded.role === 'SuperUser') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (err: any) {
      if (err.response?.status === 401) setError('Invalid email or password.');
      else if (err.response?.status === 403) setError('Your account has been deactivated.');
      else setError('Something went wrong. Please try again.');
    }
  };

  return (
    <div className="auth-container">
      <div className="card">
        <h1 style={{ textAlign: 'center', margin: 0, color: 'var(--primary)', fontWeight: '800', letterSpacing: '-0.5px' }}>Self Service Kiosk</h1>
        <h2 style={{ textAlign: 'center', margin: 0, color: 'var(--primary)', fontWeight: '650', letterSpacing: '-0.5px' }}>Welcome!</h2>
        <p style={{ textAlign: 'center', marginBottom: '2rem' }}>Log in to your kiosk account.</p>
        
        <ErrorMessage message={error} />
        
        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label htmlFor="email"  style={{ display: 'block', marginBottom: '0.5rem', marginLeft: '17px' }}>Email Address</label>
            <input 
              type="email" 
              id="email"
              className="form-control" 
              placeholder="Email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="password"  style={{ display: 'block', marginBottom: '0.5rem', marginLeft: '16px' }}>Password</label>
            <div className="password-wrapper">
              <input 
                type={showPassword ? "text" : "password"}
                id="password"
                className="form-control" 
                placeholder="••••••••" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
              />
              
              <span 
                className="password-toggle-icon" 
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
              </span>
              
            </div>
          </div>
          
          <button type="submit" className="btn btn-primary">Login</button>
        </form>

        {/* NEW: Registration Link */}
        <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.9rem' }}>
          Don't have an account? <Link to="/register" style={{ color: 'var(--primary-blue)', fontWeight: 'bold' }}>Register here</Link>
        </p>

      </div>
    </div>
  );
};

export default Login;