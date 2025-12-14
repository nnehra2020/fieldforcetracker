import React, { useState, useEffect } from 'react';
import { useSupabase } from '../context/SupabaseContext.jsx';
import { Card } from "@/components/ui/card.jsx";
import { Badge } from "@/components/ui/badge.jsx";
import { MapPin, Clock, ArrowLeft, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';

export default function MyVisits() {
  const { getTodayVisits } = useSupabase();
  const [visits, setVisits] = useState([]);
  const [selectedVisit, setSelectedVisit] = useState(null);
  
  useEffect(() => {
    loadVisits();
  }, []);
  
  const loadVisits = async () => {
    const data = await getTodayVisits();
    setVisits(data);
  };
  const navigate = useNavigate();

  const groupedVisits = visits.reduce((acc, visit) => {
    const date = visit.created_at.split('T')[0];
    if (!acc[date]) acc[date] = [];
    acc[date].push(visit);
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 pb-12">
          <div className="flex items-center gap-3 mb-3">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => navigate('/employee-dashboard')}
              className="text-white hover:bg-white/10"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-semibold text-white">Visit History</h1>
            </div>
          </div>
        </div>
      </div>

      {/* Visits List */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 -mt-8 pb-12">
        {Object.keys(groupedVisits).length === 0 ? (
          <Card className="p-12 border border-slate-100 shadow-md text-center card-surface">
            <div className="w-16 h-16 rounded-full bg-slate-100 mx-auto flex items-center justify-center mb-4">
              <Clock className="w-8 h-8 text-slate-300" />
            </div>
            <h3 className="font-semibold text-slate-800 mb-2">No visits yet</h3>
            <p className="text-slate-500 mb-4">Start logging your customer visits</p>
            <Button onClick={() => navigate('/new-visit')} className="bg-blue-600 hover:bg-blue-700">
              Log First Visit
            </Button>
          </Card>
        ) : (
          <div className="space-y-6">
            {Object.entries(groupedVisits)
              .sort(([a], [b]) => new Date(b) - new Date(a))
              .flatMap(([, dateVisits]) => dateVisits)
              .map((visit) => (
                <Card key={visit.id} className="card-surface p-5 shadow-md hover:shadow-lg transition-all rounded-xl cursor-pointer" onClick={() => setSelectedVisit(visit)}>
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                      <Building2 className="w-5 h-5 text-blue-600" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-semibold text-slate-800">{visit.customers?.name || 'Unknown Customer'}</h4>
                        <div className="flex items-center gap-2">
                          <Badge className={`${visit.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'} text-xs`}>
                            {visit.status === 'completed' ? 'Completed' : 'In Progress'}
                          </Badge>
                          {visit.geofence_override_reason && (
                            <Badge className="bg-amber-100 text-amber-700 text-xs">
                              Override
                            </Badge>
                          )}
                        </div>
                      </div>
                      
                      <div className="space-y-1 mb-3">
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <Clock className="w-3 h-3" />
                          {format(new Date(visit.created_at), 'dd MMM yyyy, hh:mm a')}
                        </div>
                        
                        {visit.visit_address && (
                          <div className="flex items-start gap-2 text-sm text-slate-600">
                            <MapPin className="w-3 h-3 mt-0.5 flex-shrink-0" />
                            <span className="truncate">{visit.visit_address}</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex flex-wrap gap-2 text-xs text-slate-600 mb-2">
                        {visit.order_value && (
                          <span className="bg-indigo-50 text-indigo-700 px-2 py-1 rounded-md">
                            Order: ₹{Number(visit.order_value).toLocaleString('en-IN')}
                          </span>
                        )}
                        {visit.visit_outcome && (
                          <span className="bg-slate-100 text-slate-700 px-2 py-1 rounded-md">
                            Outcome: {visit.visit_outcome}
                          </span>
                        )}
                      </div>

                      {visit.notes && (
                        <div className="bg-slate-50 rounded-lg p-3">
                          <p className="text-sm text-slate-700">{visit.notes}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
          </div>
        )}
      </div>
      {selectedVisit && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-start justify-center px-4 py-10 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl p-6 relative">
            <button
              className="absolute top-4 right-4 text-slate-500 hover:text-slate-700"
              onClick={() => setSelectedVisit(null)}
            >
              ×
            </button>
            <div className="flex items-start gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                <Building2 className="w-5 h-5 text-blue-600" />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-xl font-semibold text-slate-900">{selectedVisit.customers?.name || 'Unknown Customer'}</h2>
                <p className="text-sm text-slate-600">{format(new Date(selectedVisit.created_at), 'dd MMM yyyy, hh:mm a')}</p>
              </div>
              <Badge className={`${selectedVisit.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'} text-xs`}>
                {selectedVisit.status === 'completed' ? 'Completed' : 'In Progress'}
              </Badge>
            </div>
            <div className="space-y-3 text-sm text-slate-700">
              {selectedVisit.visit_address && (
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 mt-0.5 text-slate-500" />
                  <span>{selectedVisit.visit_address}</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-slate-500" />
                <span>{format(new Date(selectedVisit.created_at), 'dd MMM yyyy, hh:mm a')}</span>
              </div>
              <div className="flex flex-wrap gap-2 text-xs text-slate-600">
                {selectedVisit.order_value && (
                  <span className="bg-indigo-50 text-indigo-700 px-2 py-1 rounded-md">
                    Order: ₹{Number(selectedVisit.order_value).toLocaleString('en-IN')}
                  </span>
                )}
                {selectedVisit.visit_outcome && (
                  <span className="bg-slate-100 text-slate-700 px-2 py-1 rounded-md">
                    Outcome: {selectedVisit.visit_outcome}
                  </span>
                )}
              </div>
              {selectedVisit.notes && (
                <div className="bg-slate-50 rounded-lg p-3">
                  <p className="text-sm text-slate-700 whitespace-pre-line">{selectedVisit.notes}</p>
                </div>
              )}
              {selectedVisit.checkout_photo_url && (
                <div>
                  <p className="text-xs uppercase text-slate-500 mb-2">Checkout Photo</p>
                  <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-50 max-w-md">
                    <img
                      src={selectedVisit.checkout_photo_url}
                      alt="Visit checkout"
                      className="w-full h-auto object-cover"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
