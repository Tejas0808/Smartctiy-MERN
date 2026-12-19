import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import AlertMessage from '../components/AlertMessage';

export default function ReportSuccessPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [rating, setRating] = useState(5);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      setSubmitting(true);
      await api.post(`/issues/${id}/feedback`, { rating, comment });
      navigate('/my-issues');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not submit feedback.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center fade-in-up">
        <div className="col-md-8 col-lg-6 text-center">
          <div className="sc-card p-4 p-md-5">
            <div className="mb-3">
              <i className="bi bi-check-circle-fill text-success" style={{ fontSize: '4.5rem' }} />
            </div>
            <h2 className="fw-bold mb-2">Thank You!</h2>
            <p className="text-muted mb-4">
              Your issue has been successfully reported to SmartCity authorities. Our team will review it shortly.
            </p>

            <hr className="mb-4" />

            <h5 className="fw-bold mb-1">How was your experience?</h5>
            <p className="small text-muted mb-3">Please take a moment to rate the reporting process.</p>

            <AlertMessage type="danger" message={error} onClose={() => setError('')} />

            <form onSubmit={handleSubmit}>
              <div className="d-flex justify-content-center gap-2 mb-4">
                {[1, 2, 3, 4, 5].map((value) => {
                  const active = value <= (hovered || rating);
                  return (
                    <button
                      key={value}
                      type="button"
                      className={`btn rounded-circle d-flex align-items-center justify-content-center ${
                        active ? 'btn-warning text-white' : 'btn-outline-warning'
                      }`}
                      style={{ width: 50, height: 50 }}
                      onMouseEnter={() => setHovered(value)}
                      onMouseLeave={() => setHovered(0)}
                      onClick={() => setRating(value)}
                      aria-label={`Rate ${value} star`}
                    >
                      <i className="bi bi-star-fill fs-5" />
                    </button>
                  );
                })}
              </div>

              <div className="mb-4 text-start">
                <label htmlFor="comment" className="form-label small fw-bold text-muted">
                  Additional Comments (Optional)
                </label>
                <textarea
                  id="comment"
                  rows={3}
                  className="form-control bg-light"
                  placeholder="Tell us how we can improve..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  maxLength={500}
                />
              </div>

              <div className="d-flex gap-3 justify-content-center">
                <button type="submit" className="btn btn-primary px-4 flex-grow-1" disabled={submitting}>
                  <i className="bi bi-send me-2" />
                  {submitting ? 'Submitting...' : 'Submit Feedback'}
                </button>
                <Link to="/my-issues" className="btn btn-outline-secondary px-4">
                  Skip
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
