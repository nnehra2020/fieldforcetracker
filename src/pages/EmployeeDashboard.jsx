import React, { useState, useEffect, useMemo } from 'react';
import { useSupabase } from '../context/SupabaseContext.jsx';
import { Button } from "@/components/ui/button.jsx";
import { Card } from "@/components/ui/card.jsx";
import { Badge } from "@/components/ui/badge.jsx";
import { LogIn, LogOut, MapPin, Building2, Plus, Clock, Calendar, Users, ArrowRight } from "lucide-react";
import { format } from 'date-fns';
import { Link, useNavigate } from "react-router-dom";
import LocationCapture from "@/components/LocationCapture.jsx";
import NewVisitModal from "@/components/NewVisitModal.jsx";
import CompleteVisitModal from "@/components/CompleteVisitModal.jsx";
import LogoutButton from "@/components/LogoutButton.jsx";
import { formatLocalTime, formatDateTime } from '../utils/dateUtils.js';

export default function EmployeeDashboard() {
  const { user, checkIn, checkOut, getTodayAttendance, getTodayVisits, customers, loading } = useSupabase();
  const navigate = useNavigate();
  const [attendance, setAttendance] = useState(null);
  const [attendanceLoading, setAttendanceLoading] = useState(true);
  const [visits, setVisits] = useState([]);
  const [nearbyCustomers, setNearbyCustomers] = useState([]);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [locationError, setLocationError] = useState(null);
  const [showNewVisitModal, setShowNewVisitModal] = useState(false);
  const [showCompleteVisitModal, setShowCompleteVisitModal] = useState(false);
  const [selectedVisitId, setSelectedVisitId] = useState(null);
  const [showCheckIn, setShowCheckIn] = useState(false);
  const [showCheckOut, setShowCheckOut] = useState(false);
  
  const calculateDistance = useMemo(() => (lat1, lon1, lat2, lon2) => {
    const R = 6371e3;
    const φ1 = lat1 * Math.PI/180;
    const φ2 = lat2 * Math.PI/180;
    const Δφ = (lat2 - lat1) * Math.PI/180;
    const Δλ = (lon2 - lon1) * Math.PI/180;
    const a = Math.sin(Δφ/2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ/2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return Math.round(R * c);
  }, []);

  const loadData = useMemo(() => async () => {
    try {
      setAttendanceLoading(true);
      const todayAttendance = await getTodayAttendance();
      const todayVisits = await getTodayVisits();
      setAttendance(todayAttendance);
      setVisits(todayVisits);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setAttendanceLoading(false);
    }
  }, [getTodayAttendance, getTodayVisits]);

  useEffect(() => {
    loadData();
  }, [user, loadData]);

  useEffect(() => {
    if (!customers?.length) return;
    
    let isMounted = true;
    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (!isMounted) return;
        const loc = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy
        };
        setCurrentLocation(loc);
        setLocationError(null);
        
        const MAX_DISTANCE = 10000;
        const nearby = customers
          .map((customer) => {
            const custLat = Number(customer.latitude);
            const custLon = Number(customer.longitude);
            if (Number.isNaN(custLat) || Number.isNaN(custLon)) return { ...customer, distance: Infinity };
            const distance = calculateDistance(custLat, custLon, loc.latitude, loc.longitude);
            return { ...customer, distance };
          })
          .filter(c => Number.isFinite(c.distance) && c.distance <= MAX_DISTANCE)
          .sort((a, b) => a.distance - b.distance)
          .slice(0, 5);
        setNearbyCustomers(nearby);
      },
      (err) => {
        if (!isMounted) return;
        setLocationError(err?.message || 'Location permission denied');
        setNearbyCustomers([]);
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }
    );

    return () => {
      isMounted = false;
    };
  }, [customers, calculateDistance]);
  
  if (loading || !user || attendanceLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <MapPin className="w-8 h-8 text-blue-600 animate-pulse" />
          </div>
          <h2 className="text-xl font-semibold text-slate-900 mb-2">Loading Dashboard</h2>
          <p className="text-slate-500 mb-6">Fetching your latest data...</p>
          <div className="flex items-center justify-center gap-1">
            <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
            <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
            <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
        </div>
      </div>
    );
  }
  
  const today = new Date().toISOString().split('T')[0];
  const todayVisits = visits.filter(v => v.created_at?.split('T')[0] === today);
  const canCheckIn = !attendance && !attendanceLoading;
  const canCheckOut = attendance && !attendance.check_out_time && !attendanceLoading;
  const isCheckedIn = Boolean(attendance) && !attendance?.check_out_time;
  const inProgressVisits = todayVisits.filter(v => v.status !== 'completed');
  const completedVisits = todayVisits.filter(v => v.status === 'completed');

  const greeting = (() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  })();

  const currentDateLabel = new Intl.DateTimeFormat('en-IN', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  }).format(new Date());

  const handleCheckIn = async (locationData) => {
    try {
      await checkIn(locationData);
      setShowCheckIn(false);
      loadData();
    } catch (error) {
      console.error('Check-in failed:', error);
    }
  };

  const handleCheckOut = async (locationData) => {
    if (attendance) {
      try {
        await checkOut(attendance.id, locationData);
        setShowCheckOut(false);
        loadData();
      } catch (error) {
        console.error('Check-out failed:', error);
      }
    }
  };
  const sanitizeText = (text) => {
    if (!text) return '';
    return String(text).replace(/[<>"'&]/g, (match) => {
      const entities = { '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#x27;', '&': '&amp;' };
      return entities[match];
    });
  };

  const displayName = sanitizeText(user?.full_name || user?.name || user?.email || 'Team Member');

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 pb-12">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                <span className="text-lg font-semibold text-white">{displayName?.charAt(0) || 'U'}</span>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-white/70">{greeting}</p>
                <h1 className="text-xl font-semibold text-white">{displayName}</h1>
              </div>
            </div>
            <div className="flex items-center justify-between sm:justify-end gap-3">
              <div className="text-left sm:text-right">
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="w-4 h-4 text-white" />
                  <span className="text-white">{format(new Date(), 'MMM dd')}</span>
                </div>
                <p className="text-xs text-white/70">{sanitizeText(user?.territory) || 'Territory'}</p>
              </div>
              <LogoutButton 
                variant="outline" 
                size="sm" 
                className="border-white/30 text-white hover:bg-white/10"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 -mt-6 pb-14 space-y-6 relative">
        
        {/* Attendance Card */}
        <Card className="card-surface shadow-xl rounded-2xl overflow-hidden">
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Clock className="w-5 h-5 text-slate-600" />
                  <h3 className="text-lg font-semibold text-slate-900">Today's Attendance</h3>
                </div>
                <p className="text-sm text-slate-500">{format(new Date(), 'EEEE, MMMM dd, yyyy')}</p>
              </div>
              <div className="text-right">
                <Badge className={`text-sm px-3 py-1 ${
                  isCheckedIn ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' : 
                  attendance?.check_out_time ? 'bg-blue-100 text-blue-700 border border-blue-200' : 
                  'bg-amber-100 text-amber-700 border border-amber-200'
                }`}>
                  {isCheckedIn ? (
                    <span className="flex items-center gap-2 text-white">
                      <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" /> 
                      Active
                    </span>
                  ) : attendance?.check_out_time ? 'Completed' : 'Pending'}
                </Badge>
                <p className="text-xs text-slate-500 mt-1">
                  {todayVisits.length} visit{todayVisits.length === 1 ? '' : 's'} today
                </p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 mb-4">
              <div className={`rounded-xl p-5 border-2 transition-all ${
                attendance?.check_in_time 
                  ? 'bg-emerald-50 border-emerald-200' 
                  : 'bg-slate-50 border-slate-200'
              }`}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className={`p-2 rounded-lg ${
                      attendance?.check_in_time ? 'bg-emerald-100' : 'bg-slate-100'
                    }`}>
                      <LogIn className={`w-4 h-4 ${
                        attendance?.check_in_time ? 'text-emerald-600' : 'text-slate-400'
                      }`} />
                    </div>
                    <span className="text-sm font-medium text-slate-700">Check In</span>
                  </div>
                  {attendance?.check_in_time && (
                    <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full">
                      Completed
                    </span>
                  )}
                </div>
                <p className="text-2xl font-bold text-slate-900 mb-2">
                  {formatLocalTime(attendance?.check_in_time)}
                </p>
                {attendance?.check_in_address && (
                  <p className="text-xs text-slate-600 flex items-start gap-1">
                    <MapPin className="w-3 h-3 mt-0.5 flex-shrink-0" />
                    <span className="line-clamp-2">{sanitizeText(attendance.check_in_address)}</span>
                  </p>
                )}
              </div>

              <div className={`rounded-xl p-5 border-2 transition-all ${
                attendance?.check_out_time 
                  ? 'bg-blue-50 border-blue-200' 
                  : 'bg-slate-50 border-slate-200'
              }`}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className={`p-2 rounded-lg ${
                      attendance?.check_out_time ? 'bg-blue-100' : 'bg-slate-100'
                    }`}>
                      <LogOut className={`w-4 h-4 ${
                        attendance?.check_out_time ? 'text-blue-600' : 'text-slate-400'
                      }`} />
                    </div>
                    <span className="text-sm font-medium text-slate-700">Check Out</span>
                  </div>
                  {attendance?.check_out_time && (
                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                      Completed
                    </span>
                  )}
                </div>
                <p className="text-2xl font-bold text-slate-900 mb-2">
                  {formatLocalTime(attendance?.check_out_time)}
                </p>
                {attendance?.check_out_address && (
                  <p className="text-xs text-slate-600 flex items-start gap-1">
                    <MapPin className="w-3 h-3 mt-0.5 flex-shrink-0" />
                    <span className="line-clamp-2">{attendance.check_out_address}</span>
                  </p>
                )}
              </div>
            </div>


          </div>

          {/* Check In/Out Actions */}
          {(attendanceLoading || canCheckIn || canCheckOut) && (
            <div className="p-4 bg-slate-50/70 border-t border-slate-100">
              {attendanceLoading ? (
                <div className="h-14 w-full rounded-xl bg-slate-100 animate-pulse" />
              ) : (
                <>
                  {canCheckIn && (
                    <>
                      {showCheckIn ? (
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <h4 className="font-medium text-slate-800">Capture location to check in</h4>
                            <Button variant="ghost" size="sm" onClick={() => setShowCheckIn(false)}>
                              Cancel
                            </Button>
                          </div>
                          <LocationCapture 
                            onCapture={handleCheckIn}
                            buttonText="Check In"
                          />
                        </div>
                      ) : (
                        <Button 
                          onClick={() => setShowCheckIn(true)}
                          className="w-full !bg-emerald-600 !hover:bg-emerald-700 text-white h-14 text-base rounded-xl shadow-sm border-0"
                        >
                          <LogIn className="w-5 h-5 mr-2" />
                          Check In for Today
                        </Button>
                      )}
                    </>
                  )}

                  {canCheckOut && (
                    <>
                      {showCheckOut ? (
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <h4 className="font-medium text-slate-800">Capture location to check out</h4>
                            <Button variant="ghost" size="sm" onClick={() => setShowCheckOut(false)}>
                              Cancel
                            </Button>
                          </div>
                          <LocationCapture 
                            onCapture={handleCheckOut}
                            buttonText="Check Out"
                          />
                        </div>
                      ) : (
                        <Button 
                          onClick={() => setShowCheckOut(true)}
                          className="w-full bg-rose-600 hover:bg-rose-700 h-14 text-base rounded-xl shadow-sm"
                        >
                          <LogOut className="w-5 h-5 mr-2" />
                          Check Out for Today
                        </Button>
                      )}
                    </>
                  )}
                </>
              )}
            </div>
          )}
        </Card>

        {/* New Visit CTA */}
        {isCheckedIn && (
          <button
            onClick={() => setShowNewVisitModal(true)}
            className="w-full rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-left shadow-lg hover:shadow-xl transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <div className="px-5 py-4 flex items-center justify-between text-white">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
                  <Building2 className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-lg font-semibold">Log Customer Visit</p>
                  <p className="text-sm text-white/80">Capture GPS + photo to start the visit</p>
                </div>
              </div>
              <ArrowRight className="w-6 h-6" />
            </div>
          </button>
        )}

        {/* Today's Visits */}
        <Card className="card-surface p-6 shadow-lg transition-all duration-300">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="section-heading mb-0">Today's Visits</h2>
              <p className="subtext">Live view of your customer activity</p>
            </div>
            <Badge variant="secondary" className="bg-slate-200 text-slate-700 transition-all duration-200">
              {attendanceLoading ? (
                <div className="w-12 h-4 bg-slate-300 rounded animate-pulse" />
              ) : (
                `${todayVisits.length} visits`
              )}
            </Badge>
          </div>

          {attendanceLoading ? (
            <div className="space-y-3">
              <div className="h-20 bg-slate-100 rounded-xl animate-pulse" />
              <div className="h-20 bg-slate-100 rounded-xl animate-pulse" />
            </div>
          ) : todayVisits.length === 0 ? (
            <Card className="p-8 border border-slate-100 shadow-sm text-center rounded-xl">
              <div className="w-16 h-16 rounded-full bg-slate-100 mx-auto flex items-center justify-center mb-3">
                <MapPin className="w-8 h-8 text-slate-300" />
              </div>
              <p className="text-slate-500">No visits logged today</p>
              {isCheckedIn && (
                <Button onClick={() => setShowNewVisitModal(true)} variant="outline" className="mt-4">
                  <Plus className="w-4 h-4 mr-2" />
                  Add First Visit
                </Button>
              )}
            </Card>
          ) : (
            <div className="space-y-6 animate-fade-in">
              {inProgressVisits.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-amber-700">
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                    In Progress
                  </div>
                  <div className="space-y-3">
                    {inProgressVisits.map((visit, index) => (
                      <div key={visit.id} className="animate-slide-up" style={{ animationDelay: `${index * 100}ms` }}>
                        <VisitCard visit={visit} onClick={() => {
                          setSelectedVisitId(visit.id);
                          setShowCompleteVisitModal(true);
                        }} />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {completedVisits.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    Completed
                  </div>
                  <div className="space-y-3">
                    {completedVisits.map((visit, index) => (
                      <div key={visit.id} className="animate-slide-up" style={{ animationDelay: `${(inProgressVisits.length + index) * 100}ms` }}>
                        <VisitCard visit={visit} onClick={() => {
                          setSelectedVisitId(visit.id);
                          setShowCompleteVisitModal(true);
                        }} />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </Card>

        {/* Quick Links */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Link to="/my-visits" className="block">
            <Card className="p-4 shadow-sm hover:shadow-md transition rounded-xl">
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-slate-600" />
                <div>
                  <p className="font-semibold text-slate-800">Visit History</p>
                  <p className="text-sm text-slate-500">See all logged visits</p>
                </div>
              </div>
            </Card>
          </Link>
          <Link to="/customers" className="block">
            <Card className="p-4 shadow-sm hover:shadow-md transition rounded-xl">
              <div className="flex items-center gap-3">
                <Users className="w-5 h-5 text-slate-600" />
                <div>
                  <p className="font-semibold text-slate-800">Customers</p>
                  <p className="text-sm text-slate-500">View assigned clients</p>
                </div>
              </div>
            </Card>
          </Link>
        </div>

        {/* New Visit Modal */}
        <NewVisitModal 
          isOpen={showNewVisitModal}
          onClose={() => setShowNewVisitModal(false)}
          onSuccess={loadData}
        />

        {/* Complete Visit Modal */}
        <CompleteVisitModal 
          isOpen={showCompleteVisitModal}
          onClose={() => {
            setShowCompleteVisitModal(false);
            setSelectedVisitId(null);
          }}
          onSuccess={loadData}
          visitId={selectedVisitId}
        />

        {/* Data Loading Overlay */}
        {attendanceLoading && (
          <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 flex items-center justify-center">
            <div className="bg-white rounded-2xl p-6 shadow-2xl">
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                <span className="text-slate-700 font-medium">Refreshing data...</span>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="min-h-screen bg-slate-50 animate-pulse">
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 pb-12">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/10" />
              <div>
                <div className="h-3 bg-white/20 rounded w-20 mb-2" />
                <div className="h-5 bg-white/30 rounded w-32" />
              </div>
            </div>
            <div className="h-8 bg-white/20 rounded w-20" />
          </div>
        </div>
      </div>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 -mt-6 pb-14 space-y-6">
        <div className="bg-white rounded-2xl p-6 shadow-xl">
          <div className="h-6 bg-slate-200 rounded w-48 mb-4" />
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="h-32 bg-slate-100 rounded-xl" />
            <div className="h-32 bg-slate-100 rounded-xl" />
          </div>
        </div>
        <div className="bg-white rounded-2xl p-6 shadow-lg">
          <div className="h-6 bg-slate-200 rounded w-32 mb-4" />
          <div className="space-y-3">
            <div className="h-20 bg-slate-100 rounded-xl" />
            <div className="h-20 bg-slate-100 rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

function VisitCard({ visit, onClick }) {
  const isCompleted = visit.status === 'completed';
  
  const sanitizeText = (text) => {
    if (!text) return '';
    return String(text).replace(/[<>"'&]/g, (match) => {
      const entities = { '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#x27;', '&': '&amp;' };
      return entities[match];
    });
  };
  
  return (
    <Card
      className="p-4 border border-slate-200 shadow-sm rounded-xl hover:shadow-xl hover:border-blue-300 transition-all duration-300 cursor-pointer group transform hover:scale-[1.02] hover:-translate-y-1"
      onClick={onClick}
    >
      <div className="flex items-start gap-4">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:scale-110 ${
          isCompleted ? 'bg-emerald-100 group-hover:bg-emerald-200 group-hover:shadow-lg' : 'bg-amber-100 group-hover:bg-amber-200 group-hover:shadow-lg'
        }`}>
          <Building2 className={`w-6 h-6 ${
            isCompleted ? 'text-emerald-600' : 'text-amber-600'
          }`} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-2">
            <div className="min-w-0 flex-1">
              <h4 className="font-semibold text-slate-900 truncate group-hover:text-blue-600 transition-all duration-300">
                {sanitizeText(visit.customers?.name) || 'Customer'}
              </h4>
              <p className="text-sm text-slate-500 flex items-center gap-1 mt-1">
                <Clock className="w-3 h-3 flex-shrink-0" />
                <span className="truncate">
                  {(() => {
                    try {
                      return formatDateTime(visit.created_at);
                    } catch {
                      return sanitizeText(visit.created_at) || 'Unknown time';
                    }
                  })()}
                </span>
              </p>
            </div>
            <Badge className={`text-xs px-2 py-1 transition-all duration-300 group-hover:scale-105 self-start whitespace-nowrap ${
              isCompleted 
                ? 'bg-emerald-100 text-emerald-700 border border-emerald-200 group-hover:bg-emerald-200' 
                : 'bg-amber-100 text-amber-700 border border-amber-200 group-hover:bg-amber-200'
            }`}>
              {isCompleted ? 'Completed' : 'In Progress'}
            </Badge>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            {visit.visit_type && (
              <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded-md border border-blue-100">
                {sanitizeText(visit.visit_type)}
              </span>
            )}
            {visit.visit_outcome && (
              <span className="bg-slate-100 text-slate-700 px-2 py-1 rounded-md border border-slate-200">
                {sanitizeText(visit.visit_outcome)}
              </span>
            )}
            {visit.order_value && !isNaN(Number(visit.order_value)) && (
              <span className="bg-green-50 text-green-700 px-2 py-1 rounded-md border border-green-100">
                ₹{Number(visit.order_value).toLocaleString('en-IN')}
              </span>
            )}
          </div>

          {visit.notes && (
            <p className="text-sm text-slate-600 mt-3 line-clamp-2 leading-relaxed">
              {sanitizeText(visit.notes)}
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}
