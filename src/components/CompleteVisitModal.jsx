import React, { useState, useEffect } from 'react';
import { useSupabase } from '../context/SupabaseContext.jsx';
import { Button } from "@/components/ui/button.jsx";
import { Card } from "@/components/ui/card.jsx";
import { Label } from "@/components/ui/label.jsx";
import { Textarea } from "@/components/ui/textarea.jsx";
import { X, CheckCircle2, Camera, Save } from "lucide-react";
import CameraCapture from "@/components/CameraCapture.jsx";
import { formatDateTime } from '../utils/dateUtils.js';

export default function CompleteVisitModal({ isOpen, onClose, onSuccess, visitId }) {
  const { getVisitById, completeVisit, updateVisitNotes } = useSupabase();
  const [visit, setVisit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [outcome, setOutcome] = useState('');
  const [orderValue, setOrderValue] = useState('');
  const [checkoutData, setCheckoutData] = useState(null);
  const [saving, setSaving] = useState(false);
  const [savingNotes, setSavingNotes] = useState(false);
  const [error, setError] = useState('');
  const [originalNotes, setOriginalNotes] = useState('');

  const isCompleted = visit?.status === 'completed';
  const canComplete = !isCompleted && Boolean(checkoutData) && Boolean(outcome);

  useEffect(() => {
    if (!isOpen || !visitId) return;
    
    const loadVisit = async () => {
      setLoading(true);
      try {
        const data = await getVisitById(visitId);
        if (!data) {
          setError('Visit not found.');
        } else {
          setVisit(data);
          setOriginalNotes(data.notes || '');
          if (data.visit_outcome) setOutcome(data.visit_outcome);
          if (data.order_value) setOrderValue(data.order_value.toString());
        }
      } catch (err) {
        setError('Failed to load visit details.');
      } finally {
        setLoading(false);
      }
    };
    
    loadVisit();
  }, [isOpen, visitId, getVisitById]);

  // Reset form when modal closes
  useEffect(() => {
    if (!isOpen) {
      setVisit(null);
      setOutcome('');
      setOrderValue('');
      setCheckoutData(null);
      setError('');
      setLoading(true);
      setOriginalNotes('');
    }
  }, [isOpen]);

  const handleComplete = async () => {
    if (isCompleted) {
      setError('This visit is already completed.');
      return;
    }
    if (!checkoutData) {
      setError('Capture a checkout photo to complete the visit.');
      return;
    }
    if (!outcome) {
      setError('Please select a visit outcome.');
      return;
    }

    try {
      setSaving(true);
      setError('');
      await completeVisit(visitId, {
        outcome,
        orderValue,
        checkoutLocation: checkoutData.location,
        photoData: checkoutData
      });
      
      onSuccess?.();
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to complete visit.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveNotes = async () => {
    if (!visit) return;
    const currentNotes = visit.notes || '';
    if (currentNotes === originalNotes) return; // No changes to save
    
    try {
      setSavingNotes(true);
      setError('');
      await updateVisitNotes(visit.id, currentNotes);
      setOriginalNotes(currentNotes); // Update original after successful save
    } catch (err) {
      setError(err.message || 'Failed to save notes.');
    } finally {
      setSavingNotes(false);
    }
  };

  return (
    <div className={`fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 transition-all duration-300 ${isOpen ? 'opacity-100 backdrop-blur-sm' : 'opacity-0 pointer-events-none backdrop-blur-none'}`}>
      <div className={`bg-white rounded-2xl shadow-2xl w-full max-w-2xl h-[90vh] flex flex-col overflow-hidden transform transition-all duration-500 ease-out ${isOpen ? 'scale-100 translate-y-0 opacity-100' : 'scale-95 translate-y-8 opacity-0'}`}>
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-600 to-green-600 text-white p-6 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-400/20 to-green-400/20 animate-pulse" />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6" />
              <h2 className="text-xl font-semibold">{isCompleted ? 'Visit Details' : 'Complete Visit'}</h2>
            </div>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onClose();
              }}
              className="text-white hover:bg-white/10 relative z-10"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
          {visit && (
            <p className="text-emerald-100 mt-2">
              {visit.customers?.name || 'Customer'} • {formatDateTime(visit.created_at)}
            </p>
          )}
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">
          {error && (
            <div className="bg-red-50 text-red-700 border border-red-100 px-4 py-3 rounded-lg text-sm mb-6 flex items-start gap-2">
              <div className="w-4 h-4 rounded-full bg-red-200 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {loading ? (
            <div className="text-center py-8">
              <p className="text-slate-600">Loading visit details...</p>
            </div>
          ) : visit ? (
            <div className="space-y-6">
              
              {/* Visit Summary */}
              <Card className="p-4 border border-slate-200 transition-all duration-300 hover:shadow-md hover:border-emerald-200">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 rounded-lg bg-emerald-50 transition-colors duration-200">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  </div>
                  <h3 className="font-medium text-slate-800">Visit Summary</h3>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className={`w-4 h-4 ${visit.status === 'completed' ? 'text-emerald-600' : 'text-amber-500'}`} />
                    <span className="text-slate-600">Status: </span>
                    <span className="font-medium">{visit.status === 'completed' ? 'Completed' : 'In Progress'}</span>
                  </div>
                  {visit.visit_purpose && (
                    <div className="flex gap-2">
                      <span className="text-slate-600">Purpose: </span>
                      <span className="font-medium">{visit.visit_purpose}</span>
                    </div>
                  )}
                </div>
              </Card>

              {isCompleted ? (
                /* Completed Visit Display */
                <Card className="p-4 border border-slate-200">
                  <h3 className="font-medium text-slate-800 mb-4">Visit Completed</h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex gap-2">
                      <span className="text-slate-600 w-20">Outcome:</span>
                      <span className="font-medium">{visit.visit_outcome || '—'}</span>
                    </div>
                    {visit.order_value && (
                      <div className="flex gap-2">
                        <span className="text-slate-600 w-20">Order Value:</span>
                        <span className="font-medium">₹{Number(visit.order_value).toLocaleString('en-IN')}</span>
                      </div>
                    )}
                    <div className="flex gap-2">
                      <span className="text-slate-600 w-20">Notes:</span>
                      <span className="text-slate-800 whitespace-pre-line">{visit.notes || '—'}</span>
                    </div>
                    {visit.checkout_photo_url && (
                      <div className="mt-3">
                        <p className="text-slate-600 mb-2">Checkout Photo:</p>
                        <div className="rounded-lg overflow-hidden border border-slate-200 bg-slate-50 max-w-sm">
                          <img
                            src={visit.checkout_photo_url}
                            alt="Checkout capture"
                            className="w-full h-auto object-cover"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </Card>
              ) : (
                /* Complete Visit Form */
                <>
                  {/* Visit Outcome */}
                  <div className="space-y-3 transition-all duration-300">
                    <Label htmlFor="outcome">Visit Outcome *</Label>
                    <select
                      id="outcome"
                      value={outcome}
                      onChange={(e) => setOutcome(e.target.value)}
                      className="w-full h-10 px-3 py-2 border border-slate-300 rounded-md bg-white text-sm transition-all duration-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
                      disabled={saving || savingNotes}
                      required
                    >
                      <option value="">Select outcome</option>
                      <option value="successful">Successful</option>
                      <option value="pending">Pending</option>
                      <option value="order_received">Order Received</option>
                      <option value="follow_up_required">Follow-up Required</option>
                      <option value="no_show">No Show</option>
                    </select>
                  </div>

                  {/* Order Value */}
                  <div className="space-y-3 transition-all duration-300">
                    <Label htmlFor="orderValue">Order Value (₹)</Label>
                    <input
                      id="orderValue"
                      type="number"
                      placeholder="0"
                      value={orderValue}
                      onChange={(e) => setOrderValue(e.target.value)}
                      className="w-full h-10 px-3 py-2 border border-slate-300 rounded-md bg-white text-sm transition-all duration-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
                      disabled={saving || savingNotes}
                    />
                  </div>

                  {/* Visit Notes */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="notes">Visit Notes</Label>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleSaveNotes}
                        disabled={savingNotes}
                        className="text-xs"
                      >
                        {savingNotes ? 'Saving...' : 'Save Notes'}
                      </Button>
                    </div>
                    <Textarea
                      id="notes"
                      value={visit.notes || ''}
                      onChange={(e) => setVisit(prev => ({ ...prev, notes: e.target.value }))}
                      disabled={saving || savingNotes}
                      placeholder="Summary, next steps, blockers..."
                      rows={3}
                      className="transition-all duration-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
                    />
                  </div>

                  {/* Checkout Photo */}
                  <Card className="p-4 border border-slate-200">
                    <div className="flex items-center gap-3 mb-3">
                      <Camera className="w-5 h-5 text-emerald-600" />
                      <h3 className="font-medium text-slate-800">Checkout Photo *</h3>
                    </div>
                    <p className="text-xs text-slate-500 mb-3">Required to complete the visit</p>
                    
                    {!checkoutData ? (
                      <CameraCapture
                        onCapture={(data) => setCheckoutData(data)}
                        buttonText="Take Checkout Photo"
                        required
                        disabled={!outcome}
                      />
                    ) : (
                      <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 text-emerald-700">
                            <Camera className="w-4 h-4" />
                            <span className="font-medium text-sm">Photo Captured</span>
                          </div>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setCheckoutData(null)}
                            className="border-emerald-200 text-emerald-700 h-8 text-xs"
                          >
                            Retake
                          </Button>
                        </div>
                      </div>
                    )}
                  </Card>
                </>
              )}

            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-slate-600">Visit not found.</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 bg-slate-50 border-t flex gap-3 justify-end">
          <Button 
            type="button"
            variant="outline" 
            onClick={onClose}
          >
            {isCompleted ? 'Close' : 'Cancel'}
          </Button>
          {!isCompleted && (
            <Button 
              onClick={handleComplete}
              disabled={!canComplete || saving}
              className={`bg-emerald-600 hover:bg-emerald-700 transition-all duration-300 transform hover:scale-105 ${canComplete ? 'animate-pulse' : ''}`}
            >
              {saving ? (
                <>
                  <div className="w-4 h-4 animate-spin rounded-full border-2 border-white border-t-transparent mr-2" />
                  Completing...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Complete Visit
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}