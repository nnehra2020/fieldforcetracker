import React, { useState, useEffect, useMemo } from 'react';
import { useSupabase } from '../context/SupabaseContext.jsx';
import { Card } from "@/components/ui/card.jsx";
import { Badge } from "@/components/ui/badge.jsx";
import { MapPin, Clock, ArrowLeft, Building2, Search, Calendar, TrendingUp, CheckCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import { useNavigate } from 'react-router-dom';
import { format, startOfMonth, endOfMonth, addMonths, isToday, isYesterday } from 'date-fns';
import CompleteVisitModal from "@/components/CompleteVisitModal.jsx";
import { formatDateTime } from '../utils/dateUtils.js';

export default function MyVisits() {
  const { getVisitsByRange } = useSupabase();
  const [visits, setVisits] = useState([]);
  const [selectedVisitId, setSelectedVisitId] = useState(null);
  const [showCompleteVisitModal, setShowCompleteVisitModal] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(startOfMonth(new Date()));
  const [filterDate, setFilterDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    loadVisits();
  }, [selectedMonth, filterDate]);
  
  const loadVisits = async () => {
    if (filterDate) {
      const localStart = new Date(`${filterDate}T00:00:00`);
      const localEnd = new Date(`${filterDate}T23:59:59`);
      const utcStart = new Date(localStart.getTime() + localStart.getTimezoneOffset() * 60000);
      const utcEnd = new Date(localEnd.getTime() + localEnd.getTimezoneOffset() * 60000);
      const data = await getVisitsByRange(utcStart, utcEnd);
      setVisits(data || []);
    } else {
      const start = startOfMonth(selectedMonth);
      const end = new Date(endOfMonth(selectedMonth).getTime() + 24 * 60 * 60 * 1000);
      const data = await getVisitsByRange(start, end);
      setVisits(data || []);
    }
  };
  const navigate = useNavigate();

  const filteredVisits = useMemo(() => {
    if (!searchQuery) return visits;
    return visits.filter(visit => 
      visit.customers?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      visit.visit_outcome?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      visit.notes?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [visits, searchQuery]);

  const groupedVisits = useMemo(() => {
    return filteredVisits.reduce((acc, visit) => {
      const utcDate = new Date(visit.created_at + (visit.created_at.endsWith('Z') ? '' : 'Z'));
      const localDate = format(utcDate, 'yyyy-MM-dd');
      if (!acc[localDate]) acc[localDate] = [];
      acc[localDate].push(visit);
      return acc;
    }, {});
  }, [filteredVisits]);

  const stats = useMemo(() => {
    const completed = visits.filter(v => v.status === 'completed').length;
    const totalValue = visits.reduce((sum, v) => sum + (Number(v.order_value) || 0), 0);
    return {
      total: visits.length,
      completed,
      inProgress: visits.length - completed,
      totalValue
    };
  }, [visits]);

  const formatDateHeader = (dateStr) => {
    const visitDate = new Date(dateStr + 'T00:00:00');
    const today = new Date();
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
    
    if (visitDate.toDateString() === today.toDateString()) return 'Today';
    if (visitDate.toDateString() === yesterday.toDateString()) return 'Yesterday';
    
    return format(visitDate, 'EEEE, MMM d');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Clock className="w-8 h-8 text-blue-600 animate-pulse" />
          </div>
          <h2 className="text-xl font-semibold text-slate-900 mb-2">Loading Visit History</h2>
          <p className="text-slate-500 mb-6">Fetching your visit records...</p>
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
              onClick={() => navigate('/employee-dashboard')}
              className="text-white hover:bg-white/10 transition-colors duration-200"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-semibold text-white">Visit History</h1>
              <p className="text-white/70 text-sm mt-1">Track your customer interactions</p>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="w-4 h-4 text-blue-300" />
                <span className="text-white/80 text-sm">Total Visits</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.total}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="w-4 h-4 text-green-300" />
                <span className="text-white/80 text-sm">Completed</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.completed}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle className="w-4 h-4 text-amber-300" />
                <span className="text-white/80 text-sm">In Progress</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.inProgress}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-4 h-4 text-emerald-300" />
                <span className="text-white/80 text-sm">Total Value</span>
              </div>
              <p className="text-xl font-bold text-white">₹{stats.totalValue.toLocaleString('en-IN')}</p>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-white/50" />
              <input
                type="text"
                placeholder="Search visits by customer, outcome, or notes..."
                className="w-full h-10 pl-10 pr-4 rounded-lg border border-white/30 bg-white/10 text-white placeholder-white/50 text-sm focus:outline-none focus:ring-2 focus:ring-white/30 transition-all duration-200"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <input
              type="date"
              className="h-10 rounded-lg border border-white/30 bg-white/10 text-white text-sm px-3 focus:outline-none focus:ring-2 focus:ring-white/30 transition-all duration-200"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              max={format(new Date(), 'yyyy-MM-dd')}
            />
          </div>
        </div>
      </div>

      {/* Visits List */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 -mt-12 pb-12">
        {Object.keys(groupedVisits).length === 0 ? (
          <Card className="p-12 border border-slate-100 shadow-lg text-center bg-white/80 backdrop-blur-sm rounded-2xl">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 mx-auto flex items-center justify-center mb-6">
              <Clock className="w-10 h-10 text-blue-500" />
            </div>
            <h3 className="text-xl font-semibold text-slate-800 mb-3">
              {searchQuery ? 'No matching visits found' : 'No visits yet'}
            </h3>
            <p className="text-slate-500 mb-6 max-w-md mx-auto">
              {searchQuery ? 'Try adjusting your search terms or date filters' : 'Start logging your customer visits to track your progress'}
            </p>
            {!searchQuery && (!filterDate || filterDate === format(new Date(), 'yyyy-MM-dd')) && (
              <Button onClick={() => navigate('/employee-dashboard')} className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-2 rounded-lg transition-all duration-200 transform hover:scale-105">
                Start Your Day
              </Button>
            )}
          </Card>
        ) : (
          <div className="space-y-8">
            {Object.entries(groupedVisits)
              .sort(([a], [b]) => new Date(b) - new Date(a))
              .filter(([, dateVisits]) => dateVisits.length > 0)
              .map(([date, dateVisits]) => (
                <div key={date} className="space-y-4">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="h-px bg-gradient-to-r from-transparent via-slate-300 to-transparent flex-1"></div>
                    <h3 className="text-lg font-semibold text-slate-700 bg-white px-4 py-2 rounded-full shadow-sm border border-slate-200">
                      {formatDateHeader(date)}
                    </h3>
                    <div className="h-px bg-gradient-to-r from-transparent via-slate-300 to-transparent flex-1"></div>
                  </div>
                  
                  <div className="grid gap-4">
                    {dateVisits.map((visit) => {
                      const handleVisitClick = () => {
                        setSelectedVisitId(visit.id);
                        setShowCompleteVisitModal(true);
                      };
                      
                      return (
                        <Card key={visit.id} className="bg-white/80 backdrop-blur-sm p-6 shadow-lg hover:shadow-xl transition-all duration-300 rounded-2xl cursor-pointer transform hover:scale-[1.02] hover:-translate-y-1 group border border-slate-200/50" onClick={handleVisitClick}>
                        <div className="flex items-start gap-5">
                          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center flex-shrink-0 transition-all duration-300 group-hover:scale-110 group-hover:shadow-lg">
                            <Building2 className="w-6 h-6 text-blue-600 transition-colors duration-300" />
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between mb-3">
                              <h4 className="text-lg font-semibold text-slate-800 group-hover:text-blue-600 transition-colors duration-300">{visit.customers?.name || 'Unknown Customer'}</h4>
                              <div className="flex items-center gap-2">
                                <Badge className={`${visit.status === 'completed' ? 'bg-green-100 text-green-700 border-green-200 group-hover:bg-green-200' : 'bg-amber-100 text-amber-700 border-amber-200 group-hover:bg-amber-200'} text-sm px-3 py-1 transition-all duration-300 group-hover:scale-105 border`}>
                                  {visit.status === 'completed' ? 'Completed' : 'In Progress'}
                                </Badge>
                                {visit.geofence_override_reason && (
                                  <Badge className="bg-orange-100 text-orange-700 border-orange-200 text-sm px-3 py-1 border">
                                    Override
                                  </Badge>
                                )}
                              </div>
                            </div>
                            
                            <div className="space-y-2 mb-4">
                              <div className="flex items-center gap-3 text-sm text-slate-600">
                                <Clock className="w-4 h-4" />
                                <span className="font-medium">{formatDateTime(visit.created_at)}</span>
                              </div>
                              
                              {visit.visit_address && (
                                <div className="flex items-start gap-3 text-sm text-slate-600">
                                  <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                                  <span className="line-clamp-2">{visit.visit_address}</span>
                                </div>
                              )}
                            </div>
                            
                            <div className="flex flex-wrap gap-3 text-sm mb-4">
                              {visit.order_value && (
                                <span className="bg-gradient-to-r from-emerald-50 to-green-50 text-emerald-700 px-3 py-1.5 rounded-lg border border-emerald-200 font-medium">
                                  Order: ₹{Number(visit.order_value).toLocaleString('en-IN')}
                                </span>
                              )}
                              {visit.visit_outcome && (
                                <span className="bg-gradient-to-r from-slate-50 to-gray-50 text-slate-700 px-3 py-1.5 rounded-lg border border-slate-200 font-medium">
                                  {visit.visit_outcome}
                                </span>
                              )}
                            </div>

                            {visit.notes && (
                              <div className="bg-gradient-to-r from-slate-50 to-gray-50 rounded-xl p-4 border border-slate-200">
                                <p className="text-sm text-slate-700 leading-relaxed">{visit.notes}</p>
                              </div>
                            )}
                          </div>
                        </div>
                        </Card>
                      );
                    })}
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>
      {/* Complete Visit Modal */}
      <CompleteVisitModal 
        isOpen={showCompleteVisitModal}
        onClose={() => {
          setShowCompleteVisitModal(false);
          setSelectedVisitId(null);
        }}
        onSuccess={loadVisits}
        visitId={selectedVisitId}
      />
    </div>
  );
}
