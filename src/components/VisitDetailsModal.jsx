import React, { useState } from 'react';
import { Card } from "@/components/ui/card.jsx";
import { Button } from "@/components/ui/button.jsx";
import { X, MapPin, CheckCircle2, Camera, Building2, Clock, User, AlertTriangle } from "lucide-react";
import { formatDateTime } from '../utils/dateUtils.js';

export default function VisitDetailsModal({ visit, isOpen, onClose, onResolveAlert }) {
  const [adminComment, setAdminComment] = useState('');
  const [resolving, setResolving] = useState(false);
  
  if (!isOpen || !visit) return null;

  const isCompleted = visit.status === 'completed';
  const isUnverified = !visit.is_verified;
  
  const handleResolveAlert = async () => {
    if (!adminComment.trim()) return;
    setResolving(true);
    try {
      await onResolveAlert(visit.id, adminComment);
      // Don't close modal, just update the visit data
      visit.geofence_override_reason = adminComment;
      visit.is_verified = true;
      visit.geofence_status = 'override';
      setAdminComment('');
    } catch (error) {
      console.error('Failed to resolve alert:', error);
    } finally {
      setResolving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6 rounded-t-2xl">
          <div className="flex items-center gap-3">
            <Building2 className="w-6 h-6" />
            <div>
              <h2 className="text-xl font-semibold">{visit.customers?.name || 'Customer Visit'}</h2>
              <p className="text-blue-100 text-sm">{formatDateTime(visit.created_at)}</p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          {/* Visit Info */}
          <Card className="p-4 border border-slate-200">
            <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
              <User className="w-4 h-4" />
              Visit Information
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Employee:</span>
                <span className="font-medium">{visit.users?.name || visit.users?.email || 'Unknown'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Customer:</span>
                <span className="font-medium">{visit.customers?.name || 'Unknown'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Visit Type:</span>
                <span className="font-medium">{visit.visit_type || '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Purpose:</span>
                <span className="font-medium">{visit.visit_purpose || '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Status:</span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  isCompleted ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                }`}>
                  {isCompleted ? 'Completed' : 'In Progress'}
                </span>
              </div>
            </div>
          </Card>

          {/* Location Info */}
          <Card className="p-4 border border-slate-200">
            <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              Location Details
            </h3>
            <div className="space-y-2 text-sm">
              <div>
                <span className="text-slate-600">Visit Address:</span>
                <p className="text-slate-800 mt-1">{visit.visit_address || 'Address not available'}</p>
              </div>
              {visit.distance_from_customer != null && (
                <div className="flex justify-between">
                  <span className="text-slate-600">Distance from Customer:</span>
                  <span className="font-medium">
                    {visit.distance_from_customer >= 1000 
                      ? `${(visit.distance_from_customer/1000).toFixed(2)} km`
                      : `${visit.distance_from_customer} m`
                    }
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-600">Verification Status:</span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  visit.is_verified ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                }`}>
                  {visit.is_verified ? 'Verified' : 'Not Verified'}
                </span>
              </div>
            </div>
          </Card>

          {/* Visit Details */}
          {(visit.visit_outcome || visit.order_value || visit.notes) && (
            <Card className="p-4 border border-slate-200">
              <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                Visit Outcome
              </h3>
              <div className="space-y-3 text-sm">
                {visit.visit_outcome && (
                  <div>
                    <span className="text-slate-600">Outcome:</span>
                    <p className="font-medium text-slate-800 mt-1">{visit.visit_outcome}</p>
                  </div>
                )}
                {visit.order_value && (
                  <div>
                    <span className="text-slate-600">Order Value:</span>
                    <p className="font-medium text-emerald-700 mt-1">₹{Number(visit.order_value).toLocaleString('en-IN')}</p>
                  </div>
                )}
                {visit.notes && (
                  <div>
                    <span className="text-slate-600">Notes:</span>
                    <p className="text-slate-800 mt-1 whitespace-pre-line">{visit.notes}</p>
                  </div>
                )}
              </div>
            </Card>
          )}

          {/* Admin Review Section */}
          {(isUnverified || visit.geofence_override_reason) && (
            <Card className={`p-4 border-2 ${
              isUnverified ? 'border-red-200 bg-red-50' : 'border-amber-200 bg-amber-50'
            }`}>
              <h3 className={`font-semibold mb-3 flex items-center gap-2 ${
                isUnverified ? 'text-red-800' : 'text-amber-800'
              }`}>
                <AlertTriangle className="w-4 h-4" />
                {isUnverified ? 'Admin Review Required' : 'Admin Review'}
              </h3>
              <div className="space-y-3">
                <div>
                  <label className={`text-sm font-medium mb-2 block ${
                    isUnverified ? 'text-red-700' : 'text-amber-700'
                  }`}>
                    Admin Comments {isUnverified ? '*' : ''}
                  </label>
                  {visit.geofence_override_reason && !isUnverified ? (
                    <div className="p-3 bg-white border border-amber-300 rounded-md text-sm text-amber-800">
                      {visit.geofence_override_reason}
                    </div>
                  ) : (
                    <textarea
                      value={adminComment}
                      onChange={(e) => setAdminComment(e.target.value)}
                      placeholder="Add your review comments for this location alert..."
                      className="w-full h-20 px-3 py-2 border border-red-300 rounded-md text-sm focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    />
                  )}
                </div>
                {isUnverified && (
                  <Button
                    onClick={handleResolveAlert}
                    disabled={!adminComment.trim() || resolving}
                    className="bg-red-600 hover:bg-red-700 text-white"
                  >
                    {resolving ? 'Resolving...' : 'Resolve Alert'}
                  </Button>
                )}
              </div>
            </Card>
          )}

          {/* Photos */}
          {(visit.photo_url || visit.checkout_photo_url) && (
            <Card className="p-4 border border-slate-200">
              <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                <Camera className="w-4 h-4" />
                Photos
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {visit.photo_url && (
                  <div>
                    <p className="text-xs text-slate-600 mb-2">Check-in Photo</p>
                    <img
                      src={visit.photo_url}
                      alt="Check-in"
                      className="w-full h-32 object-cover rounded-lg border border-slate-200"
                    />
                  </div>
                )}
                {visit.checkout_photo_url && (
                  <div>
                    <p className="text-xs text-slate-600 mb-2">Check-out Photo</p>
                    <img
                      src={visit.checkout_photo_url}
                      alt="Check-out"
                      className="w-full h-32 object-cover rounded-lg border border-slate-200"
                    />
                  </div>
                )}
              </div>
            </Card>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 bg-slate-50 border-t flex justify-end rounded-b-2xl">
          <Button onClick={onClose} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2">
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}