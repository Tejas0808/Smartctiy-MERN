import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, isWorker, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky-top">
      <nav className="navbar navbar-expand-lg sc-navbar">
        <div className="container">
          <Link className="navbar-brand" to="/">
            <i className="bi bi-buildings-fill text-primary" />
            SmartCity Issue Reporting
          </Link>

          <button
            className="navbar-toggler border-0 shadow-none"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#mainNavbar"
            aria-controls="mainNavbar"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon" />
          </button>

          <div className="collapse navbar-collapse" id="mainNavbar">
            <ul className="navbar-nav me-auto mb-2 mb-lg-0 gap-lg-1">
              <li className="nav-item">
                <NavLink className="nav-link" to="/" end>
                  <i className="bi bi-house-door me-1" /> Home
                </NavLink>
              </li>

              {isAuthenticated && !isAdmin && !isWorker && (
                <>
                  <li className="nav-item">
                    <NavLink className="nav-link" to="/dashboard">
                      <i className="bi bi-speedometer2 me-1" /> Dashboard
                    </NavLink>
                  </li>
                  <li className="nav-item">
                    <NavLink className="nav-link" to="/report">
                      <i className="bi bi-plus-circle-fill me-1" /> Report Issue
                    </NavLink>
                  </li>
                  <li className="nav-item">
                    <NavLink className="nav-link" to="/my-issues">
                      <i className="bi bi-list-task me-1" /> My Issues
                    </NavLink>
                  </li>
                </>
              )}

              {isAuthenticated && isWorker && (
                <li className="nav-item">
                  <NavLink className="nav-link text-success" to="/worker">
                    <i className="bi bi-person-badge-fill me-1" /> My Tasks
                  </NavLink>
                </li>
              )}

              {isAuthenticated && isAdmin && (
                <>
                  <li className="nav-item">
                    <NavLink className="nav-link" to="/admin/dashboard">
                      <i className="bi bi-speedometer2 me-1" /> Admin Dashboard
                    </NavLink>
                  </li>
                  <li className="nav-item">
                    <NavLink className="nav-link" to="/admin/issues">
                      <i className="bi bi-kanban me-1" /> Manage Issues
                    </NavLink>
                  </li>
                  <li className="nav-item">
                    <NavLink className="nav-link" to="/admin/map">
                      <i className="bi bi-globe-americas me-1" /> Global Map
                    </NavLink>
                  </li>
                  <li className="nav-item">
                    <NavLink className="nav-link" to="/admin/feedbacks">
                      <i className="bi bi-star-fill me-1" /> Feedbacks
                    </NavLink>
                  </li>
                </>
              )}
            </ul>

            <div className="d-flex align-items-center gap-2">
              {!isAuthenticated ? (
                <>
                  <Link className="btn btn-outline-secondary btn-sm px-3" to="/login">
                    Sign In
                  </Link>
                  <Link className="btn btn-primary btn-sm px-3" to="/register">
                    Register
                  </Link>
                </>
              ) : (
                <>
                  <span className="small text-muted d-none d-md-inline me-1">
                    <i className="bi bi-person-circle me-1" />
                    <strong>{user.name}</strong>{' '}
                    <span className="badge bg-light text-dark border text-capitalize ms-1">
                      {user.role}
                    </span>
                  </span>
                  <button
                    type="button"
                    className="btn btn-outline-danger btn-sm px-3"
                    onClick={handleLogout}
                  >
                    <i className="bi bi-box-arrow-right me-1" /> Logout
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
