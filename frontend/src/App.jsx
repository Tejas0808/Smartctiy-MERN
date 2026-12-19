import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import RegisterPage from './pages/RegisterPage';
import LoginPage from './pages/LoginPage';
import CitizenDashboardPage from './pages/CitizenDashboardPage';
import ReportIssuePage from './pages/ReportIssuePage';
import ReportSuccessPage from './pages/ReportSuccessPage';
import MyIssuesPage from './pages/MyIssuesPage';
import IssueDetailsPage from './pages/IssueDetailsPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import ManageIssuesPage from './pages/ManageIssuesPage';
import GlobalMapPage from './pages/GlobalMapPage';
import AdminFeedbacksPage from './pages/AdminFeedbacksPage';
import WorkerTasksPage from './pages/WorkerTasksPage';
import WorkerTaskDetailsPage from './pages/WorkerTaskDetailsPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <main className="flex-grow-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/login" element={<LoginPage />} />

            {/* Citizen routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute role="citizen">
                  <CitizenDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/report"
              element={
                <ProtectedRoute role="citizen">
                  <ReportIssuePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/report-success/:id"
              element={
                <ProtectedRoute role="citizen">
                  <ReportSuccessPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-issues"
              element={
                <ProtectedRoute role="citizen">
                  <MyIssuesPage />
                </ProtectedRoute>
              }
            />

            {/* Shared Issue Details route (authorized by backend too) */}
            <Route
              path="/issues/:id"
              element={
                <ProtectedRoute>
                  <IssueDetailsPage />
                </ProtectedRoute>
              }
            />

            {/* Worker routes */}
            <Route
              path="/worker"
              element={
                <ProtectedRoute role="worker">
                  <WorkerTasksPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/worker/issues/:id"
              element={
                <ProtectedRoute role="worker">
                  <WorkerTaskDetailsPage />
                </ProtectedRoute>
              }
            />

            {/* Admin routes */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute role="admin">
                  <AdminDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/issues"
              element={
                <ProtectedRoute role="admin">
                  <ManageIssuesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/map"
              element={
                <ProtectedRoute role="admin">
                  <GlobalMapPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/feedbacks"
              element={
                <ProtectedRoute role="admin">
                  <AdminFeedbacksPage />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <footer className="sc-footer py-3 mt-auto">
          <div className="container text-center small">
            SmartCity Issue Reporting System &bull; Full-Feature MERN Stack
          </div>
        </footer>
      </BrowserRouter>
    </AuthProvider>
  );
}
