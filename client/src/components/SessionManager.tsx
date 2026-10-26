import { useCallback } from 'react';
import { useIdleTimer } from '../hooks/useIdleTimer';

const SessionManager = () => {
  const TIMEOUT_MS = 120000; // 2 minutes

  // Wrap handleLogout in useCallback so it doesn't change on every render
  const handleLogout = useCallback(() => {
    localStorage.removeItem('jwtToken');
    window.location.replace('/login');
  }, []);

  const timeLeft = useIdleTimer(TIMEOUT_MS, handleLogout);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${minutes}:${seconds.toString().padStart(2, '0')}`;

  return (
    <div style={{
      position: 'fixed',
      bottom: '20px', // Moved to the bottom!
      right: '20px',
      backgroundColor: timeLeft <= 15 ? '#ef4444' : '#0f172a', 
      color: 'white',
      padding: '8px 16px',
      borderRadius: '20px',
      fontWeight: '600', // Cleaner font weight
      letterSpacing: '0.5px', // Better spacing
      boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
      zIndex: 1000,
      fontSize: '14px',
      // Removed the monospace font so it matches your app
    }}>
      Session Timeout: {formattedTime}
    </div>
  );
};

export default SessionManager;