import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import useAuth from './hooks/useAuth.js';

// Layout and Core wrapper blocks
import Sidebar from './components/Sidebar.jsx';
import Navbar from './components/Navbar.jsx';
import PrivateRoute from './components/PrivateRoute.jsx';
import LoadingSpinner from './components/LoadingSpinner.jsx';

// Pages
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Leads from './pages/Leads.jsx';
import Projects from './pages/Projects.jsx';
import SiteVisits from './pages/SiteVisits.jsx';
import Attendance from './pages/Attendance.jsx';
import Payroll from './pages/Payroll.jsx';
import Employees from './pages/Employees.jsx';
import Settings from './pages/Settings.jsx';

// Dynamic helper matching routes to custom navbar texts
function getHeadlineTitle(pathname) {
  switch (pathname) {
    case '/dashboard': return 'Realty Dashboard';
    case '/leads': return 'Leads Directory';
    case '/projects': return 'Veda Property Inventories';
    case '/site-visits': return 'Scheduled Realty Tours';
    case '/attendance': return 'Geofenced Attendance Hub';
    case '/payroll': return 'Payroll Ledger Balance';
    case '/employees': return 'HR Systems & Employees';
    case '/settings': return 'Super Administrator Settings';
    default: return 'Overview';
  }
}

function WorkspaceLayout({ children }) {
  const location = useLocation();
  const title = getHeadlineTitle(location.pathname);

  return (
    <div id="realty-matrix-viewport" class="flex flex-col md:flex-row min-h-screen bg-[#F8F6F3]">
      {/* Dynamic Navigation sidebar on Left */}
      <Sidebar />

      {/* Main viewport segment on Right */}
      <div id="realty-content-viewport" class="flex-1 flex flex-col min-w-0 max-h-screen">
        {/* Dynamic Header navbar */}
        <Navbar title={title} />
        
        {/* Inner page container */}
        <main id="inner-view-container" class="flex-1 p-6 md:p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  const { loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <Routes>
      {/* Public Login Route */}
      <Route path="/login" element={<Login />} />

      {/* Secured Operations Routes */}
      <Route 
        path="/dashboard" 
        element={
          <PrivateRoute>
            <WorkspaceLayout>
              <Dashboard />
            </WorkspaceLayout>
          </PrivateRoute>
        } 
      />

      <Route 
        path="/leads" 
        element={
          <PrivateRoute>
            <WorkspaceLayout>
              <Leads />
            </WorkspaceLayout>
          </PrivateRoute>
        } 
      />

      <Route 
        path="/projects" 
        element={
          <PrivateRoute>
            <WorkspaceLayout>
              <Projects />
            </WorkspaceLayout>
          </PrivateRoute>
        } 
      />

      <Route 
        path="/site-visits" 
        element={
          <PrivateRoute>
            <WorkspaceLayout>
              <SiteVisits />
            </WorkspaceLayout>
          </PrivateRoute>
        } 
      />

      <Route 
        path="/attendance" 
        element={
          <PrivateRoute>
            <WorkspaceLayout>
              <Attendance />
            </WorkspaceLayout>
          </PrivateRoute>
        } 
      />

      {/* Payroll calculations (HR and Admins only) */}
      <Route 
        path="/payroll" 
        element={
          <PrivateRoute roles={['Super Admin', 'Admin', 'HR']}>
            <WorkspaceLayout>
              <Payroll />
            </WorkspaceLayout>
          </PrivateRoute>
        } 
      />

      {/* Employees list and applications reviewer (Super Admin, Admins, HR managers) */}
      <Route 
        path="/employees" 
        element={
          <PrivateRoute roles={['Super Admin', 'Admin', 'HR', 'Manager']}>
            <WorkspaceLayout>
              <Employees />
            </WorkspaceLayout>
          </PrivateRoute>
        } 
      />

      {/* Settings (Super Admin only check) */}
      <Route 
        path="/settings" 
        element={
          <PrivateRoute roles={['Super Admin']}>
            <WorkspaceLayout>
              <Settings />
            </WorkspaceLayout>
          </PrivateRoute>
        } 
      />

      {/* Fallback Catch */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
