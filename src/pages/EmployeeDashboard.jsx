import React, { useState, useEffect } from 'react';
import { useSupabase } from '../context/SupabaseContext.jsx';
import { Button } from "@/components/ui/button.jsx";
import { Card } from "@/components/ui/card.jsx";
import { Badge } from "@/components/ui/badge.jsx";
import { LogIn, LogOut, MapPin, Building2, Plus, Clock, Calendar, Users, ArrowRight } from "lucide-react";
import { format } from "date-fns";
import { Link, useNavigate } from "react-router-dom";
import LocationCapture from "@/components/LocationCapture.jsx";

export default function EmployeeDashboard() {
  const { user, checkIn, checkOut, getTodayAttendance, getTodayVisits, customers, loading } = useSupabase();
  const navigate = useNavigate();
  const [attendance, setAttendance] = useState(null);
  const [attendanceLoading, setAttendanceLoading] = useState(true);
  const [visits, setVisits] = useState([]);
  const [nearbyCustomers, setNearbyCustomers] = useState([]);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [locationError, setLocationError] = useState(null);
  
  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="w-10 h-10 animate-spin text-slate-400 mx-auto mb-4">⟳</div>
          <p className="text-slate-500">Loading dashboard...</p>
        </div>
      </div>
    );
  }
  
  useEffect(() => {
    loadData();
  }, [user]);
  
  useEffect(() => {
    if (!customers?.length) return;
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const loc = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy
        };
        setCurrentLocation(loc);
        setLocationError(null);
        const R = 6371e3;
        const MAX_DISTANCE = 10000; // 10 km radius for "nearby"
        const nearby = customers
          .map((customer) => {
            const custLat = Number(customer.latitude);
            const custLon = Number(customer.longitude);
            if (Number.isNaN(custLat) || Number.isNaN(custLon)) return { ...customer, distance: Infinity };
            const φ1 = custLat * Math.PI/180;
            const φ2 = loc.latitude * Math.PI/180;
            const Δφ = (loc.latitude - custLat) * Math.PI/180;
            const Δλ = (loc.longitude - custLon) * Math.PI/180;
            const a = Math.sin(Δφ/2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ/2) ** 2;
            const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
            const distance = Math.round(R * c);
            return { ...customer, distance };
          })
          .filter(c => Number.isFinite(c.distance) && c.distance <= MAX_DISTANCE)
          .sort((a, b) => a.distance - b.distance)
          .slice(0, 5);
        setNearbyCustomers(nearby);
      },
      (err) => {
        setLocationError(err?.message || 'Location permission denied');
        setNearbyCustomers([]);
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
    );
  }, [customers]);

  const loadData = async () => {
    setAttendanceLoading(true);
    const todayAttendance = await getTodayAttendance();
    const todayVisits = await getTodayVisits();
    setAttendance(todayAttendance);
    setVisits(todayVisits);
    setAttendanceLoading(false);
  };
  const [showCheckIn, setShowCheckIn] = useState(false);
  const [showCheckOut, setShowCheckOut] = useState(false);
  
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
    year: 'numeric',
    timeZone: 'Asia/Kolkata'
  }).format(new Date());

  const handleCheckIn = async (locationData) => {
    await checkIn(locationData);
    setShowCheckIn(false);
    loadData();
  };

  const handleCheckOut = async (locationData) => {
    if (attendance) {
      await checkOut(attendance.id, locationData);
      setShowCheckOut(false);
      loadData();
    }
  };
  const displayName = user?.full_name || user?.name || user?.email || 'Team Member';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 pb-12">
          <p className="text-xs uppercase tracking-[0.2em] text-slate-300">{greeting}</p>
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h1 className="text-2xl font-semibold text-white">{displayName}</h1>
              <p className="text-sm text-slate-200">Welcome back</p>
            </div>
            <div className="flex items-center gap-2 text-white text-sm">
              <Calendar className="w-4 h-4" />
              <span className="text-slate-100">{currentDateLabel}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 -mt-6 pb-14 space-y-6 relative">
        
        {/* Attendance Card */}
        <Card className="card-surface shadow-xl rounded-2xl overflow-hidden">
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs uppercase tracking-wide text-slate-500">Today's Status</p>
                <h3 className="text-lg font-semibold text-slate-900">Attendance</h3>
              </div>
              <Badge className={isCheckedIn ? 'bg-emerald-100 text-emerald-700' : attendance?.check_out_time ? 'bg-slate-200 text-slate-700' : 'bg-amber-100 text-amber-700'}>
                {isCheckedIn ? (
                  <span className="flex items-center gap-2"><span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" /> Active</span>
                ) : attendance?.check_out_time ? 'Day Complete' : 'Not Started'}
              </Badge>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 mb-3">
              <div className="bg-slate-50 rounded-xl p-4">
                <div className="flex items-center gap-2 text-emerald-600 text-sm font-semibold mb-1">
                  <LogIn className="w-4 h-4" />
                  Check In
                </div>
                <p className="text-2xl font-bold text-slate-900">
                  {attendance?.check_in_time ? format(new Date(attendance.check_in_time), "hh:mm a") : "--"}
                </p>
                {attendance?.check_in_address && (
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    <span className="line-clamp-2">{attendance.check_in_address}</span>
                  </p>
                )}
              </div>

              <div className="bg-slate-50 rounded-xl p-4">
                <div className="flex items-center gap-2 text-rose-600 text-sm font-semibold mb-1">
                  <LogOut className="w-4 h-4" />
                  Check Out
                </div>
                <p className="text-2xl font-bold text-slate-900">
                  {attendance?.check_out_time ? format(new Date(attendance.check_out_time), "hh:mm a") : "--"}
                </p>
                {attendance?.check_out_address && (
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    <span className="line-clamp-2">{attendance.check_out_address}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between text-sm text-slate-500">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                <span>{todayVisits.length} visit{todayVisits.length === 1 ? '' : 's'} today</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-slate-400" />
                <span>{user?.territory || 'Assigned territory'}</span>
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
                            buttonText="Capture & Check In"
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
                            buttonText="Capture & Check Out"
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
            onClick={() => navigate('/new-visit')}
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
        <Card className="card-surface p-6 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="section-heading mb-0">Today's Visits</h2>
              <p className="subtext">Live view of your customer activity</p>
            </div>
            <Badge variant="secondary" className="bg-slate-200 text-slate-700">
              {todayVisits.length} visits
            </Badge>
          </div>

          {todayVisits.length === 0 ? (
            <Card className="p-8 border border-slate-100 shadow-sm text-center rounded-xl">
              <div className="w-16 h-16 rounded-full bg-slate-100 mx-auto flex items-center justify-center mb-3">
                <MapPin className="w-8 h-8 text-slate-300" />
              </div>
              <p className="text-slate-500">No visits logged today</p>
              {isCheckedIn && (
                <Button onClick={() => navigate('/new-visit')} variant="outline" className="mt-4">
                  <Plus className="w-4 h-4 mr-2" />
                  Add First Visit
                </Button>
              )}
            </Card>
          ) : (
            <div className="space-y-6">
              {inProgressVisits.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-amber-700">
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                    In Progress
                  </div>
                  <div className="space-y-3">
                    {inProgressVisits.map(visit => (
                      <VisitCard key={visit.id} visit={visit} onClick={() => navigate(`/visit/${visit.id}`)} />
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
                    {completedVisits.map(visit => (
                      <VisitCard key={visit.id} visit={visit} onClick={() => navigate(`/visit/${visit.id}`)} />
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

      </div>
    </div>
  );
}

function VisitCard({ visit, onClick }) {
  return (
    <Card
      className="p-4 border border-slate-100 shadow-sm rounded-xl hover:shadow-md transition cursor-pointer"
      onClick={onClick}
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
          <Building2 className="w-5 h-5 text-blue-600" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h4 className="font-semibold text-slate-900">{visit.customers?.name || 'Customer'}</h4>
              <p className="text-xs text-slate-500 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {format(new Date(visit.created_at), "dd MMM yyyy, hh:mm a")}
              </p>
            </div>
                        <div className="flex flex-wrap gap-2 justify-end">
                          <Badge className={`${visit.status === 'completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'} text-xs`}>
                            {visit.status === 'completed' ? 'Completed' : 'In Progress'}
                          </Badge>
                        </div>
                      </div>

          <div className="flex flex-wrap gap-2 mt-2 text-xs text-slate-600">
            {visit.visit_type && (
              <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded-md">{visit.visit_type}</span>
            )}
            {visit.visit_outcome && (
              <span className="bg-slate-100 text-slate-700 px-2 py-1 rounded-md">Outcome: {visit.visit_outcome}</span>
            )}
                        
                      </div>

          {visit.notes && (
            <p className="text-sm text-slate-600 mt-2 line-clamp-2">{visit.notes}</p>
          )}
        </div>
      </div>
    </Card>
  );
}
