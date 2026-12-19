export default function AlertMessage({ type = 'danger', message, onClose }) {
  if (!message) return null;

  return (
    <div className={`alert alert-${type} d-flex align-items-center justify-content-between rounded-3`} role="alert">
      <div className="d-flex align-items-center gap-2">
        <i className={`bi ${type === 'success' ? 'bi-check-circle-fill' : 'bi-exclamation-triangle-fill'}`} />
        <span>{message}</span>
      </div>
      {onClose && (
        <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
      )}
    </div>
  );
}
