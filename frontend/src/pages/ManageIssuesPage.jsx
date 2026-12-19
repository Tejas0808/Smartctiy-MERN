import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { ISSUE_CATEGORIES, ISSUE_STATUSES, formatDate } from '../constants';
import { getMediaUrl } from '../utils/media';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertMessage from '../components/AlertMessage';

export default function ManageIssuesPage() {
  const [issues, setIssues] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [dateSort, setDateSort] = useState('newest');
  const [busyId, setBusyId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const params = { dateSort };
      if (statusFilter) params.status = statusFilter;
      if (categoryFilter) params.category = categoryFilter;

      const [issuesRes, metaRes] = await Promise.all([
        api.get('/issues', { params }),
        api.get('/admin/meta'),
      ]);
      setIssues(issuesRes.data.issues || []);
      setDepartments(metaRes.data.departments || []);
      setWorkers(metaRes.data.workers || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load issues.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, categoryFilter, dateSort]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleStatusChange = async (issueId, newStatus) => {
    setError('');
    setSuccess('');
    try {
      setBusyId(issueId);
      const { data } = await api.patch(`/issues/${issueId}/status`, { status: newStatus });
      setIssues((prev) => prev.map((item) => (item._id === issueId ? data.issue : item)));
      setSuccess(`Updated status to "${newStatus}".`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status.');
    } finally {
      setBusyId(null);
    }
  };

  const handleAssign = async (issueId, departmentId, workerId) => {
    setError('');
    setSuccess('');
    try {
      setBusyId(issueId);
      const { data } = await api.patch(`/issues/${issueId}/assign`, {
        departmentId: departmentId || null,
        workerId: workerId || null,
      });
      setIssues((prev) => prev.map((item) => (item._id === issueId ? data.issue : item)));
      setSuccess('Assignment saved.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to assign worker.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (issueId) => {
    if (!window.confirm('Are you sure you want to delete this issue report?')) return;

    setError('');
    setSuccess('');
    try {
      setBusyId(issueId);
      await api.delete(`/issues/${issueId}`);
      setIssues((prev) => prev.filter((item) => item._id !== issueId));
      setSuccess('Issue deleted successfully.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete issue.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="container-fluid px-lg-5 py-5 fade-in-up">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">Manage Reported Issues</h2>
          <p className="text-muted mb-0">
            Assign departments &amp; workers, inspect proof photos, update status, or delete invalid reports.
          </p>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <Link to="/admin/map" className="btn btn-outline-primary">
            <i className="bi bi-globe-americas me-1" /> Global Map
          </Link>
          <select
            className="form-select"
            style={{ width: 155 }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
          >
            <option value="">All Statuses</option>
            {ISSUE_STATUSES.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>

          <select
            className="form-select"
            style={{ width: 185 }}
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
          >
            <option value="">All Categories</option>
            {ISSUE_CATEGORIES.map((category) => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>

          <select
            className="form-select"
            style={{ width: 150 }}
            value={dateSort}
            onChange={(e) => setDateSort(e.target.value)}
            aria-label="Sort by date"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>
      </div>

      <AlertMessage type="danger" message={error} onClose={() => setError('')} />
      <AlertMessage type="success" message={success} onClose={() => setSuccess('')} />

      <div className="sc-card overflow-hidden">
        {loading ? (
          <LoadingSpinner text="Loading all reported issues..." />
        ) : issues.length === 0 ? (
          <div className="text-center py-5 text-muted">No issues match the selected filters.</div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="bg-light text-muted small text-uppercase">
                <tr>
                  <th className="ps-4 py-3">Issue</th>
                  <th className="py-3">Photos</th>
                  <th className="py-3">Department</th>
                  <th className="py-3">Assigned Worker</th>
                  <th className="py-3">Status</th>
                  <th className="pe-4 py-3 text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {issues.map((issue) => {
                  const deptId = issue.department?._id || '';
                  const workerId = issue.worker?._id || '';
                  const filteredWorkers = deptId
                    ? workers.filter((w) => (w.department?._id || w.department) === deptId)
                    : workers;

                  return (
                    <tr key={issue._id}>
                      <td className="ps-4 py-3" style={{ minWidth: 220 }}>
                        <div className="fw-semibold">{issue.title}</div>
                        <div className="small text-muted">
                          {issue.category} &bull; {issue.user?.name || 'Unknown'} &bull; {formatDate(issue.createdAt)}
                        </div>
                      </td>
                      <td className="py-3">
                        <div className="d-flex gap-2 align-items-center">
                          {issue.imagePath ? (
                            <img
                              src={getMediaUrl(issue.imagePath)}
                              alt="Citizen report"
                              title="Citizen Photo"
                              className="rounded border"
                              style={{ width: 42, height: 42, objectFit: 'cover' }}
                            />
                          ) : (
                            <span className="badge bg-light text-muted border small">No Img</span>
                          )}
                          {issue.resolutionPhotoUrl && (
                            <img
                              src={getMediaUrl(issue.resolutionPhotoUrl)}
                              alt="Resolution proof"
                              title="Worker Resolution Proof"
                              className="rounded border border-success border-2"
                              style={{ width: 42, height: 42, objectFit: 'cover' }}
                            />
                          )}
                        </div>
                      </td>
                      <td className="py-3">
                        <select
                          className="form-select form-select-sm"
                          style={{ minWidth: 185 }}
                          value={deptId}
                          disabled={busyId === issue._id}
                          onChange={(e) => handleAssign(issue._id, e.target.value, '')}
                        >
                          <option value="">-- Unassigned --</option>
                          {departments.map((d) => (
                            <option key={d._id} value={d._id}>{d.name}</option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3">
                        <select
                          className="form-select form-select-sm"
                          style={{ minWidth: 155 }}
                          value={workerId}
                          disabled={busyId === issue._id}
                          onChange={(e) => handleAssign(issue._id, deptId, e.target.value)}
                        >
                          <option value="">-- Unassigned --</option>
                          {filteredWorkers.map((w) => (
                            <option key={w._id} value={w._id}>{w.name}</option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3">
                        <select
                          className="form-select form-select-sm"
                          style={{ minWidth: 130 }}
                          value={issue.status}
                          disabled={busyId === issue._id}
                          onChange={(e) => handleStatusChange(issue._id, e.target.value)}
                        >
                          {ISSUE_STATUSES.map((status) => (
                            <option key={status} value={status}>{status}</option>
                          ))}
                        </select>
                      </td>
                      <td className="pe-4 py-3 text-end text-nowrap">
                        <Link
                          to={`/issues/${issue._id}`}
                          className="btn btn-sm btn-outline-primary me-1"
                          title="View Details & Map"
                        >
                          <i className="bi bi-eye" />
                        </Link>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          disabled={busyId === issue._id}
                          onClick={() => handleDelete(issue._id)}
                          title="Delete Issue"
                        >
                          <i className="bi bi-trash" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
