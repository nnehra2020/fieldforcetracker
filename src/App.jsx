import React from 'react'
import { Routes, Route, Navigate, BrowserRouter } from 'react-router-dom'
import Login from './pages/Login.jsx'
import Landing from './pages/Landing.jsx'
import Home from './pages/Home.jsx'
import EmployeeDashboard from './pages/EmployeeDashboard.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import AdminLanding from './pages/AdminLanding.jsx'
import Customers from './pages/Customers.jsx'
import MyVisits from './pages/MyVisits.jsx'
import EnhancedNewVisit from './pages/EnhancedNewVisit.jsx'
import AddClient from './pages/AddClient.jsx'
import VisitDetails from './pages/VisitDetails.jsx'
import EmployeeDetail from './pages/EmployeeDetail.jsx'
import EmployeeManagement from './pages/EmployeeManagement.jsx'

import Profile from './pages/Profile.jsx'
import CustomerDetail from './pages/CustomerDetail.jsx'
import PageTransition from './components/PageTransition.jsx'

import { useSupabase } from './context/SupabaseContext.jsx'

// Error Boundary Component
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
          <div className="text-center">
            <p className="text-red-600">Something went wrong. Please refresh the page.</p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// Protected Route Component
function ProtectedRoute({ children, adminOnly = false }) {
  const { user, error, isAuthenticated } = useSupabase();
  
  if (error) {
    return <Navigate to="/login" replace />;
  }
  
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }
  
  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/employee-dashboard" replace />;
  }
  
  return children;
}

// Role-based Dashboard Redirect
function DashboardRedirect() {
  const { user, error } = useSupabase();
  
  if (error) {
    return <Navigate to="/login" replace />;
  }
  
  if (user?.role === 'admin') {
    return <Navigate to="/admin-home" replace />;
  } else {
    return <Navigate to="/employee-dashboard" replace />;
  }
}

function App() {
  const { isAuthenticated, loading, user, error } = useSupabase();

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <p className="text-red-600">Authentication error. Please refresh.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="w-10 h-10 animate-spin text-slate-400 mx-auto mb-4">⟳</div>
          <p className="text-slate-500">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter basename="/fieldforcetracker">
      <div className="App">
        <PageTransition>
          <ErrorBoundary>
            <Routes>
              <Route path="/" element={isAuthenticated ? <DashboardRedirect /> : <Navigate to="/login" replace />} />
              <Route path="/overview" element={<Landing />} />
              <Route path="/dashboard" element={<DashboardRedirect />} />
              <Route path="/admin-home" element={
                <ProtectedRoute adminOnly={true}>
                  <AdminLanding />
                </ProtectedRoute>
              } />
              <Route path="/home" element={<Home />} />
              <Route path="/employee-dashboard" element={
                <ProtectedRoute>
                  <EmployeeDashboard />
                </ProtectedRoute>
              } />
              <Route path="/team-dashboard" element={
                <ProtectedRoute adminOnly={true}>
                  <AdminDashboard />
                </ProtectedRoute>
              } />
              <Route path="/customers" element={
                <ProtectedRoute>
                  <Customers />
                </ProtectedRoute>
              } />
              <Route path="/my-visits" element={
                <ProtectedRoute>
                  <MyVisits />
                </ProtectedRoute>
              } />
              <Route path="/new-visit" element={
                <ProtectedRoute>
                  <EnhancedNewVisit />
                </ProtectedRoute>
              } />
              <Route path="/add-client" element={
                <ProtectedRoute>
                  <AddClient />
                </ProtectedRoute>
              } />
              <Route path="/visit/:id" element={
                <ProtectedRoute>
                  <VisitDetails />
                </ProtectedRoute>
              } />
              <Route path="/employee-detail" element={
                <ProtectedRoute adminOnly={true}>
                  <EmployeeDetail />
                </ProtectedRoute>
              } />
              <Route path="/employee-management" element={
                <ProtectedRoute adminOnly={true}>
                  <EmployeeManagement />
                </ProtectedRoute>
              } />
              <Route path="/login" element={<Login />} />
              <Route path="/profile" element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              } />
              <Route path="/customer/:id" element={
                <ProtectedRoute>
                  <CustomerDetail />
                </ProtectedRoute>
              } />
            </Routes>
          </ErrorBoundary>
        </PageTransition>
      </div>
    </BrowserRouter>
  )
}

export default App
