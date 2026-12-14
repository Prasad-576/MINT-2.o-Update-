import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { MotionConfig } from 'framer-motion';
import ErrorBoundary from '@components/Common/ErrorBoundary';
import DashboardLayout from '@components/Layout/DashboardLayout';
import Dashboard from '@pages/Dashboard';
import MyTasks from '@pages/MyTasks';
import TaskDetailPage from '@pages/TaskDetailPage';
import NotificationsPage from '@pages/NotificationsPage';
import AttendancePage from '@pages/AttendancePage';
import LeavePage from '@pages/LeavePage';
import ProfilePage from '@pages/ProfilePage';
import SettingsPage from '@pages/SettingsPage';
import TeamPage from '@pages/TeamPage';
import AnnouncementsPage from '@pages/AnnouncementsPage';
import MessagesPage from '@pages/MessagesPage';

import LandingPage from '@pages/LandingPage';
import ManagerLayout from '@components/Layout/ManagerLayout';
import ManagerDashboard from '@pages/ManagerDashboard';
import Reviews from '@pages/manager/Reviews';
import ManagerTasks from '@pages/manager/ManagerTasks';
import AssignTasks from '@pages/manager/AssignTasks';
import Employees from '@pages/manager/Employees';
import EmployeeDetail from '@pages/manager/EmployeeDetail';
import Approvals from '@pages/manager/Approvals';
import ManagerAttendance from '@pages/manager/Attendance';
import TeamCalendar from '@pages/manager/Calendar';
import Reports from '@pages/manager/Reports';
import ManagerMessages from '@pages/manager/Messages';
import ManagerAnnouncements from '@pages/manager/Announcements';
import ManagerDocuments from '@pages/manager/Documents';
import FounderLayout from '@components/Layout/FounderLayout';
import FounderDashboard from '@pages/FounderDashboard';
import FounderApprovals from '@pages/founder/Approvals';
import ManagerProfile from '@pages/manager/Profile';
import ManagerSettings from '@pages/manager/Settings';
import { ProtectedRoute } from './auth/routeGuards';

function App() {
  return (
    // reducedMotion="user": framer-motion skips transform animations when the OS asks for less motion.
    <MotionConfig reducedMotion="user">
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Toaster position="top-right" toastOptions={{ duration: 3500, ariaProps: { role: 'status', 'aria-live': 'polite' } }} />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        
        <Route element={<ProtectedRoute requiredRole="employee" />}>
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="tasks" element={<MyTasks />} />
            <Route path="tasks/:taskId" element={<TaskDetailPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="messages" element={<MessagesPage />} />
            <Route path="announcements" element={<AnnouncementsPage />} />
            <Route path="team" element={<TeamPage />} />
            <Route path="attendance" element={<AttendancePage />} />
            <Route path="leave" element={<LeavePage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute requiredRole="manager" />}>
          <Route path="/manager" element={<ErrorBoundary homeHref="/manager"><ManagerLayout /></ErrorBoundary>}>
            <Route index element={<ManagerDashboard />} />
            <Route path="tasks" element={<ManagerTasks />} />
            <Route path="assign" element={<AssignTasks />} />
            <Route path="employees" element={<Employees />} />
            <Route path="employees/:employeeId" element={<EmployeeDetail />} />
            <Route path="reviews" element={<Reviews />} />
            <Route path="approvals" element={<Approvals />} />
            <Route path="attendance" element={<ManagerAttendance />} />
            <Route path="calendar" element={<TeamCalendar />} />
            <Route path="reports" element={<Reports />} />
            <Route path="documents" element={<ManagerDocuments />} />
            <Route path="messages" element={<ManagerMessages />} />
            <Route path="announcements" element={<ManagerAnnouncements />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="profile" element={<ManagerProfile />} />
            <Route path="settings" element={<ManagerSettings />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute requiredRole="founder" />}>
          <Route path="/founder" element={<FounderLayout />}>
            <Route index element={<FounderDashboard />} />
            <Route path="approvals" element={<FounderApprovals />} />
          </Route>
        </Route>

        {/* Catch-all to redirect back to landing */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
    </MotionConfig>
  );
}

export default App;
