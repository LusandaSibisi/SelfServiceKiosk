export default function EmptyState({ title, description, actionText, onAction }: any) {
  return (
    <div className="card" style={{ padding: '4rem 2rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📭</div>
      <h3 style={{ marginBottom: '0.5rem', color: 'var(--text-main)' }}>{title}</h3>
      <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', maxWidth: '400px' }}>{description}</p>
      {actionText && onAction && (
        <button onClick={onAction} className="btn btn-primary" style={{ width: 'auto' }}>
          {actionText}
        </button>
      )}
    </div>
  );
}