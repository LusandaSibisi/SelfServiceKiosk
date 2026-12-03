import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/apiClient';
import ErrorMessage from '../components/ErrorMessage';

const Profile = () => {
  const [firstName, setFirstName] = useState('');
  const [secondName, setSecondName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);
  
  const navigate = useNavigate();

  // 1. Fetch the current profile data when the page loads
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await apiClient.get('/profile');
        setFirstName(response.data.firstName);
        setSecondName(response.data.secondName);
        setEmail(response.data.email);
      } catch (err) {
        setError('Could not load profile data.');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  // 2. Submit the updated data to the backend
  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      // Notice we no longer send the email in the payload
      await apiClient.put('/profile', {
        firstName,
        secondName,
      });
      
      setSuccess('Profile updated successfully!');
      
      // Hide the success message after 3 seconds
      setTimeout(() => setSuccess(''), 3000);
      
    } catch (err: any) {
      // 3. CLEARLY DISPLAY VALIDATION ERRORS
      if (err.response?.status === 400 && err.response.data.errors) {
        const backendErrors = err.response.data.errors;
        const errorMessages = Object.values(backendErrors).flat().join(' ');
        setError(errorMessages || 'Please check your input.');
      } else if (err.response?.status === 409) {
        setError('An account with this email already exists.');
      } else {
        setError('Something went wrong. Please try again.');
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('jwtToken');
    navigate('/login');
  };

  if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading profile...</div>;

  return (
    <div className="dashboard-layout">
      <nav className="navbar">
        <h2 style={{ margin: 0, color: 'var(--primary)', fontWeight: '800', letterSpacing: '-0.5px' }}>Profile.</h2>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button onClick={() => navigate(-1)} className="btn btn-primary" style={{ width: 'auto' }}>Back</button>
          <button onClick={handleLogout} className="btn btn-black">Logout</button>
        </div>
      </nav>

      <div className="content-area">
        <div className="card" style={{ maxWidth: '500px', margin: '0 auto' }}>
          <h1 style={{ textAlign: 'center' }}>My Profile</h1>
          
          <ErrorMessage message={error} />
          
          {success && (
            <div style={{ backgroundColor: '#dcfce7', color: '#166534', padding: '10px', borderRadius: '5px', marginBottom: '15px' }}>
              {success}
            </div>
          )}

          <form onSubmit={handleUpdate}>
            <div className="form-group">
              <label htmlFor="firstName" style={{ display: 'block', marginBottom: '0.5rem', marginLeft: '15px' }}>First Name</label>
              <input 
                type="text" 
                id="firstName"
                className="form-control" 
                value={firstName} 
                onChange={(e) => setFirstName(e.target.value)} 
              />
            </div>

            <div className="form-group">
              <label htmlFor="secondName" style={{ display: 'block', marginBottom: '0.5rem', marginLeft: '15px' }}>Surname</label>
              <input 
                type="text" 
                id="secondName"
                className="form-control" 
                value={secondName} 
                onChange={(e) => setSecondName(e.target.value)} 
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="email" style={{ display: 'block', marginBottom: '0.5rem', marginLeft: '15px' }}>Email Address</label>
              <input 
                type="email" 
                id="email"
                className="form-control" 
                value={email} 
                readOnly // <--- THIS MAKES IT READ-ONLY
                style={{ 
                  backgroundColor: '#ffffff', // Grey out the background
                  color: 'var(--text-muted)', 
                  cursor: 'not-allowed' 
                }}
              />
              <small style={{ display: 'block', marginLeft: '15px', marginTop: '0.5rem', color: 'var(--text-muted)' }}>
                Email addresses cannot be changed.
              </small>
            </div>
            
            <button type="submit" className="btn btn-primary">Save Changes</button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;