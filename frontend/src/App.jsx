import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import LandingPage from './pages/LandingPage.jsx'
import LoginPage from './pages/auth/LoginPage.jsx'
import SignupPage from './pages/auth/SignupPage.jsx'
import EmployeeDashboard from './pages/employee/EmployeeDashboard.jsx'
import EmployeeAttendancePage from './pages/employee/AttendancePage.jsx'
import EmployeeLeavePage from './pages/employee/LeavePage.jsx'
import HrDashboard from './pages/hr/HrDashboard.jsx'
import HrAttendancePage from './pages/hr/AttendancePage.jsx'
import HrLeavePage from './pages/hr/LeavePage.jsx'
import PlaceholderPage from './pages/PlaceholderPage.jsx'
import { ProtectedRoute, RoleRoute } from './routes/ProtectedRoute.jsx'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<AppShell />}>
              <Route path="/employee" element={<RoleRoute role="Employee"><EmployeeDashboard /></RoleRoute>} />
              <Route path="/employee/attendance" element={<RoleRoute role="Employee"><EmployeeAttendancePage /></RoleRoute>} />
              <Route path="/employee/leave" element={<RoleRoute role="Employee"><EmployeeLeavePage /></RoleRoute>} />
              <Route path="/employee/payroll" element={<RoleRoute role="Employee"><PlaceholderPage title="Payroll" description="Your payroll records will appear here." /></RoleRoute>} />
              <Route path="/employee/profile" element={<RoleRoute role="Employee"><PlaceholderPage title="Profile" description="Your employee profile will appear here." /></RoleRoute>} />
              <Route path="/hr" element={<RoleRoute role="HR"><HrDashboard /></RoleRoute>} />
              <Route path="/hr/employees" element={<RoleRoute role="HR"><PlaceholderPage title="Employees" description="Your people directory will appear here." backTo="/hr" /></RoleRoute>} />
              <Route path="/hr/attendance" element={<RoleRoute role="HR"><HrAttendancePage /></RoleRoute>} />
              <Route path="/hr/leave" element={<RoleRoute role="HR"><HrLeavePage /></RoleRoute>} />
              <Route path="/hr/payroll" element={<RoleRoute role="HR"><PlaceholderPage title="Payroll" description="Payroll operations will appear here." backTo="/hr" /></RoleRoute>} />
              <Route path="/hr/reports" element={<RoleRoute role="HR"><PlaceholderPage title="Reports" description="Workforce reporting will appear here." backTo="/hr" /></RoleRoute>} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
