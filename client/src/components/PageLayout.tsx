
import React from 'react';

interface PageLayoutProps {
  children: React.ReactNode;
  pagination?: React.ReactNode;
}

const PageLayout: React.FC<PageLayoutProps> = ({
  children,
  pagination
}) => {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      minHeight: '100vh'
    }}>
      <main style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column'
      }}>
        {children}
      </main>

      {pagination && (
        <footer style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '1.5rem',
          marginTop: 'auto',
          width: '100%'
        }}>
          {pagination}
        </footer>
      )}
    </div>
  );
};

export default PageLayout;
