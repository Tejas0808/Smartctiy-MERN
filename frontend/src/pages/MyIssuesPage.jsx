import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { ISSUE_STATUSES, formatDate } from '../constants';
import { getMediaUrl } from '../utils/media';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertMessage from '../components/AlertMessage';

export default function MyIssuesPage() {
  const [issues, setIssues] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchIssues = async () => {
      try {
        setLoading(true);
        const params = statusFilter ? { status: statusFilter } : {};
        const { data } = await api.get('/issues', { params });
        setIssues(data.issues || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load your issues.');
      } finally {
        setLoading(false);
      }
    };

    fetchIssues();
  }, [statusFilter]);

  return (
    <div className="container py-5 fade-in-up">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">My Reported Issues</h2>
          <p className="text-muted mb-0">View all issues you have submitted and track their current status.</p>
        </div>

        <div className="d-flex align-items-center gap-2">
          <select
            className="form-select"
            style={{ width: 170 }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter issues by status"
          >
            <option value="">All Statuses</option>
            {ISSUE_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          <Link to="/report" className="btn btn-primary text-nowrap">
            <i className="bi bi-plus-lg me-1" /> Report Issue
          </Link>
        </div>
      </div>

      <AlertMessage type="danger" message={error} onClose={() => setError('')} />

      {loading ? (
        <LoadingSpinner text="Loading your reported issues..." />
      ) : issues.length === 0 ? (
        <div className="sc-card text-center py-5 px-3">
          <div
            className="d-inline-flex align-items-center justify-content-center bg-light rounded-circle mb-3"
            style={{ width: 84, height: 84 }}
          >
            <i className="bi bi-inbox text-muted fs-1" />
          </div>
          <h5 className="fw-bold text-dark">No matching issues found</h5>
          <p className="text-muted mb-4">
            {statusFilter
              ? `You have no issues marked as "${statusFilter}".`
              : "You haven't reported any civic issues yet."}
          </p>
          <Link to="/report" className="btn btn-primary px-4">
            Report Your First Issue
          </Link>
        </div>
      ) : (
        <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
          {issues.map((issue) => (
            <div className="col" key={issue._id}>
              <div className="sc-card sc-card-hover h-100 overflow-hidden d-flex flex-column">
                <div className="position-relative">
                  {issue.imagePath ? (
                    <img
                      src={getMediaUrl(issue.imagePath)}
                      alt={issue.title}
                      className="w-100"
                      style={{ height: 200, objectFit: 'cover' }}
                    />
                  ) : (
                    <div
                      className="bg-light d-flex flex-column align-items-center justify-content-center text-muted"
                      style={{ height: 200 }}
                    >
                      <i className="bi bi-image fs-1 opacity-50" />
                      <span className="small mt-1">No Photo Provided</span>
                    </div>
                  )}
                  <div className="position-absolute top-0 end-0 m-3">
                    <StatusBadge status={issue.status} />
                  </div>
                </div>

                <div className="p-4 d-flex flex-column flex-grow-1">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="badge bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25 rounded-pill">
                      <i className="bi bi-tag-fill me-1" />
                      {issue.category}
                    </span>
                    <small className="text-muted">
                      <i className="bi bi-calendar-event me-1" />
                      {formatDate(issue.createdAt)}
                    </small>
                  </div>

                  <h5 className="fw-bold text-dark mt-2 mb-2">{issue.title}</h5>
                  <p className="text-muted small flex-grow-1 mb-3">{issue.description}</p>

                  <Link to={`/issues/${issue._id}`} className="btn btn-outline-primary w-100 rounded-pill fw-semibold">
                    View Details
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
