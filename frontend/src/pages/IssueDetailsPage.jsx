import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/axios';
import { formatDateTime } from '../constants';
import { getMediaUrl } from '../utils/media';
import StatusBadge from '../components/StatusBadge';
import LeafletMap from '../components/LeafletMap';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertMessage from '../components/AlertMessage';

export default function IssueDetailsPage() {
  const { id } = useParams();
  const [issue, setIssue] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const { data } = await api.get(`/issues/${id}`);
        setIssue(data.issue);
        setFeedback(data.feedback);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load issue details.');
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [id]);

  if (loading) return <LoadingSpinner text="Loading issue details..." />;

  if (error || !issue) {
    return (
      <div className="container py-5">
        <AlertMessage type="danger" message={error || 'Issue not found.'} />
        <Link to="/" className="btn btn-outline-secondary">
          <i className="bi bi-arrow-left me-1" /> Go Back
        </Link>
      </div>
    );
  }

  const hasCoords = issue.latitude && issue.longitude;

  return (
    <div className="container py-5 fade-in-up">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <div>
          <h2 className="fw-bold mb-1">{issue.title}</h2>
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <span className="badge bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25 rounded-pill">
              <i className="bi bi-tag-fill me-1" /> {issue.category}
            </span>
            <StatusBadge status={issue.status} />
          </div>
        </div>
        <Link to={-1} className="btn btn-outline-secondary">
          <i className="bi bi-arrow-left me-1" /> Back
        </Link>
      </div>

      <div className="row g-4">
        <div className="col-lg-7">
          <div className="sc-card p-4 mb-4">
            <h5 className="fw-bold mb-2">Description</h5>
            <p className="text-muted mb-0">{issue.description}</p>
          </div>

          <div className="row g-4 mb-4">
            <div className="col-md-6">
              <div className="sc-card p-3 h-100">
                <h6 className="fw-bold mb-2">
                  <i className="bi bi-camera me-1 text-primary" /> Citizen Report Photo
                </h6>
                {issue.imagePath ? (
                  <img
                    src={getMediaUrl(issue.imagePath)}
                    alt="Reported issue"
                    className="img-fluid rounded-3 w-100"
                    style={{ maxHeight: 260, objectFit: 'cover' }}
                  />
                ) : (
                  <div className="bg-light rounded-3 text-center text-muted py-5 small">
                    No photo uploaded
                  </div>
                )}
              </div>
            </div>

            <div className="col-md-6">
              <div className="sc-card p-3 h-100">
                <h6 className="fw-bold mb-2">
                  <i className="bi bi-check2-circle me-1 text-success" /> Worker Resolution Proof
                </h6>
                {issue.resolutionPhotoUrl ? (
                  <img
                    src={getMediaUrl(issue.resolutionPhotoUrl)}
                    alt="Resolution proof"
                    className="img-fluid rounded-3 w-100"
                    style={{ maxHeight: 260, objectFit: 'cover' }}
                  />
                ) : (
                  <div className="bg-light rounded-3 text-center text-muted py-5 small">
                    No resolution photo yet
                  </div>
                )}
              </div>
            </div>
          </div>

          {feedback && (
            <div className="sc-card p-4">
              <h6 className="fw-bold mb-2">
                <i className="bi bi-star-fill text-warning me-1" /> Citizen Feedback
              </h6>
              <div className="mb-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <i
                    key={i}
                    className={`bi bi-star-fill me-1 ${i < feedback.rating ? 'text-warning' : 'text-muted opacity-25'}`}
                  />
                ))}
                <span className="small text-muted ms-1">({feedback.rating}/5)</span>
              </div>
              {feedback.comment && <p className="text-muted small mb-0">{feedback.comment}</p>}
            </div>
          )}
        </div>

        <div className="col-lg-5">
          <div className="sc-card p-4 mb-4">
            <h5 className="fw-bold mb-3">Report Metadata</h5>
            <ul className="list-unstyled small mb-0 d-flex flex-column gap-2">
              <li>
                <strong>Reported By:</strong> {issue.user?.name || 'Unknown'} ({issue.user?.email})
              </li>
              <li>
                <strong>Department:</strong> {issue.department?.name || 'Unassigned'}
              </li>
              <li>
                <strong>Assigned Worker:</strong> {issue.worker?.name || 'Unassigned'}
              </li>
              <li>
                <strong>Created:</strong> {formatDateTime(issue.createdAt)}
              </li>
              <li>
                <strong>Last Updated:</strong> {formatDateTime(issue.updatedAt)}
              </li>
            </ul>
          </div>

          <div className="sc-card p-3">
            <h6 className="fw-bold mb-2">
              <i className="bi bi-geo-alt-fill text-danger me-1" /> Location Map
            </h6>
            {hasCoords ? (
              <>
                <LeafletMap issues={[issue]} height="300px" single />
                <div className="small text-muted text-center mt-2">
                  Lat: {issue.latitude}, Lng: {issue.longitude}
                </div>
              </>
            ) : (
              <div className="bg-light rounded-3 text-center text-muted py-5 small">
                No GPS coordinates captured for this issue.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
