import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { formatDate } from '../constants';
import { getMediaUrl } from '../utils/media';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertMessage from '../components/AlertMessage';

export default function WorkerTasksPage() {
  const [worker, setWorker] = useState(null);
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const { data } = await api.get('/worker/issues');
        setWorker(data.worker);
        setIssues(data.issues || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load your assigned tasks.');
      } finally {
        setLoading(false);
      }
    };
    fetchTasks();
  }, []);

  if (loading) return <LoadingSpinner text="Loading your assigned tasks..." />;

  return (
    <div className="container py-5 fade-in-up">
      <div className="mb-4">
        <h2 className="fw-bold mb-1">
          <i className="bi bi-person-badge-fill text-success me-2" />
          My Assigned Tasks
        </h2>
        <p className="text-muted mb-0">
          {worker
            ? `Logged in as ${worker.name} — ${worker.department?.name || 'Municipal Department'}`
            : 'Field Worker Task Portal'}
        </p>
      </div>

      <AlertMessage type="danger" message={error} onClose={() => setError('')} />

      {!worker ? (
        <div className="sc-card p-5 text-center text-muted">
          No worker profile is linked to this login email yet. Please contact an administrator.
        </div>
      ) : issues.length === 0 ? (
        <div className="sc-card p-5 text-center text-muted">
          <i className="bi bi-check2-all fs-1 text-success d-block mb-2" />
          No tasks are currently assigned to you.
        </div>
      ) : (
        <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
          {issues.map((issue) => (
            <div className="col" key={issue._id}>
              <div className="sc-card sc-card-hover h-100 overflow-hidden d-flex flex-column">
                {issue.imagePath ? (
                  <img
                    src={getMediaUrl(issue.imagePath)}
                    alt={issue.title}
                    className="w-100"
                    style={{ height: 185, objectFit: 'cover' }}
                  />
                ) : (
                  <div
                    className="bg-light d-flex align-items-center justify-content-center text-muted"
                    style={{ height: 185 }}
                  >
                    <i className="bi bi-image fs-1 opacity-50" />
                  </div>
                )}

                <div className="p-4 d-flex flex-column flex-grow-1">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="badge bg-primary bg-opacity-10 text-primary rounded-pill">
                      {issue.category}
                    </span>
                    <StatusBadge status={issue.status} />
                  </div>
                  <h5 className="fw-bold mb-2">{issue.title}</h5>
                  <p className="text-muted small flex-grow-1 mb-3">{issue.description}</p>
                  <div className="small text-muted mb-3">
                    Reported: {formatDate(issue.createdAt)}
                    {issue.resolutionPhotoUrl && (
                      <span className="badge bg-success-subtle text-success ms-2">
                        <i className="bi bi-check-lg me-1" /> Proof Uploaded
                      </span>
                    )}
                  </div>
                  <Link
                    to={`/worker/issues/${issue._id}`}
                    className="btn btn-success w-100 rounded-pill fw-semibold"
                  >
                    Open Task &amp; Upload Proof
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
