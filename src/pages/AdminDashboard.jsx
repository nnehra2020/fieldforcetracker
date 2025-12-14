import React, { useState, useEffect } from 'react';
import { useSupabase } from '../context/SupabaseContext.jsx';
import { Users, MapPin, Building2, Clock, AlertTriangle, CheckCircle2, TrendingUp, Calendar, UserCheck, UserX, Shield, Eye, Activity, Home } from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import LocationVerification from "@/components/LocationVerification.jsx";

export default function AdminDashboard() {
  const { getAllVisits, getAllUsers } = useSupabase();
  const navigate = useNavigate();
  const [visits, setVisits] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(true);
  const [alertsView, setAlertsView] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  
  useEffect(() => {
    loadData();
  }, [selectedDate]);
  
  const loadData = async () => {
    setLoading(true);
    try {
      const visitsData = await getAllVisits(selectedDate);
      const usersData = await getAllUsers();
      setVisits(visitsData || []);
      setTeamMembers(usersData || []);
    } catch (error) {
      console.error('Error loading admin data:', error);
      setVisits([]);
      setTeamMembers([]);
    } finally {
      setLoading(false);
    }
  };

  const todayVisits = visits;
  
  const getDistanceMeters = (visit) => {
    if (!visit.visit_latitude || !visit.customers?.latitude) return null;
    const R = 6371e3;
    const φ1 = visit.visit_latitude * Math.PI/180;
    const φ2 = visit.customers.latitude * Math.PI/180;
    const Δφ = (visit.customers.latitude-visit.visit_latitude) * Math.PI/180;
    const Δλ = (visit.customers.longitude-visit.visit_longitude) * Math.PI/180;

    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return Math.round(R * c);
  };

  const getLocationStatus = (visit) => {
    const distance = getDistanceMeters(visit);
    if (distance == null) return 'unknown';
    if (distance <= 200) return 'verified';
    if (visit.geofence_override_reason) return 'override';
    if (distance > 2000) return 'suspicious';
    return 'warning';
  };

  const verifiedVisits = todayVisits.filter(v => getLocationStatus(v) === 'verified').length;
  const suspiciousVisits = todayVisits.filter(v => getLocationStatus(v) === 'suspicious').length;
  const activeEmployees = teamMembers.length;
  const totalOrderValue = todayVisits.reduce((sum, v) => sum + (Number(v.order_value) || 0), 0);

  const getMemberStatus = (email) => {
    const memberVisits = todayVisits.filter(v => v.users?.email === email);
    const suspiciousCount = memberVisits.filter(v => getLocationStatus(v) === 'suspicious').length;
    if (suspiciousCount > 0) return 'suspicious';
    if (memberVisits.length > 0) return 'active';
    return 'idle';
  };

  const filteredTeam = teamMembers
    .filter(member => member.role !== 'admin')
    .filter(member => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return true;
    return (member.name || '').toLowerCase().includes(term) || (member.email || '').toLowerCase().includes(term);
  });

  const filteredVisits = todayVisits.filter(visit => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return true;
    const employeeName = visit.users?.name || '';
    const employeeEmail = visit.users?.email || '';
    const customerName = visit.customers?.name || '';
    return employeeName.toLowerCase().includes(term) ||
           employeeEmail.toLowerCase().includes(term) ||
           customerName.toLowerCase().includes(term);
  });

  const todayLabel = format(new Date(selectedDate), 'EEEE, d MMM yyyy');

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-12">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <button
                  className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-white/10 text-white border border-white/20 hover:bg-white/20"
                  onClick={() => navigate('/admin-home')}
                >
                  <Home className="w-4 h-4" />
                </button>
                <h1 className="text-3xl font-semibold text-white leading-tight">Team Monitoring & Verification</h1>
              </div>
              <p className="text-sm text-white/80">{todayLabel}</p>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <input
                type="search"
                placeholder="Search employee or customer"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="px-4 py-2 rounded-lg text-sm border border-white/20 bg-white/10 text-white placeholder:text-white/70 focus:outline-none focus:ring-2 focus:ring-white/50"
              />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="px-4 py-2 rounded-lg text-sm border border-white/20 bg-white/10 text-white focus:outline-none focus:ring-2 focus:ring-white/50"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 -mt-10 pb-10 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          <div className="bg-white rounded-2xl shadow-md p-6 border border-slate-100">
            <div className="flex items-center">
              <div className="p-3 bg-blue-50 rounded-xl">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-slate-600">Team Members</p>
                <p className="text-2xl font-bold text-slate-900">{activeEmployees}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-md p-6 border border-slate-100">
            <div className="flex items-center">
              <div className="p-3 bg-indigo-50 rounded-xl">
                <TrendingUp className="w-6 h-6 text-indigo-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-slate-600">Order Value</p>
                <p className="text-2xl font-bold text-slate-900">₹{totalOrderValue.toLocaleString('en-IN')}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-2xl shadow-md p-6 border border-slate-100">
            <div className="flex items-center">
              <div className="p-3 bg-purple-50 rounded-xl">
                <MapPin className="w-6 h-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-slate-600">Total Visits</p>
                <p className="text-2xl font-bold text-slate-900">{todayVisits.length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-2xl shadow-md p-6 border border-slate-100">
            <div className="flex items-center">
              <div className="p-3 bg-green-50 rounded-xl">
                <CheckCircle2 className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-slate-600">Verified</p>
                <p className="text-2xl font-bold text-slate-900">{verifiedVisits}</p>
              </div>
            </div>
          </div>
          
          <div className={`bg-white rounded-2xl shadow-md p-6 border ${
            suspiciousVisits > 0 
              ? 'border-red-200 bg-red-50' 
              : 'border-slate-100'
          }`}>
            <div className="flex items-center">
              <div className={`p-3 rounded-xl ${
                suspiciousVisits > 0 ? 'bg-red-100' : 'bg-gray-50'
              }`}>
                <AlertTriangle className={`w-6 h-6 ${
                  suspiciousVisits > 0 ? 'text-red-600' : 'text-gray-400'
                }`} />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-slate-600">Security Alerts</p>
                <p className={`text-2xl font-bold ${
                  suspiciousVisits > 0 ? 'text-red-600 animate-pulse' : 'text-slate-900'
                }`}>{suspiciousVisits}</p>
              </div>
            </div>
          </div>
        </div>


        
        {/* Security Alert Banner */}
        {suspiciousVisits > 0 && (
          <div className="mb-6">
            <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <AlertTriangle className="w-5 h-5 text-red-400 mr-3" />
                  <div>
                    <h3 className="text-sm font-medium text-red-800">Security Alert</h3>
                    <p className="text-sm text-red-700">{suspiciousVisits} suspicious location(s) detected</p>
                  </div>
                </div>
                <button 
                  onClick={() => setAlertsView('suspicious')}
                  className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors text-sm font-medium"
                >
                  Review Alerts
                </button>
              </div>
            </div>
          </div>
        )}
        
        {/* Team Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-md border border-slate-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Team Activity</h3>
            <div className="space-y-4">
              {filteredTeam.map(employee => {
                const employeeVisits = todayVisits.filter(v => v.users?.email === employee.email);
                const suspiciousCount = employeeVisits.filter(v => getLocationStatus(v) === 'suspicious').length;
                const status = getMemberStatus(employee.email);
                const latestVisitDistance = employeeVisits.length > 0 ? getDistanceMeters(employeeVisits[0]) : null;
                
                return (
                  <div key={employee.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                    <div className="flex items-center">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-medium relative ${
                        status === 'active' ? 'bg-green-500' :
                        status === 'suspicious' ? 'bg-red-500' : 'bg-gray-400'
                      }`}>
                        {employee.name?.[0] || employee.email?.[0] || 'U'}
                        {status === 'active' && (
                          <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full border-2 border-white" />
                        )}
                      </div>
                      <div className="ml-3">
                        <p className="font-medium text-gray-900">{employee.name}</p>
                        <p className="text-sm text-gray-500">{employee.territory || 'General'}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-center">
                        <p className="text-lg font-bold text-gray-900">{employeeVisits.length}</p>
                        <p className="text-xs text-gray-500">Visits</p>
                      </div>
                      {latestVisitDistance != null && (
                        <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium">
                          {(latestVisitDistance/1000).toFixed(2)} km
                        </span>
                      )}
                      {suspiciousCount > 0 && (
                        <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium">
                          {suspiciousCount} Alert{suspiciousCount > 1 ? 's' : ''}
                        </span>
                      )}
                      <button
                        onClick={() => navigate('/employee-detail')}
                        className="text-xs font-medium text-blue-600 hover:text-blue-700 underline"
                      >
                        View
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          
          <div className="bg-white rounded-2xl p-6 shadow-md border border-slate-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Today's Summary</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Total Check-ins</span>
                <span className="font-semibold text-gray-900">{teamMembers.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Visits Completed</span>
                <span className="font-semibold text-gray-900">{todayVisits.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Verified Locations</span>
                <span className="font-semibold text-green-600">{verifiedVisits}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Security Alerts</span>
                <span className="font-semibold text-red-600">{suspiciousVisits}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Order Value</span>
                <span className="font-semibold text-indigo-700">₹{totalOrderValue.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-2xl shadow-md border border-slate-100">
          <div className="p-6 border-b border-slate-100">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
              <select 
                value={alertsView} 
                onChange={(e) => setAlertsView(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Visits</option>
                <option value="suspicious">Suspicious Only</option>
                <option value="verified">Verified Only</option>
              </select>
            </div>
          </div>

          <div className="p-6">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : todayVisits.length === 0 ? (
              <div className="text-center py-12">
                <MapPin className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="font-medium text-gray-900 mb-2">No activity today</h3>
                <p className="text-gray-500">Visit reports will appear here as your team logs activities</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredVisits
                  .filter(visit => {
                    if (alertsView === 'suspicious') return getLocationStatus(visit) === 'suspicious';
                    if (alertsView === 'verified') return getLocationStatus(visit) === 'verified';
                    return true;
                  })
                  .map(visit => {
                  const status = getLocationStatus(visit);
                  const employee = teamMembers.find(e => e.email === visit.users?.email) || visit.users || null;
                  const distance = getDistanceMeters(visit);
                  
                  return (
                    <div key={visit.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                      <div className="flex items-center">
                        <div className="w-10 h-10 rounded-full bg-gray-400 flex items-center justify-center text-white font-medium mr-3">
                          {(employee?.name || employee?.email || 'U')?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">{visit.customers?.name || 'Unknown Customer'}</h4>
                          <p className="text-sm text-gray-500">
                            {employee?.name || employee?.email || 'Unknown Employee'} • {format(new Date(visit.created_at), 'dd MMM yyyy, hh:mm a')}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          status === 'verified' ? 'bg-green-100 text-green-700' :
                          status === 'suspicious' ? 'bg-red-100 text-red-700' :
                          status === 'override' ? 'bg-amber-100 text-amber-700' : 'bg-yellow-100 text-yellow-700'
                        }`}>
                          {status === 'verified' ? 'Verified' :
                           status === 'suspicious' ? 'Alert' :
                           status === 'override' ? 'Override' : 'Pending'}
                        </span>
                        {visit.geofence_override_reason && (
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
                            Override
                          </span>
                        )}
                        {distance != null && (
                          <span className="ml-1 text-xs text-gray-600">
                            {distance >= 1000 ? `${(distance/1000).toFixed(2)} km` : `${distance} m`}
                          </span>
                        )}
                        {visit.order_value && (
                          <span className="ml-1 text-xs text-indigo-700 bg-indigo-50 px-2 py-1 rounded-full">
                            ₹{Number(visit.order_value).toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
