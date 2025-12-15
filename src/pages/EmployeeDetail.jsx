import React, { useState, useEffect } from 'react';
import { useSupabase } from '../context/SupabaseContext.jsx';
import { supabase } from '../lib/supabase.js';
import { Card } from "@/components/ui/card.jsx";
import { Badge } from "@/components/ui/badge.jsx";
import { ArrowLeft, User, MapPin, Clock, Building2, Calendar, Phone, Mail, AlertTriangle, CheckCircle2, Home } from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { format } from 'date-fns';
import { formatDateTime, formatLocalTime } from '../utils/dateUtils.js';
import VisitDetailsModal from '@/components/VisitDetailsModal.jsx';

export default function EmployeeDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const employeeId = id || searchParams.get('id');
  const { getAllUsers } = useSupabase();
  
  const [employee, setEmployee] = useState(null);
  const [visits, setVisits] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [loading, setLoading] = useState(true);
  const [selectedVisit, setSelectedVisit] = useState(null);
  const [showVisitModal, setShowVisitModal] = useState(false);
  const [visitFilter, setVisitFilter] = useState('all');

  useEffect(() => {
    loadEmployeeData();
  }, [employeeId, selectedDate]);

  const loadEmployeeData = async () => {
    setLoading(true);
    try {
      // Load employee info
      const users = await getAllUsers();
      const emp = users.find(u => u.id.toString() === employeeId || u.email === employeeId);
      setEmployee(emp || users[0]); // Fallback to first user if not found
      
      if (emp) {
        // Load employee visits for selected date
        const { data: visitsData } = await supabase
          .from('visits')
          .select(`
            *,
            customers (name, address)
          `)
          .eq('user_id', emp.id)
          .gte('created_at', selectedDate + 'T00:00:00')
          .lt('created_at', selectedDate + 'T23:59:59')
          .order('created_at', { ascending: false });
        
        // Load employee attendance for selected date
        const { data: attendanceData } = await supabase
          .from('attendance')
          .select('*')
          .eq('user_id', emp.id)
          .eq('date', selectedDate)
          .maybeSingle();
        
        setVisits(visitsData || []);
        setAttendance(attendanceData);
      }
    } catch (error) {
      console.error('Error loading employee data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getLocationStatus = (visit) => {
    if (!visit.distance_from_customer) return 'unknown';
    if (visit.distance_from_customer <= 200) return 'verified';
    if (visit.geofence_override_reason) return 'override';
    if (visit.distance_from_customer > 2000) return 'suspicious';
    return 'warning';
  };

  const suspiciousVisits = visits.filter(v => getLocationStatus(v) === 'suspicious').length;
  const verifiedVisits = visits.filter(v => getLocationStatus(v) === 'verified').length;
  const totalOrderValue = visits.reduce((sum, v) => sum + (Number(v.order_value) || 0), 0);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-500">Loading employee details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-12">
          <div className="flex items-center gap-3 mb-4">
            <button
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-white/10 text-white border border-white/20 hover:bg-white/20"
              onClick={() => navigate('/team-dashboard')}
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-3xl font-semibold text-white leading-tight">Employee Details</h1>
              <p className="text-sm text-white/80">{employee?.name || 'Unknown Employee'}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-white" />
              <span className="text-sm font-semibold text-white">{format(new Date(selectedDate + 'T00:00:00'), 'EEEE, d MMM yyyy')}</span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={selectedDate}
                max={format(new Date(), 'yyyy-MM-dd')}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="px-3 py-2 rounded-lg text-sm border border-white/20 bg-white/10 text-white focus:outline-none focus:ring-2 focus:ring-white/50"
              />
              {selectedDate !== format(new Date(), 'yyyy-MM-dd') && (
                <button
                  onClick={() => setSelectedDate(format(new Date(), 'yyyy-MM-dd'))}
                  className="px-3 py-2 bg-white/10 hover:bg-white/20 text-white text-sm rounded-lg border border-white/20 transition-colors"
                >
                  Today
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 -mt-10 pb-10 space-y-6">
        
        {/* Employee Info Card */}
        <Card className="card-surface p-6 shadow-lg">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center">
              <User className="w-8 h-8 text-blue-600" />
            </div>
            <div className="flex-1">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900">{employee?.name || 'Unknown Employee'}</h2>
                  <p className="text-slate-600">{employee?.role?.replace('_', ' ').toUpperCase() || 'Sales Executive'}</p>
                </div>
                <Badge className={`${
                  suspiciousVisits > 0 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                }`}>
                  {suspiciousVisits > 0 ? `${suspiciousVisits} Alert${suspiciousVisits > 1 ? 's' : ''}` : 'Verified'}
                </Badge>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div className="flex items-center gap-2 text-slate-600">
                  <Mail className="w-4 h-4" />
                  <span>{employee?.email || 'No email'}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <MapPin className="w-4 h-4" />
                  <span>{employee?.territory || 'No territory'}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <User className="w-4 h-4" />
                  <span>{employee?.employee_id || 'No ID'}</span>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="p-6 shadow-md">
            <div className="flex items-center">
              <div className="p-3 bg-blue-50 rounded-xl">
                <Clock className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-slate-600">Check-in</p>
                <p className="text-xl font-bold text-slate-900">
                  {attendance?.check_in_time ? formatLocalTime(attendance.check_in_time) : '--'}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6 shadow-md">
            <div className="flex items-center">
              <div className="p-3 bg-purple-50 rounded-xl">
                <Building2 className="w-6 h-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-slate-600">Visits</p>
                <p className="text-xl font-bold text-slate-900">{visits.length}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 shadow-md">
            <div className="flex items-center">
              <div className="p-3 bg-green-50 rounded-xl">
                <CheckCircle2 className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-slate-600">Verified</p>
                <p className="text-xl font-bold text-slate-900">{verifiedVisits}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 shadow-md">
            <div className="flex items-center">
              <div className="p-3 bg-indigo-50 rounded-xl">
                <span className="text-lg font-bold text-indigo-600">₹</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-slate-600">Order Value</p>
                <p className="text-xl font-bold text-slate-900">₹{totalOrderValue.toLocaleString('en-IN')}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Visits List */}
        <Card className="shadow-lg">
          <div className="p-6 border-b border-slate-100">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Employee Visits</h3>
              <select 
                value={visitFilter} 
                onChange={(e) => setVisitFilter(e.target.value)}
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
            {visits.length === 0 ? (
              <div className="text-center py-12">
                <Building2 className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="font-medium text-gray-900 mb-2">No visits logged</h3>
                <p className="text-gray-500">No customer visits recorded for this date</p>
              </div>
            ) : (
              <div className="space-y-4">
                {visits
                  .filter(visit => {
                    const status = getLocationStatus(visit);
                    if (visitFilter === 'suspicious') return status === 'suspicious';
                    if (visitFilter === 'verified') return status === 'verified';
                    if (visitFilter === 'resolved') return status === 'override';
                    return true;
                  })
                  .map(visit => {
                  const status = getLocationStatus(visit);
                  return (
                    <div 
                      key={visit.id} 
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-xl cursor-pointer hover:bg-gray-100 transition-colors"
                      onClick={() => {
                        setSelectedVisit(visit);
                        setShowVisitModal(true);
                      }}
                    >
                      <div className="flex items-center">
                        <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center mr-3">
                          <Building2 className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">{visit.customers?.name || 'Unknown Customer'}</h4>
                          <p className="text-sm text-gray-500">{formatDateTime(visit.created_at)}</p>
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
                           status === 'override' ? 'Resolved' : 'Pending'}
                        </span>
                        {visit.distance_from_customer && (
                          <span className="text-xs text-gray-600">
                            {visit.distance_from_customer >= 1000 
                              ? (visit.distance_from_customer / 1000).toFixed(2) + ' km'
                              : visit.distance_from_customer + ' m'}
                          </span>
                        )}
                        {visit.order_value && (
                          <span className="text-xs text-indigo-700 bg-indigo-50 px-2 py-1 rounded-full">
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
            await loadEmployeeData();
          } catch (error) {
            console.error('Resolve alert error:', error);
            throw new Error('Failed to resolve alert: ' + error.message);
          }
        }}
      />
    </div>
  );
}