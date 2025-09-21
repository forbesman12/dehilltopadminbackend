/**
 * Main App Component
 * Updated with modern admin layout and comprehensive routing
 * Integrates with new API service and enhanced authentication
 */

import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/Authcontext';
import { ThemeProvider } from './context/ThemeContext';

// Layout Components
import AdminLayout from './components/layout/AdminLayout';

// Page Components
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Bookings from './pages/Bookings';
import CalendarPage from './pages/Calendar';
import UserManagement from './pages/UserManagement';
import Settings from './pages/Settings';

// Common Components
import LoadingSpinner from './components/common/LoadingSpinner';
import ErrorBoundary from './components/common/ErrorBoundary';

/**
 * Protected Route Component
 * Handles authentication and role-based access control
 */
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading, isAuthenticated, hasRole } = useContext(AuthContext);
  
  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        height: '100vh',
        backgroundColor: '#f8fafc'
      }}>
        <LoadingSpinner 
          message="Checking authentication..." 
          size="large"
        />
      </div>
    );
  }
  
  // Redirect to login if not authenticated
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  
  // Check role-based access
  if (allowedRoles && !hasRole(allowedRoles)) {
    return <Navigate to="/dashboard" replace />;
  }
  
  return children;
};

/**
 * Public Route Component
 * Redirects authenticated users away from public pages
 */
const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useContext(AuthContext);
  
  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        height: '100vh',
        backgroundColor: '#f8fafc'
      }}>
        <LoadingSpinner 
          message="Loading..." 
          size="large"
        />
      </div>
    );
  }
  
  // Redirect authenticated users to dashboard
  if (isAuthenticated()) {
    return <Navigate to="/dashboard" replace />;
  }
  
  return children;
};

/**
 * Main App Component
 */
function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <Router>
        <Routes>
          {/* Public Routes */}
          <Route 
            path="/login" 
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            } 
          />
          
          {/* Protected Admin Routes */}
          <Route
            path="/*"
            element={
              <ProtectedRoute allowedRoles={['admin', 'staff']}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            {/* Dashboard - Accessible to all authenticated users */}
            <Route 
              path="dashboard" 
              element={<Dashboard />} 
            />
            
            {/* Bookings - Accessible to admin and staff */}
            <Route 
              path="bookings" 
              element={<Bookings />} 
            />
            
            {/* Calendar - Accessible to admin and staff */}
            <Route 
              path="calendar" 
              element={<CalendarPage />} 
            />
            
            {/* User Management - Admin only */}
            <Route
              path="users"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <UserManagement />
                </ProtectedRoute>
              }
            />
            
            {/* Settings - Admin only */}
            <Route
              path="settings"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <Settings />
                </ProtectedRoute>
              }
            />
            
            {/* Default route - redirect to dashboard */}
            <Route path="" element={<Navigate to="dashboard" replace />} />
          </Route>
          
          {/* Root redirect */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          
          {/* Catch all route - redirect to dashboard */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
          </Router>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
