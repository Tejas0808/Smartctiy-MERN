import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../constants';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertMessage from '../components/AlertMessage';

export default function CitizenDashboardPage() {
  const { user } = useAuth();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchMyIssues = async () => {
      try {
        const { data } = await api.get('/issues');
        setIssues(data.issues || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load your issues.');
      } finally {
        setLoading(false);
      }
    };
    fetchMyIssues();
  }, []);

  const stats = {
    total: issues.length,
    pending: issues.filter((i) => i.status === 'Pending').length,
    inProgress: issues.filter((i) => i.status === 'In Progress').length,
    resolved: issues.filter((i) => i.status === 'Resolved').length,
  };

  if (loading) return <LoadingSpinner text="Loading your dashboard..." />;

  return (
    <div className="container py-5 fade-in-up">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">Welcome, {user?.name}</h2>
          <p className="text-muted mb-0">Track the issues you have reported to the municipality.</p>
        </div>
        <div className="d-flex gap-2">
          <Link to="/report" className="btn btn-primary px-4">
            <i className="bi bi-plus-lg me-2" /> Report New Issue
          </Link>
          <Link to="/my-issues" className="btn btn-outline-secondary px-4">
            View All My Issues
          </Link>
        </div>
      </div>

      <AlertMessage type="danger" message={error} onClose={() => setError('')} />

      {/* Summary Cards */}
      <div className="row g-4 mb-5">
        <div className="col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm rounded-4 sc-stat-total position-relative overflow-hidden p-4 h-100">
            <i className="bi bi-collection sc-stat-icon" />
            <div className="opacity-75 small mb-1">Total Reported</div>
            <div className="display-5 fw-bold">{stats.total}</div>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm rounded-4 sc-stat-pending position-relative overflow-hidden p-4 h-100">
            <i className="bi bi-hourglass-split sc-stat-icon" />
            <div className="opacity-75 small mb-1">Pending</div>
            <div className="display-5 fw-bold">{stats.pending}</div>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm rounded-4 sc-stat-progress position-relative overflow-hidden p-4 h-100">
            <i className="bi bi-tools sc-stat-icon" />
            <div className="opacity-75 small mb-1">In Progress</div>
            <div className="display-5 fw-bold">{stats.inProgress}</div>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm rounded-4 sc-stat-resolved position-relative overflow-hidden p-4 h-100">
            <i className="bi bi-check-circle sc-stat-icon" />
            <div className="opacity-75 small mb-1">Resolved</div>
            <div className="display-5 fw-bold">{stats.resolved}</div>
          </div>
        </div>
      </div>

      {/* Recent Issues */}
      <div className="sc-card overflow-hidden">
        <div className="p-4 border-bottom d-flex justify-content-between align-items-center">
          <h5 className="fw-bold mb-0">Recent Submissions</h5>
          <Link to="/my-issues" className="btn btn-sm btn-outline-primary">
            See All
          </Link>
        </div>

        {issues.length === 0 ? (
          <div className="text-center py-5 px-3">
            <i className="bi bi-inbox text-muted fs-1 d-block mb-2" />
            <h6 className="fw-bold text-dark">No issues submitted yet</h6>
            <p className="text-muted small mb-3">Report your first civic issue to help improve your neighborhood.</p>
            <Link to="/report" className="btn btn-primary btn-sm px-4">
              Report an Issue
            </Link>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="bg-light text-muted small text-uppercase">
                <tr>
                  <th className="ps-4 py-3">Title</th>
                  <th className="py-3">Category</th>
                  <th className="py-3">Submitted On</th>
                  <th className="pe-4 py-3 text-end">Status</th>
                </tr>
              </thead>
              <tbody>
                {issues.slice(0, 5).map((issue) => (
                  <tr key={issue._id}>
                    <td className="ps-4 py-3 fw-semibold">{issue.title}</td>
                    <td className="py-3 text-muted">
                      <i className="bi bi-tag me-1" />
                      {issue.category}
                    </td>
                    <td className="py-3 text-muted">{formatDate(issue.createdAt)}</td>
                    <td className="pe-4 py-3 text-end">
                      <StatusBadge status={issue.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
