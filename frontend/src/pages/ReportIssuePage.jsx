import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { ISSUE_CATEGORIES } from '../constants';
import AlertMessage from '../components/AlertMessage';

export default function ReportIssuePage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    category: '',
    description: '',
    latitude: '',
    longitude: '',
  });
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [suggestionMsg, setSuggestionMsg] = useState('');
  const [suggesting, setSuggesting] = useState(false);
  const [locationStatus, setLocationStatus] = useState({
    text: 'Waiting for location...',
    type: 'muted',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const captureLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationStatus({
        text: 'Geolocation is not supported by your browser.',
        type: 'danger',
      });
      return;
    }

    setLocationStatus({ text: 'Locating...', type: 'primary' });
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude.toFixed(6);
        const lng = position.coords.longitude.toFixed(6);
        setFormData((prev) => ({ ...prev, latitude: lat, longitude: lng }));
        setLocationStatus({
          text: `Location captured! (Lat: ${Number(lat).toFixed(4)}, Lng: ${Number(lng).toFixed(4)})`,
          type: 'success',
        });
      },
      () => {
        setLocationStatus({
          text: 'Unable to retrieve your location automatically. You can still submit without GPS.',
          type: 'danger',
        });
      }
    );
  }, []);

  useEffect(() => {
    captureLocation();
  }, [captureLocation]);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      setImageFile(null);
      setPreviewUrl('');
      return;
    }
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleAutoSuggest = async () => {
    setError('');
    setSuggestionMsg('');
    if (!formData.description.trim()) {
      return setError('Please enter a description first to auto-suggest a category.');
    }

    try {
      setSuggesting(true);
      const { data } = await api.post('/issues/auto-suggest', {
        description: formData.description.trim(),
      });
      if (data.category) {
        setFormData((prev) => ({ ...prev, category: data.category }));
        setSuggestionMsg(`Suggestion Applied: ${data.category}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to suggest category.');
    } finally {
      setSuggesting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.title.trim().length < 3) {
      return setError('Title must be at least 3 characters.');
    }
    if (!formData.category) {
      return setError('Please select an issue category.');
    }
    if (formData.description.trim().length < 10) {
      return setError('Description must be at least 10 characters.');
    }

    try {
      setSubmitting(true);
      const payload = new FormData();
      payload.append('title', formData.title.trim());
      payload.append('category', formData.category);
      payload.append('description', formData.description.trim());
      if (formData.latitude) payload.append('latitude', formData.latitude);
      if (formData.longitude) payload.append('longitude', formData.longitude);
      if (imageFile) payload.append('image', imageFile);

      const { data } = await api.post('/issues', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      navigate(`/report-success/${data.issue._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit issue. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center fade-in-up">
        <div className="col-md-9 col-lg-7">
          <div className="sc-card p-4 p-md-5">
            <div className="text-center mb-4">
              <div
                className="d-inline-flex align-items-center justify-content-center bg-primary bg-opacity-10 text-primary rounded-circle mb-3"
                style={{ width: 60, height: 60 }}
              >
                <i className="bi bi-megaphone fs-3" />
              </div>
              <h3 className="fw-bold mb-1">Report a New Issue</h3>
              <p className="text-muted small mb-0">
                Attach a photo, let Auto-Suggest pick a category, and include your GPS location.
              </p>
            </div>

            <AlertMessage type="danger" message={error} onClose={() => setError('')} />

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="title" className="form-label fw-medium">Issue Title</label>
                <input
                  id="title"
                  name="title"
                  type="text"
                  className="form-control"
                  placeholder="e.g., Broken streetlight near Main Square"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  maxLength={150}
                />
              </div>

              <div className="mb-3 position-relative">
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <label htmlFor="description" className="form-label fw-medium mb-0">
                    Detailed Description
                  </label>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-primary rounded-pill"
                    onClick={handleAutoSuggest}
                    disabled={suggesting}
                  >
                    <i className="bi bi-magic me-1" />
                    {suggesting ? 'Suggesting...' : 'Auto-Suggest Category'}
                  </button>
                </div>
                <textarea
                  id="description"
                  name="description"
                  rows={4}
                  className="form-control"
                  placeholder="Describe the location, severity, and details of the issue..."
                  value={formData.description}
                  onChange={handleChange}
                  required
                  maxLength={1500}
                />
                <div className="form-text text-end">{formData.description.length}/1500</div>
              </div>

              <div className="mb-4">
                <label htmlFor="category" className="form-label fw-medium">Category</label>
                <select
                  id="category"
                  name="category"
                  className="form-select"
                  value={formData.category}
                  onChange={(e) => {
                    handleChange(e);
                    setSuggestionMsg('');
                  }}
                  required
                >
                  <option value="">-- Select a Category --</option>
                  {ISSUE_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
                {suggestionMsg && (
                  <div className="form-text text-success fw-semibold mt-1">
                    <i className="bi bi-check-circle-fill me-1" />
                    {suggestionMsg}
                  </div>
                )}
              </div>

              <div className="mb-4 p-3 bg-light rounded-3 border">
                <label htmlFor="image" className="form-label fw-semibold mb-2">
                  <i className="bi bi-cloud-arrow-up text-primary me-2" />
                  Upload Photo (Optional)
                </label>
                <input
                  id="image"
                  type="file"
                  accept="image/*"
                  className="form-control bg-white"
                  onChange={handleFileChange}
                />
                {previewUrl && (
                  <img
                    src={previewUrl}
                    alt="Issue preview"
                    className="img-fluid rounded-3 mt-3 border"
                    style={{ maxHeight: 220, objectFit: 'cover' }}
                  />
                )}
                <div className="form-text">Attaching a photo helps municipal crews assess the issue faster.</div>
              </div>

              <div className="mb-4 bg-primary bg-opacity-10 rounded-3 p-3 border border-primary border-opacity-25">
                <div className="d-flex justify-content-between align-items-start gap-2 mb-2 flex-wrap">
                  <div>
                    <div className="fw-semibold text-dark">
                      <i className="bi bi-geo-alt-fill text-danger me-1" />
                      Location Data (GPS)
                    </div>
                    <div className="small text-muted">
                      Captures coordinates so admins and workers can view the exact location on the map.
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm rounded-pill"
                    onClick={captureLocation}
                  >
                    <i className="bi bi-crosshair me-1" /> Locate Me
                  </button>
                </div>
                <div className={`bg-white p-2 rounded border text-center small fw-semibold text-${locationStatus.type}`}>
                  {locationStatus.text}
                </div>
              </div>

              <div className="d-flex gap-2">
                <button type="submit" className="btn btn-primary btn-lg flex-grow-1 fw-semibold" disabled={submitting}>
                  {submitting ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-send-fill me-2" /> Submit Official Report
                    </>
                  )}
                </button>
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-lg"
                  onClick={() => navigate(-1)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
