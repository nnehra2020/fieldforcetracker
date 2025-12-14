import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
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
import Profile from './pages/Profile.jsx'
import CustomerDetail from './pages/CustomerDetail.jsx'

import { useSupabase } from './context/SupabaseContext.jsx'

// Protected Route Component
function ProtectedRoute({ children, adminOnly = false }) {
  const { user } = useSupabase();
  
  if (adminOnly && user?.role !== 'admin') {
    return <Navigate to="/employee-dashboard" replace />;
  }
  
  return children;
}

// Role-based Dashboard Redirect
function DashboardRedirect() {
  const { user } = useSupabase();
  
  if (user?.role === 'admin') {
    return <Navigate to="/admin-home" replace />;
  } else {
    return <Navigate to="/employee-dashboard" replace />;
  }
}

function App() {
  const { isAuthenticated, loading, user } = useSupabase();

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

  if (!isAuthenticated) {
    return <Login />;
  }

  return (
    <div className="App">
      <Routes>
        <Route path="/" element={<DashboardRedirect />} />
        <Route path="/overview" element={<Landing />} />
        <Route path="/dashboard" element={<DashboardRedirect />} />
        <Route path="/admin-home" element={
          <ProtectedRoute adminOnly={true}>
            <AdminLanding />
          </ProtectedRoute>
        } />
        <Route path="/home" element={<Home />} />
        <Route path="/employee-dashboard" element={<EmployeeDashboard />} />
        <Route path="/admin-dashboard" element={
          <ProtectedRoute adminOnly={true}>
            <AdminDashboard />
          </ProtectedRoute>
        } />
        <Route path="/customers" element={<Customers />} />
        <Route path="/my-visits" element={<MyVisits />} />
        <Route path="/new-visit" element={<EnhancedNewVisit />} />
        <Route path="/add-client" element={<AddClient />} />
        <Route path="/visit/:id" element={<VisitDetails />} />
        <Route path="/employee-detail" element={
          <ProtectedRoute adminOnly={true}>
            <EmployeeDetail />
          </ProtectedRoute>
        } />
        <Route path="/profile" element={<Profile />} />
        <Route path="/customer/:id" element={<CustomerDetail />} />
      </Routes>
    </div>
  )
}

export default App
