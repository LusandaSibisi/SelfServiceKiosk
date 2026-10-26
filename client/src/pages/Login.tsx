import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/apiClient';
import ErrorMessage from '../components/ErrorMessage';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault(); // Stop page refresh
    console.log("1. Login button was clicked!"); 
    setError('');

        try {
      console.log("2. Attempting to reach the backend...");
      let response;
      
      // We add a custom header to tell Axios: "Don't auto-redirect if this fails"
      const config = { headers: { 'X-Skip-Auth-Redirect': 'true' } };

      try {
        console.log("   -> Trying SuperUser endpoint...");
        response = await apiClient.post('/auth/login/superuser', { email, password }, config);
      } catch (err) {
        console.log("   -> SuperUser failed (expected if regular user), trying User endpoint...");
        response = await apiClient.post('/auth/login/user', { email, password }, config);
      }
      
      console.log("3. Success! Got response from backend:", response.data);
      
      
      const token = response.data.accessToken;
      localStorage.setItem('jwtToken', token);
      
      const decoded: any = JSON.parse(atob(token.split('.')[1]));
      console.log("4. Decoded token:", decoded);
      
      if (decoded.role === 'SuperUser') {
        console.log("5. Redirecting to /admin");
        navigate('/admin');
      } else {
        console.log("5. Redirecting to /user");
        navigate('/user');
      }
    } catch (err: any) {
      console.log("ERROR CAUGHT:", err); 
      if (err.response?.status === 401) setError('Invalid email or password.');
      else if (err.response?.status === 403) setError('Your account has been deactivated.');
      else setError('Something went wrong. Please try again.');
    }
  };

  return (
    <div style={{ maxWidth: '300px', margin: '50px auto', fontFamily: 'sans-serif' }}>
      <h2>Login</h2>
      <ErrorMessage message={error} />
      <form onSubmit={handleLogin}>
        <input 
          type="email" 
          id="email"
          name="email"
          placeholder="Email" 
          value={email} 
          onChange={(e) => setEmail(e.target.value)} 
          style={{ width: '100%', padding: '8px', marginBottom: '10px' }} 
        />
        <input 
          type="password" 
          id="password"
          name="password"
          placeholder="Password" 
          value={password} 
          onChange={(e) => setPassword(e.target.value)} 
          style={{ width: '100%', padding: '8px', marginBottom: '10px' }} 
        />
        <button type="submit" style={{ width: '100%', padding: '10px', cursor: 'pointer' }}>Login</button>
      </form>
    </div>
  );
};

export default Login;