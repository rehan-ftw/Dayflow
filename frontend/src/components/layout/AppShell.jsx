import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  ChartNoAxesCombined,
  CircleUserRound,
  Clock3,
  LayoutDashboard,
  LogOut,
  Menu,
  Plane,
  UsersRound,
  WalletCards,
  X,
} from 'lucide-react'
import { Brand } from '../ui/Brand.jsx'
import { useAuth } from '../../context/AuthContext.jsx'

const employeeNavigation = [
  {
    label: 'Workspace',
    items: [
      { label: 'Overview', path: '/employee', icon: LayoutDashboard, end: true },
      { label: 'Attendance', path: '/employee/attendance', icon: Clock3 },
      { label: 'Leave', path: '/employee/leave', icon: Plane },
      { label: 'Payroll', path: '/employee/payroll', icon: WalletCards },
    ],
  },
  {
    label: 'Account',
    items: [{ label: 'Profile', path: '/employee/profile', icon: CircleUserRound }],
  },
]

const hrNavigation = [
  {
    label: 'Workspace',
    items: [
      { label: 'Overview', path: '/hr', icon: LayoutDashboard, end: true },
      { label: 'Attendance', path: '/hr/attendance', icon: Clock3 },
      { label: 'Leave', path: '/hr/leave', icon: Plane },
      { label: 'Payroll', path: '/hr/payroll', icon: WalletCards },
    ],
  },
  {
    label: 'People',
    items: [{ label: 'Employees', path: '/hr/employees', icon: UsersRound }],
  },
  {
    label: 'Management',
    items: [{ label: 'Reports', path: '/hr/reports', icon: ChartNoAxesCombined }],
  },
]

const pageNames = {
  employee: 'Employee workspace',
  hr: 'HR workspace',
  attendance: 'Attendance',
  leave: 'Leave',
  payroll: 'Payroll',
  profile: 'Profile',
  employees: 'Employees',
  reports: 'Reports',
}

export function AppShell() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const navigation = user?.role === 'HR' ? hrNavigation : employeeNavigation
  const currentSection = location.pathname.split('/').filter(Boolean).pop() || 'employee'
  const pageName = pageNames[currentSection] || 'Workspace'

  return (
    <div className="app-shell">
      <aside className={`app-sidebar ${menuOpen ? 'app-sidebar--open' : ''}`}>
        <div className="sidebar-top">
          <Brand compact />
          <button className="icon-button sidebar-close" type="button" onClick={() => setMenuOpen(false)} aria-label="Close navigation">
            <X size={19} />
          </button>
        </div>

        <div className="sidebar-context">
          <span className="eyebrow">Signed in as</span>
          <strong>{user?.role === 'HR' ? 'HR team' : 'Employee'}</strong>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {navigation.map((group) => (
            <div className="sidebar-group" key={group.label}>
              <span className="nav-label">{group.label}</span>
              {group.items.map(({ label, path, icon: Icon, end }) => (
                <NavLink
                  className={({ isActive }) => `sidebar-link ${isActive ? 'sidebar-link--active' : ''}`}
                  end={end}
                  key={path}
                  to={path}
                  onClick={() => setMenuOpen(false)}
                >
                  <Icon size={17} strokeWidth={1.7} />
                  <span>{label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <NavLink className="sidebar-account" to={user?.role === 'HR' ? '/hr' : '/employee'} onClick={() => setMenuOpen(false)}>
            <span className="sidebar-account-mark">{user?.email?.[0]?.toUpperCase() || 'D'}</span>
            <span>
              <strong>{user?.employeeId || 'Dayflow user'}</strong>
              <small>{user?.role === 'HR' ? 'People operations' : 'Employee account'}</small>
            </span>
          </NavLink>
          <div className="sidebar-divider" />
          <button className="sidebar-logout" type="button" onClick={logout}>
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </aside>

      {menuOpen && <button className="sidebar-scrim" type="button" onClick={() => setMenuOpen(false)} aria-label="Close navigation overlay" />}

      <div className="app-main">
        <header className="app-header">
          <button className="icon-button mobile-menu-button" type="button" onClick={() => setMenuOpen(true)} aria-label="Open navigation">
            <Menu size={20} />
          </button>
          <div>
            <span className="header-kicker">Dayflow / {user?.role}</span>
            <p className="header-title">{pageName}</p>
          </div>
          <div className="header-profile" title={user?.email}>
            <span className="avatar">{user?.email?.[0]?.toUpperCase() || 'D'}</span>
            <span className="header-profile-copy">
              <strong>{user?.employeeId || 'Dayflow user'}</strong>
              <small>{user?.email}</small>
            </span>
          </div>
        </header>
        <div className="app-content"><Outlet /></div>
      </div>
    </div>
  )
}
