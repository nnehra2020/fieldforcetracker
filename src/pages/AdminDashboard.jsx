import React, { useState, useEffect } from 'react';
import { useSupabase } from '../context/SupabaseContext.jsx';
import { supabase } from '../lib/supabase.js';
import { Users, MapPin, Building2, Clock, AlertTriangle, CheckCircle2, TrendingUp, Calendar, Home, Search } from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import { Card } from "@/components/ui/card.jsx";
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import LogoutButton from "@/components/LogoutButton.jsx";
import { formatDateTime } from '../utils/dateUtils.js';
import VisitDetailsModal from '@/components/VisitDetailsModal.jsx';

// Distance thresholds for location verification
const DISTANCE_THRESHOLDS = {
  VERIFIED: 200, // meters
  SUSPICIOUS: 2000 // meters
};

// Calculate distance between two coordinates using Haversine formula
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  if (!lat1 || !lon1 || !lat2 || !lon2) return null;
  const R = 6371e3; // Earth's radius in meters
  const φ1 = lat1 * Math.PI/180;
  const φ2 = lat2 * Math.PI/180;
  const Δφ = (lat2 - lat1) * Math.PI/180;
  const Δλ = (lon2 - lon1) * Math.PI/180;
  const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ/2) * Math.sin(Δλ/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return Math.round(R * c);
};

