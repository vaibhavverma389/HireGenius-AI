import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from './layouts/MainLayout';
import { DashboardLayout } from './layouts/DashboardLayout';
import { ProtectedRoute } from './components/auth/ProtectedRoute';

// Public Pages
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';
import { VerifyEmailPage } from './pages/auth/VerifyEmailPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { JobBrowsePage } from './pages/jobs/JobBrowsePage';
import { JobDetailPage } from './pages/jobs/JobDetailPage';

// Dashboards & Candidate Pages
import { CandidateDashboard } from './pages/dashboard/CandidateDashboard';
import { RecruiterDashboard } from './pages/dashboard/RecruiterDashboard';
import { AdminDashboard } from './pages/dashboard/AdminDashboard';
import { CandidateProfilePage } from './pages/candidate/CandidateProfilePage';
import { ApplicationsPage } from './pages/candidate/ApplicationsPage';
import { BookmarksPage } from './pages/candidate/BookmarksPage';

// Recruiter Pages
import { ManageJobsPage } from './pages/recruiter/ManageJobsPage';
import { CreateJobPage } from './pages/recruiter/CreateJobPage';
import { ApplicantPipelinePage } from './pages/recruiter/ApplicantPipelinePage';
import { CompanyProfilePage } from './pages/recruiter/CompanyProfilePage';
import { RecruiterAnalyticsPage } from './pages/recruiter/RecruiterAnalyticsPage';
import { InterviewsPage } from './pages/recruiter/InterviewsPage';

// Admin Pages
import { ManageUsersPage } from './pages/admin/ManageUsersPage';
import { CompanyKYCPage } from './pages/admin/CompanyKYCPage';
import { FraudModerationPage } from './pages/admin/FraudModerationPage';
import { PlatformAnalyticsPage } from './pages/admin/PlatformAnalyticsPage';
import { AuditLogsPage } from './pages/admin/AuditLogsPage';

// AI Intelligence Pages
import { AIToolsHubPage } from './pages/ai/AIToolsHubPage';
import { ResumeAnalyzerPage } from './pages/ai/ResumeAnalyzerPage';
import { ATSCheckerPage } from './pages/ai/ATSCheckerPage';
import { MockInterviewPage } from './pages/ai/MockInterviewPage';
import { CareerAssistantPage } from './pages/ai/CareerAssistantPage';
import { NotificationsPage } from './pages/NotificationsPage';

export default function App() {
  return (
    <Routes>
      {/* Public Pages with Standard Header/Footer */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/jobs" element={<JobBrowsePage />} />
        <Route path="/jobs/:id" element={<JobDetailPage />} />
        <Route path="/ai-tools" element={<AIToolsHubPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/404" element={<NotFoundPage />} />
      </Route>

      {/* AI Tool Routes in Dashboard Shell */}
      <Route
        path="/ai"
        element={
          <ProtectedRoute allowedRoles={['candidate']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="resume-analyzer" element={<ResumeAnalyzerPage />} />
        <Route path="ats-checker" element={<ATSCheckerPage />} />
        <Route path="mock-interview" element={<MockInterviewPage />} />
        <Route path="career-assistant" element={<CareerAssistantPage />} />
      </Route>

      {/* Candidate Profile in Dashboard Shell */}
      <Route
        path="/candidate"
        element={
          <ProtectedRoute allowedRoles={['candidate']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="profile" element={<CandidateProfilePage />} />
        <Route path="applications" element={<ApplicationsPage />} />
        <Route path="bookmarks" element={<BookmarksPage />} />
      </Route>

      {/* Recruiter Routes in Dashboard Shell */}
      <Route
        path="/recruiter"
        element={
          <ProtectedRoute allowedRoles={['recruiter']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="jobs" element={<ManageJobsPage />} />
        <Route path="jobs/create" element={<CreateJobPage />} />
        <Route path="applicants" element={<ApplicantPipelinePage />} />
        <Route path="company" element={<CompanyProfilePage />} />
        <Route path="analytics" element={<RecruiterAnalyticsPage />} />
        <Route path="interviews" element={<InterviewsPage />} />
      </Route>

      {/* Admin Governance Routes in Dashboard Shell */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="users" element={<ManageUsersPage />} />
        <Route path="companies" element={<CompanyKYCPage />} />
        <Route path="fraud-reports" element={<FraudModerationPage />} />
        <Route path="analytics" element={<PlatformAnalyticsPage />} />
        <Route path="audit-logs" element={<AuditLogsPage />} />
      </Route>

      {/* General /profile shortcut */}
      <Route
        path="/profile"
        element={
          <ProtectedRoute allowedRoles={['candidate']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<CandidateProfilePage />} />
      </Route>

      {/* Protected Dashboard Routes with Sidebar Navigation */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route
          path="candidate"
          element={
            <ProtectedRoute allowedRoles={['candidate']}>
              <CandidateDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="recruiter"
          element={
            <ProtectedRoute allowedRoles={['recruiter']}>
              <RecruiterDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Catch-all redirect to 404 */}
      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
  );
}
