import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import apiClient from '../api/apiClient';
import ErrorMessage from '../components/ErrorMessage';

const Register = () => {
  const [firstName, setFirstName] = useState('');
  const [secondName, setSecondName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      // Call the register endpoint we built in the backend
      await apiClient.post('/auth/register', {
        firstName,
        secondName,
        email,
        password,
      });

      // If successful, send them to login with a success state
      // (We will just redirect them to login for now)
      navigate('/login');
      
    } catch (err: any) {
      // Check what kind of error the backend returned
      if (err.response?.status === 409) {
        setError('An account with this email already exists.');
      } else if (err.response?.status === 400) {
        // Backend sends validation errors in a specific format
        setError('Please check your input. Password must be strong (8+ chars, uppercase, number, symbol).');
      } else {
        setError('Something went wrong. Please try again.');
      }
    }
  };

  return (
    <div className="auth-container">
      <div className="card">
        <h2 style={{ textAlign: 'center' }}>Create an Account</h2>
        <p style={{ textAlign: 'center', marginBottom: '2rem' }}>Join the Self-Service Kiosk</p>
        
        <ErrorMessage message={error} />
        
        <form onSubmit={handleRegister}>
          <div className="form-group">
            <label htmlFor="firstName" style={{ display: 'block', marginBottom: '0.5rem', marginLeft: '16px' }}>First Name</label>
            <input 
              type="text" 
              id="firstName"
              className="form-control" 
              placeholder="First Name"
              value={firstName} 
              onChange={(e) => setFirstName(e.target.value)} 
              required 
            />
          </div>

          <div className="form-group">
            <label htmlFor="secondName"  style={{ display: 'block', marginBottom: '0.5rem', marginLeft: '16px' }}>Surname</label>
            <input 
              type="text" 
              id="secondName"
              className="form-control" 
              placeholder="Second Name"
              value={secondName} 
              onChange={(e) => setSecondName(e.target.value)} 
              required 
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="email"  style={{ display: 'block', marginBottom: '0.5rem', marginLeft: '16px' }}>Email Address</label>
            <input 
              type="email" 
              id="email"
              className="form-control" 
              placeholder="Email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              required 
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="password"  style={{ display: 'block', marginBottom: '0.5rem', marginLeft: '16px' }}>Password</label>
            <input 
              type="password" 
              id="password"
              className="form-control" 
              placeholder="10 characters, a number and symbol" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
            />
          </div>
          
          <button type="submit" className="btn btn-primary">Register</button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.9rem' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--primary-blue)', fontWeight: 'bold' }}>Log in here</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;