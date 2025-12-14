import React from 'react';
import { Navigate } from 'react-router-dom';
import { useSupabase } from '../context/SupabaseContext.jsx';
import { Loader2 } from "lucide-react";

export default function Home() {
  const { user, loading } = useSupabase();

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin text-slate-400 mx-auto" />
          <p className="text-slate-500 mt-4">Loading...</p>
        </div>
      </div>
    );
  }

  if (user.role === 'admin') {
    return <Navigate to="/admin-dashboard" replace />;
  }
  
  return <Navigate to="/" replace />;
}