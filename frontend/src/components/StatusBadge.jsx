export default function StatusBadge({ status }) {
  const styles = {
    Pending: 'bg-warning bg-opacity-10 text-warning-emphasis border border-warning border-opacity-50',
    'In Progress': 'bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25',
    Resolved: 'bg-success bg-opacity-10 text-success border border-success border-opacity-25',
  };

  const icons = {
    Pending: 'bi-hourglass-split',
    'In Progress': 'bi-tools',
    Resolved: 'bi-check-circle-fill',
  };

  return (
    <span className={`badge rounded-pill px-3 py-2 fw-medium ${styles[status] || 'bg-secondary'}`}>
      <i className={`bi ${icons[status] || 'bi-info-circle'} me-1`} />
      {status}
    </span>
  );
}
