import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { formatDateTime } from '../constants';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertMessage from '../components/AlertMessage';

export default function AdminFeedbacksPage() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchFeedbacks = async () => {
      try {
        const { data } = await api.get('/admin/feedbacks');
        setFeedbacks(data.feedbacks || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load citizen feedback.');
      } finally {
        setLoading(false);
      }
    };
    fetchFeedbacks();
  }, []);

  const averageRating =
    feedbacks.length > 0
      ? (feedbacks.reduce((sum, f) => sum + f.rating, 0) / feedbacks.length).toFixed(1)
      : '—';

  return (
    <div className="container py-5 fade-in-up">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">
            <i className="bi bi-star-fill text-warning me-2" />
            Citizen Feedback
          </h2>
          <p className="text-muted mb-0">
            Total reviews: <strong>{feedbacks.length}</strong> &bull; Average rating:{' '}
            <strong>{averageRating}</strong>/5
          </p>
        </div>
        <Link to="/admin/dashboard" className="btn btn-outline-secondary">
          <i className="bi bi-arrow-left me-1" /> Back to Dashboard
        </Link>
      </div>

      <AlertMessage type="danger" message={error} onClose={() => setError('')} />

      {loading ? (
        <LoadingSpinner text="Loading citizen feedback..." />
      ) : feedbacks.length === 0 ? (
        <div className="sc-card text-center py-5 text-muted">
          No feedback has been submitted yet.
        </div>
      ) : (
        <div className="row g-4">
          {feedbacks.map((fb) => (
            <div className="col-md-6 col-lg-4" key={fb._id}>
              <div className="sc-card sc-card-hover p-4 h-100 d-flex flex-column">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <div>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <i
                        key={i}
                        className={`bi bi-star-fill me-1 ${i < fb.rating ? 'text-warning' : 'text-muted opacity-25'}`}
                      />
                    ))}
                  </div>
                  <span className="small text-muted">{fb.rating}/5</span>
                </div>

                <h6 className="fw-bold mb-1">{fb.issue?.title || 'Deleted Issue'}</h6>
                <p className="text-muted small flex-grow-1 mb-3">
                  {fb.comment || 'No comment provided.'}
                </p>

                <div className="border-top pt-2 small text-muted d-flex justify-content-between">
                  <span>{fb.issue?.user?.name || 'Citizen'}</span>
                  <span>{formatDateTime(fb.createdAt)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
