import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import LandingPage from './pages/LandingPage.jsx'
import LoginPage from './pages/auth/LoginPage.jsx'
import SignupPage from './pages/auth/SignupPage.jsx'
import EmployeeDashboard from './pages/employee/EmployeeDashboard.jsx'
import HrDashboard from './pages/hr/HrDashboard.jsx'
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
              <Route path="/employee/attendance" element={<RoleRoute role="Employee"><PlaceholderPage title="Attendance" description="Your attendance workspace will appear here." /></RoleRoute>} />
              <Route path="/employee/leave" element={<RoleRoute role="Employee"><PlaceholderPage title="Leave" description="Your leave requests and balance will appear here." /></RoleRoute>} />
              <Route path="/employee/payroll" element={<RoleRoute role="Employee"><PlaceholderPage title="Payroll" description="Your payroll records will appear here." /></RoleRoute>} />
              <Route path="/employee/profile" element={<RoleRoute role="Employee"><PlaceholderPage title="Profile" description="Your employee profile will appear here." /></RoleRoute>} />
              <Route path="/hr" element={<RoleRoute role="HR"><HrDashboard /></RoleRoute>} />
              <Route path="/hr/employees" element={<RoleRoute role="HR"><PlaceholderPage title="Employees" description="Your people directory will appear here." backTo="/hr" /></RoleRoute>} />
              <Route path="/hr/attendance" element={<RoleRoute role="HR"><PlaceholderPage title="Attendance" description="Your team attendance workspace will appear here." backTo="/hr" /></RoleRoute>} />
              <Route path="/hr/leave" element={<RoleRoute role="HR"><PlaceholderPage title="Leave" description="Leave requests and balances will appear here." backTo="/hr" /></RoleRoute>} />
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
