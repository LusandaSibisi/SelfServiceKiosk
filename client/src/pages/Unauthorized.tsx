import React from 'react';

const Unauthorized = () => {
  return (
    <div style={{ padding: '20px', color: 'red' }}>
      <h1>403 - Access Denied</h1>
      <p>You do not have permission to view this page.</p>
    </div>
  );
};

export default Unauthorized;