import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import heroImg from '../assets/hero_smart_city.png';

export default function HomePage() {
  const { isAuthenticated, isAdmin, isWorker } = useAuth();

  return (
    <div className="container py-5">
      {/* Hero Section */}
      <div className="row align-items-center py-4 fade-in-up">
        <div className="col-lg-6 mb-5 mb-lg-0 text-center text-lg-start">
          <div className="badge bg-primary bg-opacity-10 text-primary mb-3 px-3 py-2 rounded-pill fw-semibold border border-primary border-opacity-25">
            <i className="bi bi-star-fill text-warning me-1" /> Official Smart City Portal
          </div>
          <h1 className="display-4 fw-bold mb-3 text-dark" style={{ lineHeight: 1.2 }}>
            Report Issues.
            <br />
            <span className="text-primary">Improve Your City.</span>
          </h1>
          <p className="lead text-muted mb-4 pe-lg-4">
            A simple, transparent platform where citizens report civic infrastructure problems and
            city administrators track and resolve them.
          </p>
          <div className="d-flex justify-content-center justify-content-lg-start gap-3 flex-wrap">
            {!isAuthenticated ? (
              <>
                <Link to="/register" className="btn btn-primary btn-lg px-4 shadow-sm">
                  <i className="bi bi-person-plus-fill me-2" /> Join as Citizen
                </Link>
                <Link to="/login" className="btn btn-outline-secondary btn-lg px-4">
                  Sign In
                </Link>
              </>
            ) : isAdmin ? (
              <>
                <Link to="/admin/dashboard" className="btn btn-primary btn-lg px-4 shadow-sm">
                  <i className="bi bi-speedometer2 me-2" /> Go to Admin Dashboard
                </Link>
                <Link to="/admin/issues" className="btn btn-outline-secondary btn-lg px-4">
                  Manage Issues
                </Link>
              </>
            ) : isWorker ? (
              <Link to="/worker" className="btn btn-success btn-lg px-4 shadow-sm">
                <i className="bi bi-person-badge-fill me-2" /> Go to My Tasks
              </Link>
            ) : (
              <>
                <Link to="/report" className="btn btn-primary btn-lg px-4 shadow-sm">
                  <i className="bi bi-megaphone-fill me-2" /> Report an Issue
                </Link>
                <Link to="/my-issues" className="btn btn-outline-secondary btn-lg px-4">
                  Track My Issues
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="col-lg-6">
          <div className="rounded-4 shadow-lg border overflow-hidden">
            <img
              src={heroImg}
              alt="Smart City Connected Infrastructure"
              className="img-fluid w-100"
              style={{ maxHeight: '430px', objectFit: 'cover' }}
            />
          </div>
        </div>
      </div>

      {/* How It Works */}
      <section className="py-5 mt-4 border-top">
        <div className="text-center mb-5">
          <h6 className="text-primary fw-bold text-uppercase mb-2">Simple Process</h6>
          <h2 className="fw-bold">How SmartCity Issue Reporting Works</h2>
          <p className="text-muted">Three straightforward steps from report to resolution.</p>
        </div>

        <div className="row g-4 text-center">
          <div className="col-md-4">
            <div className="sc-card sc-card-hover h-100 p-4">
              <div
                className="d-inline-flex align-items-center justify-content-center bg-primary bg-opacity-10 text-primary rounded-circle mb-3"
                style={{ width: 72, height: 72 }}
              >
                <i className="bi bi-megaphone fs-2" />
              </div>
              <h5 className="fw-bold">1. Submit a Report</h5>
              <p className="text-muted mb-0">
                Log in as a citizen, choose a category, and describe the civic issue clearly.
              </p>
            </div>
          </div>

          <div className="col-md-4">
            <div className="sc-card sc-card-hover h-100 p-4">
              <div
                className="d-inline-flex align-items-center justify-content-center bg-warning bg-opacity-10 text-warning-emphasis rounded-circle mb-3"
                style={{ width: 72, height: 72 }}
              >
                <i className="bi bi-arrow-repeat fs-2" />
              </div>
              <h5 className="fw-bold">2. Track Status</h5>
              <p className="text-muted mb-0">
                Monitor your submitted reports as they move from Pending to In Progress.
              </p>
            </div>
          </div>

          <div className="col-md-4">
            <div className="sc-card sc-card-hover h-100 p-4">
              <div
                className="d-inline-flex align-items-center justify-content-center bg-success bg-opacity-10 text-success rounded-circle mb-3"
                style={{ width: 72, height: 72 }}
              >
                <i className="bi bi-check-circle fs-2" />
              </div>
              <h5 className="fw-bold">3. Issue Resolved</h5>
              <p className="text-muted mb-0">
                Administrators review, update, and mark completed issues as Resolved.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