export default function AdminDashboard() {
  const { getAllVisits, getAllUsers } = useSupabase();
  const navigate = useNavigate();
  const [visits, setVisits] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [loading, setLoading] = useState(true);
  const [alertsView, setAlertsView] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedVisit, setSelectedVisit] = useState(null);
  const [showVisitModal, setShowVisitModal] = useState(false);

  
  useEffect(() => {
    loadData();
  }, [selectedDate]);
  
  const loadData = async () => {
    setLoading(true);
    try {
      const visitsData = await getAllVisits(selectedDate);
      const usersData = await getAllUsers();
      const attendanceData = await getAttendanceForDate(selectedDate);
      setVisits(visitsData || []);
      setTeamMembers(usersData || []);
      setAttendance(attendanceData || []);
    } catch (error) {
      console.error('Error loading admin data:', error);
      setVisits([]);
      setTeamMembers([]);
      setAttendance([]);
    } finally {
      setLoading(false);
    }
  };

  const getAttendanceForDate = async (date) => {
    try {
      const { data } = await supabase
        .from('attendance')
        .select('*')
        .eq('date', date);
      return data || [];
    } catch (error) {
      console.error('Error loading attendance:', error);
      return [];
    }
  };

  const todayVisits = visits;
  
  const getDistanceMeters = (visit) => {
    return calculateDistance(
      visit.visit_latitude,
      visit.visit_longitude,
      visit.customers?.latitude,
      visit.customers?.longitude
    );
  };

  const getLocationStatus = (visit) => {
    const distance = getDistanceMeters(visit);
    if (distance == null) return 'unknown';
    if (distance <= DISTANCE_THRESHOLDS.VERIFIED) return 'verified';
    if (visit.geofence_override_reason) return 'override';
    if (distance > DISTANCE_THRESHOLDS.SUSPICIOUS) return 'suspicious';
    return 'warning';
  };

  const verifiedVisits = todayVisits.filter(v => getLocationStatus(v) === 'verified').length;
  const suspiciousVisits = todayVisits.filter(v => getLocationStatus(v) === 'suspicious').length;
  const resolvedVisits = todayVisits.filter(v => getLocationStatus(v) === 'override').length;
  const totalCheckIns = attendance.length;
  const activeEmployees = teamMembers.filter(m => m.role !== 'admin').length;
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

  const todayLabel = format(new Date(selectedDate + 'T00:00:00'), 'EEEE, d MMM yyyy');

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Users className="w-8 h-8 text-blue-600 animate-pulse" />
          </div>
          <h2 className="text-xl font-semibold text-slate-900 mb-2">Loading Team Dashboard</h2>
          <p className="text-slate-500 mb-6">Gathering team activity data...</p>
          <div className="flex items-center justify-center gap-1">
            <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
            <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
            <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-16">
          <div className="flex items-center gap-3 mb-6">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => navigate('/admin-home')}
              className="text-white hover:bg-white/10 transition-colors duration-200"
            >
              <Home className="w-4 h-4" />
            </Button>
            <div className="flex-1">
              <h1 className="text-2xl font-semibold text-white">Team Dashboard</h1>
              <div className="flex items-center gap-4 mt-1">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-white/70" />
                  <span className="text-sm text-white/70">{format(new Date(selectedDate + 'T00:00:00'), 'EEEE, d MMM yyyy')}</span>
                </div>
                {selectedDate !== format(new Date(), 'yyyy-MM-dd') && (
                  <span className="px-2 py-1 bg-amber-500/20 text-amber-200 rounded-lg text-xs font-medium">
                    Historical View
                  </span>
                )}
              </div>
            </div>
            <LogoutButton 
              variant="outline" 
              size="sm" 
              className="border-white/30 text-white hover:bg-white/10"
            />
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-white/50" />
              <input
                type="search"
                placeholder="Search team members or customers..."
                className="w-full h-10 pl-10 pr-4 rounded-lg border border-white/30 bg-white/10 text-white placeholder-white/50 text-sm focus:outline-none focus:ring-2 focus:ring-white/30 transition-all duration-200"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={selectedDate}
                max={format(new Date(), 'yyyy-MM-dd')}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="h-10 px-3 rounded-lg border border-white/30 bg-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-white/30 transition-all duration-200"
              />
              {selectedDate !== format(new Date(), 'yyyy-MM-dd') && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedDate(format(new Date(), 'yyyy-MM-dd'))}
                  className="border-white/30 text-white hover:bg-white/10 transition-colors duration-200"
                >
                  Today
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 -mt-12 pb-12 space-y-8">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 animate-fade-in">
          <Card className="bg-white/80 backdrop-blur-sm p-4 shadow-lg border border-slate-200/50 rounded-2xl hover:shadow-xl transition-all duration-300">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-slate-600 font-medium">Team Members</p>
                <p className="text-2xl font-bold text-slate-900">{activeEmployees}</p>
              </div>
            </div>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm p-4 shadow-lg border border-slate-200/50 rounded-2xl hover:shadow-xl transition-all duration-300">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-100 to-green-100 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <p className="text-xs text-slate-600 font-medium">Order Value</p>
                <p className="text-xl font-bold text-slate-900">₹{totalOrderValue.toLocaleString('en-IN')}</p>
              </div>
            </div>
          </Card>
          
          <Card className="bg-white/80 backdrop-blur-sm p-4 shadow-lg border border-slate-200/50 rounded-2xl hover:shadow-xl transition-all duration-300">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-100 to-indigo-100 flex items-center justify-center">
                <MapPin className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-xs text-slate-600 font-medium">Total Visits</p>
                <p className="text-2xl font-bold text-slate-900">{todayVisits.length}</p>
              </div>
            </div>
          </Card>
          
          <Card className="bg-white/80 backdrop-blur-sm p-4 shadow-lg border border-slate-200/50 rounded-2xl hover:shadow-xl transition-all duration-300">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-100 to-emerald-100 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-xs text-slate-600 font-medium">Verified</p>
                <p className="text-2xl font-bold text-slate-900">{verifiedVisits}</p>
              </div>
            </div>
          </Card>
          
          <Card className="bg-white/80 backdrop-blur-sm p-4 shadow-lg border border-slate-200/50 rounded-2xl hover:shadow-xl transition-all duration-300">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <p className="text-xs text-slate-600 font-medium">Resolved</p>
                <p className="text-2xl font-bold text-slate-900">{resolvedVisits}</p>
              </div>
            </div>
          </Card>
          
          <Card className={`backdrop-blur-sm p-4 shadow-lg rounded-2xl hover:shadow-xl transition-all duration-300 ${
            suspiciousVisits > 0 
              ? 'bg-red-50/80 border-red-200/50' 
              : 'bg-white/80 border-slate-200/50'
          }`}>
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                suspiciousVisits > 0 ? 'bg-gradient-to-br from-red-100 to-pink-100' : 'bg-gradient-to-br from-gray-100 to-slate-100'
              }`}>
                <AlertTriangle className={`w-6 h-6 ${
                  suspiciousVisits > 0 ? 'text-red-600' : 'text-gray-400'
                }`} />
              </div>
              <div>
                <p className="text-xs text-slate-600 font-medium">Security Alerts</p>
                <p className={`text-2xl font-bold ${
                  suspiciousVisits > 0 ? 'text-red-600 animate-pulse' : 'text-slate-900'
                }`}>{suspiciousVisits}</p>
              </div>
            </div>
          </Card>
        </div>


        
        {/* Security Alert Banner */}
        {suspiciousVisits > 0 && (
          <Card className="bg-gradient-to-r from-red-50 to-pink-50 border-red-200 p-6 shadow-lg rounded-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-red-800">Security Alert</h3>
                  <p className="text-sm text-red-700">{suspiciousVisits} suspicious location(s) detected</p>
                </div>
              </div>
              <Button 
                onClick={() => {
                  setAlertsView('suspicious');
                  document.querySelector('[data-section="recent-activity"]')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-all duration-200 transform hover:scale-105"
              >
                Review Alerts
              </Button>
            </div>
          </Card>
        )}
        
        {/* Team Overview */}
        <Card className="bg-white/80 backdrop-blur-sm p-6 shadow-lg border border-slate-200/50 rounded-2xl">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Team Activity</h3>
            <div className="space-y-4">
              {filteredTeam.map(employee => {
                const employeeVisits = todayVisits.filter(v => v.users?.email === employee.email);
                const suspiciousCount = employeeVisits.filter(v => getLocationStatus(v) === 'suspicious').length;
                const status = getMemberStatus(employee.email);
                const latestVisitDistance = employeeVisits.length > 0 ? getDistanceMeters(employeeVisits[0]) : null;
                
                return (
                  <div key={employee.id} className="p-3 bg-slate-50 rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center min-w-0 flex-1">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-medium relative flex-shrink-0 ${
                          status === 'active' ? 'bg-green-500' :
                          status === 'suspicious' ? 'bg-red-500' : 'bg-gray-400'
                        }`}>
                          {employee.name?.[0] || employee.email?.[0] || 'U'}
                          {status === 'active' && (
                            <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full border-2 border-white" />
                          )}
                        </div>
                        <div className="ml-3 min-w-0 flex-1">
                          <p className="font-medium text-gray-900 truncate">{employee.name}</p>
                          <p className="text-sm text-gray-500 truncate">{employee.territory || 'General'}</p>
                        </div>
                      </div>
                      <div className="text-center flex-shrink-0">
                        <p className="text-lg font-bold text-gray-900">{employeeVisits.length}</p>
                        <p className="text-xs text-gray-500">Visits</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        {latestVisitDistance != null && (
                          <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium whitespace-nowrap">
                            {(latestVisitDistance/1000).toFixed(2)} km
                          </span>
                        )}
                        {suspiciousCount > 0 && (
                          <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium whitespace-nowrap">
                            {suspiciousCount} Alert{suspiciousCount > 1 ? 's' : ''}
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => navigate(`/employee-detail?id=${employee.id}`)}
                        className="text-xs font-medium text-blue-600 hover:text-blue-700 underline flex-shrink-0"
                      >
                        View
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
        </Card>

        {/* Recent Activity */}
        <Card className="bg-white/80 backdrop-blur-sm shadow-lg border border-slate-200/50 rounded-2xl" data-section="recent-activity">
          <div className="p-6 border-b border-slate-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-900">Recent Activity</h3>
              <select 
                value={alertsView} 
                onChange={(e) => setAlertsView(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white transition-all duration-200"
              >
                <option value="all">All Visits</option>
                <option value="suspicious">Alert Only</option>
                <option value="verified">Verified Only</option>
                <option value="resolved">Resolved Only</option>
              </select>
            </div>
          </div>

          <div className="p-6">
            {todayVisits.length === 0 ? (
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
                    if (alertsView === 'resolved') return getLocationStatus(visit) === 'override';
                    return true;
                  })
                  .map((visit, index) => {
                  const status = getLocationStatus(visit);
                  const employee = teamMembers.find(e => e.email === visit.users?.email) || visit.users || null;
                  const distance = getDistanceMeters(visit);
                  
                  return (
                    <div key={visit.id} className="animate-slide-up" style={{ animationDelay: `${index * 100}ms` }}>
                      <div className="p-4 bg-gradient-to-r from-slate-50 to-gray-50 rounded-xl border border-slate-200 hover:shadow-md transition-all duration-200">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center text-blue-600 font-semibold flex-shrink-0">
                            {(employee?.name || employee?.email || 'U')?.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0 flex-1">
                            <h4 className="font-semibold text-slate-900 truncate">{visit.customers?.name || 'Unknown Customer'}</h4>
                            <p className="text-sm text-slate-600 truncate">
                              {employee?.name || employee?.email || 'Unknown Employee'} • {formatDateTime(visit.created_at)}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`px-3 py-1 rounded-lg text-xs font-medium border whitespace-nowrap ${
                            status === 'verified' ? 'bg-green-100 text-green-700 border-green-200' :
                            status === 'suspicious' ? 'bg-red-100 text-red-700 border-red-200' :
                            status === 'override' ? 'bg-amber-100 text-amber-700 border-amber-200' : 'bg-yellow-100 text-yellow-700 border-yellow-200'
                          }`}>
                            {status === 'verified' ? 'Verified' :
                             status === 'suspicious' ? 'Alert' :
                             status === 'override' ? 'Override' : 'Pending'}
                          </span>
                          {visit.geofence_override_reason && (
                            <span className="px-2 py-1 rounded-lg text-xs font-medium bg-amber-100 text-amber-700 border border-amber-200 whitespace-nowrap">
                              Override
                            </span>
                          )}
                          {distance != null && (
                            <span className="text-xs text-slate-600 bg-slate-100 px-2 py-1 rounded-lg whitespace-nowrap">
                              {distance >= 1000 ? `${(distance/1000).toFixed(2)} km` : `${distance} m`}
                            </span>
                          )}
                          {visit.order_value && (
                            <span className="text-xs text-emerald-700 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-200 whitespace-nowrap">
                              ₹{Number(visit.order_value).toLocaleString('en-IN')}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </Card>
      </div>
      
      {/* Visit Details Modal */}
      <VisitDetailsModal 
        visit={selectedVisit}
        isOpen={showVisitModal}
        onClose={() => {
          setShowVisitModal(false);
          setSelectedVisit(null);
        }}
        onResolveAlert={async (visitId, comment) => {
          try {
            const { error } = await supabase
              .from('visits')
              .update({ 
                geofence_override_reason: comment,
                is_verified: true,
                geofence_status: 'override'
              })
              .eq('id', visitId);
            if (error) {
              console.error('Database error:', error);
              throw error;
            }
            await loadData();
          } catch (error) {
            console.error('Resolve alert error:', error);
            throw new Error('Failed to resolve alert: ' + error.message);
          }
        }}
      />

    </div>
  );
}
