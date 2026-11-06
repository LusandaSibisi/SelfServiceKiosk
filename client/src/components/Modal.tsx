import React from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: string; // Added this to allow bigger modals
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, maxWidth = '400px' }) => {
  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(15, 23, 42, 0.6)', // Slightly darker overlay
      display: 'flex', alignItems: 'center', justifyContent: 'center', 
      zIndex: 1000, padding: '1rem', backdropFilter: 'blur(4px)'
    }}>
      <div 
        className="card" 
        style={{ 
          width: '100%', 
          maxWidth: maxWidth, // Uses the prop
          maxHeight: '90vh', // Prevents it from going off screen
          overflowY: 'auto', // Adds scrollbar if the form is too long
          position: 'relative',
          padding: '2rem'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
          <h2 style={{ margin: 0 }}>{title}</h2>
          <button 
            onClick={onClose} 
            style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: 'var(--text-muted)', transition: 'color 0.2s' }}
            onMouseEnter={(e) => e.currentTarget.style.color = 'var(--danger)'}
            onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
          >
            &times;
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

export default Modal;