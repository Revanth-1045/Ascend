import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';

// Public & Auth pages
import LandingPage from './pages/LandingPage';
import AboutPage from './pages/AboutPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';
import AccountSettingsPage from './pages/AccountSettingsPage';
import NotificationsPage from './pages/NotificationsPage';

// Student pages
import StudentDashboard from './pages/student/StudentDashboard';
import BrowseJobsPage from './pages/student/BrowseJobsPage';
import JobDetailsPage from './pages/student/JobDetailsPage';
import MyApplicationsPage from './pages/student/MyApplicationsPage';
import StudentProfilePage from './pages/student/StudentProfilePage';

// Recruiter pages
import RecruiterDashboard from './pages/recruiter/RecruiterDashboard';
import CompanyProfilePage from './pages/recruiter/CompanyProfilePage';
import ManageJobsPage from './pages/recruiter/ManageJobsPage';
import CreateEditJobPage from './pages/recruiter/CreateEditJobPage';
import ApplicantsPage from './pages/recruiter/ApplicantsPage';
import ApplicantDetailsPage from './pages/recruiter/ApplicantDetailsPage';
import InterviewsPage from './pages/recruiter/InterviewsPage';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageStudentsPage from './pages/admin/ManageStudentsPage';
import ManageRecruitersPage from './pages/admin/ManageRecruitersPage';
import AdminJobsPage from './pages/admin/AdminJobsPage';
import AdminApplicationsPage from './pages/admin/AdminApplicationsPage';
import PlatformAnalyticsPage from './pages/admin/PlatformAnalyticsPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
          </Route>

          {/* Shared Authenticated Routes */}
          <Route element={<ProtectedRoute allowedRoles={['student', 'recruiter', 'admin']} />}>
            <Route element={<DashboardLayout />}>
              <Route path="/account/settings" element={<AccountSettingsPage />} />
              <Route path="/notifications" element={<NotificationsPage />} />
            </Route>
          </Route>

          {/* Student Routes */}
          <Route element={<ProtectedRoute allowedRoles={['student']} />}>
            <Route path="/student" element={<DashboardLayout />}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<StudentDashboard />} />
              <Route path="jobs" element={<BrowseJobsPage />} />
              <Route path="jobs/:id" element={<JobDetailsPage />} />
              <Route path="applications" element={<MyApplicationsPage />} />
              <Route path="profile" element={<StudentProfilePage />} />
              <Route path="notifications" element={<NotificationsPage />} />
            </Route>
          </Route>

          {/* Recruiter Routes */}
          <Route element={<ProtectedRoute allowedRoles={['recruiter']} />}>
            <Route path="/recruiter" element={<DashboardLayout />}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<RecruiterDashboard />} />
              <Route path="company" element={<CompanyProfilePage />} />
              <Route path="jobs" element={<ManageJobsPage />} />
              <Route path="jobs/new" element={<CreateEditJobPage />} />
              <Route path="jobs/:id/edit" element={<CreateEditJobPage />} />
              <Route path="applicants" element={<ApplicantsPage />} />
              <Route path="applicants/:applicationId" element={<ApplicantDetailsPage />} />
              <Route path="interviews" element={<InterviewsPage />} />
            </Route>
          </Route>

          {/* Admin Routes */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/admin" element={<DashboardLayout />}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="students" element={<ManageStudentsPage />} />
              <Route path="recruiters" element={<ManageRecruitersPage />} />
              <Route path="jobs" element={<AdminJobsPage />} />
              <Route path="applications" element={<AdminApplicationsPage />} />
              <Route path="analytics" element={<PlatformAnalyticsPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
