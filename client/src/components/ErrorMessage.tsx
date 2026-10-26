import React from 'react';

interface ErrorMessageProps {
  message: string;
}

const ErrorMessage: React.FC<ErrorMessageProps> = ({ message }) => {
  if (!message) return null; // Don't show anything if there is no error

  return (
    <div style={{
      backgroundColor: '#ffdddd',
      color: '#d8000c',
      padding: '10px',
      borderRadius: '5px',
      marginBottom: '15px',
      border: '1px solid #d8000c'
    }}>
      <strong>Oops!</strong> {message}
    </div>
  );
};

export default ErrorMessage;