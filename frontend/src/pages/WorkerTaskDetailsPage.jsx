import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/axios';
import { formatDateTime } from '../constants';
import { getMediaUrl } from '../utils/media';
import StatusBadge from '../components/StatusBadge';
import LeafletMap from '../components/LeafletMap';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertMessage from '../components/AlertMessage';

export default function WorkerTaskDetailsPage() {
  const { id } = useParams();
  const [issue, setIssue] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchTask = async () => {
      try {
        const { data } = await api.get(`/worker/issues/${id}`);
        setIssue(data.issue);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load task.');
      } finally {
        setLoading(false);
      }
    };
    fetchTask();
  }, [id]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!photo) return setError('Please select a resolution photo first.');
    setError('');
    setSuccess('');

    try {
      setUploading(true);
      const formData = new FormData();
      formData.append('photo', photo);
      const { data } = await api.post(`/worker/issues/${id}/photo`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setIssue(data.issue);
      setSuccess(data.message);
      setPhoto(null);
      setPreview('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload resolution photo.');
    } finally {
      setUploading(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading task details..." />;

  if (!issue) {
    return (
      <div className="container py-5">
        <AlertMessage type="danger" message={error || 'Task not found.'} />
        <Link to="/worker" className="btn btn-outline-secondary">Back to My Tasks</Link>
      </div>
    );
  }

  return (
    <div className="container py-5 fade-in-up">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <div>
          <h2 className="fw-bold mb-1">{issue.title}</h2>
          <div className="d-flex align-items-center gap-2">
            <span className="badge bg-primary bg-opacity-10 text-primary rounded-pill">
              {issue.category}
            </span>
            <StatusBadge status={issue.status} />
          </div>
        </div>
        <Link to="/worker" className="btn btn-outline-secondary">
          <i className="bi bi-arrow-left me-1" /> Back to My Tasks
        </Link>
      </div>

      <AlertMessage type="danger" message={error} onClose={() => setError('')} />
      <AlertMessage type="success" message={success} onClose={() => setSuccess('')} />

      <div className="row g-4">
        <div className="col-lg-6">
          <div className="sc-card p-4 mb-4">
            <h5 className="fw-bold mb-2">Issue Description</h5>
            <p className="text-muted mb-3">{issue.description}</p>
            <div className="small text-muted">
              <strong>Reported:</strong> {formatDateTime(issue.createdAt)} &bull;{' '}
              <strong>Department:</strong> {issue.department?.name || '—'}
            </div>
          </div>

          <div className="sc-card p-4 mb-4">
            <h6 className="fw-bold mb-3">
              <i className="bi bi-upload text-success me-2" />
              Upload Resolution Proof Photo
            </h6>

            {issue.resolutionPhotoUrl && (
              <div className="mb-3">
                <div className="small text-success fw-semibold mb-1">Current Uploaded Proof:</div>
                <img
                  src={getMediaUrl(issue.resolutionPhotoUrl)}
                  alt="Resolution proof"
                  className="img-fluid rounded-3 border"
                  style={{ maxHeight: 240, objectFit: 'cover' }}
                />
              </div>
            )}

            <form onSubmit={handleUpload}>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="form-control mb-3"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  setPhoto(file || null);
                  setPreview(file ? URL.createObjectURL(file) : '');
                }}
              />
              {preview && (
                <img
                  src={preview}
                  alt="Selected proof preview"
                  className="img-fluid rounded-3 border mb-3"
                  style={{ maxHeight: 200, objectFit: 'cover' }}
                />
              )}
              <button
                type="submit"
                className={`btn w-100 fw-semibold ${
                  issue.resolutionPhotoUrl && !photo ? 'btn-outline-success' : 'btn-success'
                }`}
                disabled={uploading || (Boolean(issue.resolutionPhotoUrl) && !photo)}
              >
                {uploading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" />
                    Uploading...
                  </>
                ) : issue.resolutionPhotoUrl && !photo ? (
                  <>
                    <i className="bi bi-check-circle-fill me-2" />
                    Proof Uploaded (Select a new photo to replace)
                  </>
                ) : issue.resolutionPhotoUrl && photo ? (
                  <>
                    <i className="bi bi-arrow-repeat me-2" />
                    Update Proof of Work
                  </>
                ) : (
                  <>
                    <i className="bi bi-upload me-2" />
                    Upload Proof of Work
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="sc-card p-4 mb-4">
            <h6 className="fw-bold mb-2">
              <i className="bi bi-camera text-primary me-2" /> Citizen Photo
            </h6>
            {issue.imagePath ? (
              <img
                src={getMediaUrl(issue.imagePath)}
                alt="Citizen issue photo"
                className="img-fluid rounded-3 w-100"
                style={{ maxHeight: 260, objectFit: 'cover' }}
              />
            ) : (
              <div className="bg-light rounded-3 text-center text-muted py-5 small">
                No citizen photo uploaded.
              </div>
            )}
          </div>

          <div className="sc-card p-3">
            <div className="d-flex justify-content-between align-items-center mb-2 flex-wrap gap-2">
              <h6 className="fw-bold mb-0">
                <i className="bi bi-geo-alt-fill text-danger me-1" /> Site Navigation Map
              </h6>
              {issue.latitude && issue.longitude && (
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                    `${issue.latitude},${issue.longitude}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-sm btn-primary rounded-pill px-3"
                >
                  <i className="bi bi-compass me-1" /> Navigate to Issue
                </a>
              )}
            </div>
            {issue.latitude && issue.longitude ? (
              <LeafletMap issues={[issue]} height="300px" single showNavigate />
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
