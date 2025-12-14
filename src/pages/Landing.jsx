import React from 'react';
import { Link } from 'react-router-dom';
import { GlassCard } from "@/components/ui/glass-card.jsx";
import { EnhancedButton } from "@/components/ui/enhanced-button.jsx";
import { StatusBadge } from "@/components/ui/status-badge.jsx";
import { MapPin, Users, Building2, Clock, CheckCircle2, ArrowRight, Zap, Shield, Smartphone, Plus } from "lucide-react";
import Header from "@/components/Header.jsx";
import { useSupabase } from '../context/SupabaseContext.jsx';

export default function Landing() {
  const { user } = useSupabase();
  
  return (
    <div className="min-h-screen bg-white">
      <Header />
      
      {/* Hero Section */}
      <div className="relative">
        <div className="max-w-7xl mx-auto px-6 py-20">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-2xl mb-8">
              <MapPin className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-5xl font-bold text-gray-900 mb-6">
              AutoRobotics <span className="text-blue-600">Field Tracker</span>
            </h1>
            <p className="text-xl text-gray-600 mb-12 max-w-3xl mx-auto">
              Enterprise-grade field operations management with AI-powered location verification and real-time team monitoring
            </p>
            
            {/* Feature Pills */}
            <div className="flex flex-wrap justify-center gap-3 mb-16">
              <span className="px-4 py-2 bg-green-50 text-green-700 rounded-full text-sm font-medium border border-green-200">
                ✓ 100% Fraud Prevention
              </span>
              <span className="px-4 py-2 bg-blue-50 text-blue-700 rounded-full text-sm font-medium border border-blue-200">
                ⚡ Real-time Tracking
              </span>
              <span className="px-4 py-2 bg-purple-50 text-purple-700 rounded-full text-sm font-medium border border-purple-200">
                📱 Mobile-First Design
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="max-w-7xl mx-auto px-6 pb-20">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {/* Employee Dashboard - Only for non-admin users */}
          {user?.role !== 'admin' && (
            <Link to="/employee-dashboard" className="group">
              <div className="bg-white border border-gray-200 rounded-2xl p-8 hover:shadow-lg transition-all duration-300 hover:border-emerald-300">
                <div className="text-center">
                  <div className="w-14 h-14 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-emerald-200 transition-colors">
                    <CheckCircle2 className="w-7 h-7 text-emerald-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">Sales Executive</h3>
                  <p className="text-gray-600 mb-6">Check-in, log visits, track activities with GPS verification</p>
                  <div className="flex flex-wrap justify-center gap-2 mb-6">
                    <span className="px-3 py-1 bg-emerald-50 text-emerald-700 rounded-lg text-sm">Attendance</span>
                    <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-lg text-sm">Visits</span>
                    <span className="px-3 py-1 bg-purple-50 text-purple-700 rounded-lg text-sm">GPS</span>
                  </div>
                  <div className="flex items-center justify-center text-emerald-600 group-hover:text-emerald-700">
                    <span className="text-sm font-medium mr-2">Open Portal</span>
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </div>
            </Link>
          )}

          {/* Admin Dashboard - Only for admin users */}
          {user?.role === 'admin' && (
            <Link to="/admin-dashboard" className="group">
              <div className="bg-white border border-gray-200 rounded-2xl p-8 hover:shadow-lg transition-all duration-300 hover:border-blue-300">
                <div className="text-center">
                  <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-blue-200 transition-colors">
                    <Users className="w-7 h-7 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">Admin Dashboard</h3>
                  <p className="text-gray-600 mb-6">Monitor team performance, detect fraud, view analytics</p>
                  <div className="flex flex-wrap justify-center gap-2 mb-6">
                    <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-lg text-sm">Team View</span>
                    <span className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-lg text-sm">Reports</span>
                    <span className="px-3 py-1 bg-purple-50 text-purple-700 rounded-lg text-sm">Analytics</span>
                  </div>
                  <div className="flex items-center justify-center text-blue-600 group-hover:text-blue-700">
                    <span className="text-sm font-medium mr-2">Open Dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </div>
            </Link>
          )}

          {/* Customers */}
          <Link to="/customers" className="group">
            <div className="bg-white border border-gray-200 rounded-2xl p-8 hover:shadow-lg transition-all duration-300 hover:border-purple-300">
              <div className="text-center">
                <div className="w-14 h-14 bg-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-purple-200 transition-colors">
                  <Building2 className="w-7 h-7 text-purple-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Automotive Clients</h3>
                <p className="text-gray-600 mb-6">Manufacturing plants, assembly units, R&D centers</p>
                <div className="flex flex-wrap justify-center gap-2 mb-6">
                  <span className="px-3 py-1 bg-purple-50 text-purple-700 rounded-lg text-sm">Contacts</span>
                  <span className="px-3 py-1 bg-pink-50 text-pink-700 rounded-lg text-sm">Locations</span>
                </div>
                <div className="flex items-center justify-center text-purple-600 group-hover:text-purple-700">
                  <span className="text-sm font-medium mr-2">View Clients</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          </Link>

          {/* Visit History - Only for non-admin users */}
          {user?.role !== 'admin' && (
            <Link to="/my-visits" className="group">
              <div className="bg-white border border-gray-200 rounded-2xl p-8 hover:shadow-lg transition-all duration-300 hover:border-orange-300">
                <div className="text-center">
                  <div className="w-14 h-14 bg-orange-100 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-orange-200 transition-colors">
                    <Clock className="w-7 h-7 text-orange-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">Visit History</h3>
                  <p className="text-gray-600 mb-6">Review past visits, track progress, analyze patterns</p>
                  <div className="flex flex-wrap justify-center gap-2 mb-6">
                    <span className="px-3 py-1 bg-orange-50 text-orange-700 rounded-lg text-sm">Timeline</span>
                    <span className="px-3 py-1 bg-red-50 text-red-700 rounded-lg text-sm">Analytics</span>
                  </div>
                  <div className="flex items-center justify-center text-orange-600 group-hover:text-orange-700">
                    <span className="text-sm font-medium mr-2">View History</span>
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </div>
            </Link>
          )}

          {/* Add Client - Only for non-admin users */}
          {user?.role !== 'admin' && (
            <Link to="/add-client" className="group">
              <div className="bg-white border border-gray-200 rounded-2xl p-8 hover:shadow-lg transition-all duration-300 hover:border-green-300">
                <div className="text-center">
                  <div className="w-14 h-14 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-green-200 transition-colors">
                    <Plus className="w-7 h-7 text-green-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">Add New Client</h3>
                  <p className="text-gray-600 mb-6">Register new automotive clients with location details</p>
                  <div className="flex flex-wrap justify-center gap-2 mb-6">
                    <span className="px-3 py-1 bg-green-50 text-green-700 rounded-lg text-sm">GPS Location</span>
                    <span className="px-3 py-1 bg-emerald-50 text-emerald-700 rounded-lg text-sm">Contact Info</span>
                  </div>
                  <div className="flex items-center justify-center text-green-600 group-hover:text-green-700">
                    <span className="text-sm font-medium mr-2">Add Client</span>
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </div>
            </Link>
          )}

        </div>
        
        {/* Primary CTA */}
        <div className="text-center mt-12">
          {user?.role === 'admin' ? (
            <Link to="/admin-dashboard">
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-colors shadow-lg hover:shadow-xl">
                <Users className="w-5 h-5 inline mr-2" />
                Open Admin Dashboard
              </button>
            </Link>
          ) : (
            <Link to="/new-visit">
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-colors shadow-lg hover:shadow-xl">
                <MapPin className="w-5 h-5 inline mr-2" />
                Log New Visit
              </button>
            </Link>
          )}
        </div>
      </div>
      
      {/* Floating Action Button */}
      {user?.role !== 'admin' && (
        <Link to="/new-visit">
          <div className="fixed bottom-6 right-6 w-14 h-14 rounded-full shadow-lg z-50 flex items-center justify-center text-white bg-blue-600 hover:bg-blue-700 transition-all duration-200 hover:scale-105">
            <MapPin className="w-6 h-6" />
          </div>
        </Link>
      )}
      
      {/* Footer */}
      <footer className="bg-gray-50 border-t border-gray-200 py-12">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-gray-600 mb-4">Enterprise field team tracking for automotive industry</p>
          <div className="flex justify-center gap-8 text-sm text-gray-500">
            <span>Real-time GPS Tracking</span>
            <span>•</span>
            <span>AI Fraud Detection</span>
            <span>•</span>
            <span>Mobile-First Design</span>
          </div>
        </div>
      </footer>
    </div>
  );
}