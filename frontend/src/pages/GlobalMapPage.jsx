import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import LeafletMap from '../components/LeafletMap';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertMessage from '../components/AlertMessage';

export default function GlobalMapPage() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchIssues = async () => {
      try {
        const { data } = await api.get('/issues');
        setIssues(data.issues || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load issues for map.');
      } finally {
        setLoading(false);
      }
    };
    fetchIssues();
  }, []);

  const mappedCount = issues.filter((i) => i.latitude && i.longitude).length;

  return (
    <div className="container py-5 fade-in-up">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">
            <i className="bi bi-globe-americas text-primary me-2" />
            Global Issue Map
          </h2>
          <p className="text-muted mb-0">
            Showing {mappedCount} of {issues.length} issues with GPS coordinates.{' '}
            <span className="badge bg-warning-subtle text-warning-emphasis ms-1">Pending</span>{' '}
            <span className="badge bg-primary-subtle text-primary ms-1">In Progress</span>{' '}
            <span className="badge bg-success-subtle text-success ms-1">Resolved</span>
          </p>
        </div>
        <Link to="/admin/issues" className="btn btn-outline-secondary">
          <i className="bi bi-arrow-left me-1" /> Back to Issues
        </Link>
      </div>

      <AlertMessage type="danger" message={error} onClose={() => setError('')} />

      <div className="sc-card p-3">
        {loading ? (
          <LoadingSpinner text="Loading map..." />
        ) : (
          <LeafletMap issues={issues} height="68vh" />
        )}
      </div>
    </div>
  );
}
