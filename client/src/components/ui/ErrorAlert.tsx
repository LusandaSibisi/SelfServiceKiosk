import { useState } from 'react';

interface ErrorAlertProps {
  error: any; // The error object from catch(err)
  onClose?: () => void;
}

export default function ErrorAlert({ error, onClose }: ErrorAlertProps) {
  const [showDetails, setShowDetails] = useState(false);
  if (!error) return null;

  // Fallbacks in case it's not our custom Axios error
  const friendly = error.friendlyMessage || error.message || 'An error occurred.';
  const technical = error.technicalDetails || '';

  return (
    <div style={{ backgroundColor: '#FEE2E2', borderLeft: '4px solid var(--danger)', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ color: '#991B1B', fontWeight: 'bold' }}>
          <span style={{ marginRight: '0.5rem' }}>⚠️</span> {friendly}
        </div>
        
        <div style={{ display: 'flex', gap: '1rem' }}>
          {technical && (
            <button 
              onClick={() => setShowDetails(!showDetails)} 
              style={{ background: 'none', border: 'none', color: '#991B1B', textDecoration: 'underline', cursor: 'pointer', fontSize: '0.85rem' }}
            >
              {showDetails ? 'Hide Details' : 'Show Details'}
            </button>
          )}
          {onClose && (
            <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#991B1B', cursor: 'pointer', fontWeight: 'bold' }}>✕</button>
          )}
        </div>
      </div>

      {/* Technical Details Toggle (Required by Ticket Checkbox) */}
      {showDetails && technical && (
        <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: '#7F1D1D', backgroundColor: 'rgba(255,255,255,0.5)', padding: '0.5rem', borderRadius: '4px', fontFamily: 'monospace' }}>
          {technical}
        </div>
      )}
    </div>
  );
}