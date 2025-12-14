import React, { useEffect, useState } from 'react';
import { Card } from "@/components/ui/card.jsx";
import { ArrowLeft, MapPin, CheckCircle2, Camera } from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import { useNavigate, useParams } from 'react-router-dom';
import { useSupabase } from "../context/SupabaseContext.jsx";
import CameraCapture from "@/components/CameraCapture.jsx";
import { format } from "date-fns";
import { formatDateTime } from '../utils/dateUtils.js';

export default function VisitDetails() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { getVisitById, completeVisit, updateVisitNotes } = useSupabase();
  const [visit, setVisit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [outcome, setOutcome] = useState('');
  const [orderValue, setOrderValue] = useState('');
  const [checkoutData, setCheckoutData] = useState(null);
  const [saving, setSaving] = useState(false);
  const [savingNotes, setSavingNotes] = useState(false);
  const [showCompleteButton, setShowCompleteButton] = useState(false);
  const isCompleted = visit?.status === 'completed';
  const canComplete = !isCompleted && Boolean(checkoutData);

  useEffect(() => {
    const load = async () => {
      const data = await getVisitById(id);
      if (!data) {
        setError('Visit not found.');
      } else {
        setVisit(data);
        if (data.visit_outcome) setOutcome(data.visit_outcome);
        if (data.order_value) setOrderValue(data.order_value.toString());
      }
      setLoading(false);
    };
    load();
  }, [id, getVisitById]);

  const handleComplete = async () => {
    if (isCompleted) {
      setError('This visit is already completed.');
      return;
    }
    if (!checkoutData) {
      setError('Capture a checkout photo to complete the visit.');
      return;
    }
    try {
      setSaving(true);
      setError('');
      await completeVisit(id, {
        outcome,
        orderValue,
        checkoutLocation: checkoutData.location,
        photoData: checkoutData
      });
      navigate('/my-visits');
    } catch (err) {
      setError(err.message || 'Failed to complete visit.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveNotes = async () => {
    if (!visit) return;
    try {
      setSavingNotes(true);
      setError('');
      await updateVisitNotes(visit.id, visit.notes || '');
    } catch (err) {
      setError(err.message || 'Failed to save notes.');
    } finally {
      setSavingNotes(false);
    }
  };

  const handlePhotoCapture = (data) => {
    setCheckoutData(data);
    setShowCompleteButton(true);
  };

  const handleRetakePhoto = () => {
    setCheckoutData(null);
    setShowCompleteButton(false);
  };

  const handleNotesChange = (e) => {
    setVisit((prev) => ({ ...prev, notes: e.target.value }));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-6 pb-12">
          <div className="flex items-center gap-3 mb-3">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => navigate('/my-visits')}
              className="text-white hover:bg-white/10"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-semibold text-white">Complete Visit</h1>
              {visit && (
                <p className="text-sm text-white/80">
                  {visit.customers?.name || 'Customer'} • {formatDateTime(visit.created_at)}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 -mt-8 pb-12 space-y-4">
        {error && (
          <div className="bg-red-50 text-red-700 border border-red-100 px-3 py-2 rounded-lg text-sm">
            {error}
          </div>
        )}

        {loading ? (
          <Card className="p-6 border border-slate-100 shadow-sm text-center text-slate-500">
            Loading visit...
          </Card>
        ) : visit ? (
            <>
            <Card className="card-surface p-6 shadow-lg">
              <h3 className="font-semibold text-slate-800 mb-3">Summary</h3>
              <div className="space-y-2 text-sm text-slate-600">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className={`w-4 h-4 mt-0.5 ${visit.status === 'completed' ? 'text-emerald-600' : 'text-amber-500'}`} />
                  <span>Status: {visit.status || 'in_progress'}</span>
                </div>
              </div>
            </Card>

            <Card className="card-surface p-6 shadow-lg">
              <h3 className="font-semibold text-slate-800 mb-3">Complete Visit</h3>
              {isCompleted ? (
                <div className="space-y-3 text-sm text-slate-700">
                  <div className="flex items-start gap-2">
                    <span className="text-xs uppercase text-slate-500 w-24">Purpose</span>
                    <span className="font-medium text-slate-900">{visit.visit_purpose || '—'}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-xs uppercase text-slate-500 w-24">Outcome</span>
                    <span className="font-medium text-slate-900">{visit.visit_outcome || '—'}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-xs uppercase text-slate-500 w-24">Notes</span>
                    <span className="text-slate-800 whitespace-pre-line">{visit.notes || '—'}</span>
                  </div>
                  {visit.checkout_photo_url && (
                    <div className="mt-3">
                      <p className="text-xs uppercase text-slate-500 mb-1">Checkout Photo</p>
                      <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-50 max-w-md">
                        <img
                          src={visit.checkout_photo_url}
                          alt="Checkout capture"
                          className="w-full h-auto object-cover"
                        />
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="space-y-1">
                    <span className="text-xs text-slate-500">Purpose</span>
                    <p className="text-sm font-medium text-slate-800 px-1">
                      {visit.visit_purpose || '—'}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs text-slate-500">Outcome</span>
                    <select
                      value={outcome}
                      onChange={(e) => setOutcome(e.target.value)}
                      className="w-full h-10 px-3 py-2 border border-slate-300 rounded-md bg-white text-sm"
                    >
                      <option value="">Select outcome</option>
                      <option value="successful">Successful</option>
                      <option value="pending">Pending</option>
                      <option value="order_received">Order Received</option>
                      <option value="follow_up_required">Follow-up Required</option>
                      <option value="no_show">No Show</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs text-slate-500">Notes</span>
                    <textarea
                      value={visit.notes || ''}
                      onChange={handleNotesChange}
                      className="w-full min-h-[96px] px-3 py-2 border border-slate-300 rounded-md bg-white text-sm"
                      placeholder="Summary, next steps, blockers..."
                    />
                  </div>
                  <div className="flex justify-end">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleSaveNotes}
                      disabled={savingNotes}
                      className="border-slate-300"
                    >
                      {savingNotes ? 'Saving...' : 'Save Notes'}
                    </Button>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm font-semibold text-slate-800">Checkout Photo</p>
                    <p className="text-xs text-slate-500">Checkout photo is required to finish.</p>
                    {!checkoutData ? (
                      <CameraCapture
                        onCapture={handlePhotoCapture}
                        buttonText="Take Photo"
                        required
                        disabled={!outcome}
                      />
                    ) : (
                      <div className="flex items-center justify-between bg-emerald-50 text-emerald-800 px-3 py-2 rounded-lg border border-emerald-100">
                        <span className="text-sm font-medium">Photo captured</span>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="border-emerald-200 text-emerald-800"
                          onClick={handleRetakePhoto}
                        >
                          Retake
                        </Button>
                      </div>
                    )}
                  </div>
                  {showCompleteButton && (
                    <Button
                      onClick={handleComplete}
                      className="w-full bg-blue-600 hover:bg-blue-700"
                      disabled={saving || !canComplete}
                    >
                      {saving ? 'Saving...' : 'Complete Visit'}
                    </Button>
                  )}
                </div>
              )}
            </Card>
          </>
        ) : (
          <Card className="p-6 border border-slate-100 shadow-sm text-center text-slate-500">
            Visit not found.
          </Card>
        )}
      </div>
    </div>
  );
}
