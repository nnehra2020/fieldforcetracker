import React, { useState, useEffect, useMemo } from 'react';
import { useSupabase } from '../context/SupabaseContext.jsx';
import { useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button.jsx";
import { Card } from "@/components/ui/card.jsx";
import { Label } from "@/components/ui/label.jsx";
import { Textarea } from "@/components/ui/textarea.jsx";
import { ArrowLeft, Building2, Save, Camera, MapPin, Users, Package, Wrench } from "lucide-react";
import CameraCapture from "@/components/CameraCapture.jsx";
import { geocodeAddress } from "@/utils/geocode.js";

export default function EnhancedNewVisit() {
  const { customers, addVisit, getTodayAttendance, loadCustomers, updateCustomer } = useSupabase();
  const navigate = useNavigate();
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [visitType, setVisitType] = useState('');
  const [visitPurpose, setVisitPurpose] = useState('');
  const [outcome, setOutcome] = useState('');
  const [orderValue, setOrderValue] = useState('');
  const [notes, setNotes] = useState('');
  const [photoData, setPhotoData] = useState(null);
  const [requirements, setRequirements] = useState('');
  const [attendanceAllowed, setAttendanceAllowed] = useState(false);
  const [blockingMessage, setBlockingMessage] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [autoFixStatus, setAutoFixStatus] = useState('');
  const [autoFixAttempted, setAutoFixAttempted] = useState(false);
  const [useFrontCamera, setUseFrontCamera] = useState(false);

  const visitTypes = [
    { id: 'sales_call', name: 'Sales Call', icon: Users },
    { id: 'service_visit', name: 'Service Visit', icon: Wrench },
    { id: 'delivery', name: 'Parts Delivery', icon: Package },
    { id: 'demo', name: 'Product Demo', icon: Building2 }
  ];

  const handlePhotoCapture = (capturedData) => {
    setPhotoData(capturedData);
  };

  useEffect(() => {
    const checkAttendance = async () => {
      try {
        const todayAttendance = await getTodayAttendance();
        if (!todayAttendance) {
          setBlockingMessage('Please check in before logging a visit.');
          return;
        }
        if (todayAttendance.check_out_time) {
          setBlockingMessage('You have checked out. Visits cannot be logged after checkout.');
          return;
        }
        setAttendanceAllowed(true);
      } catch (error) {
        console.error('Attendance check failed:', error);
        setBlockingMessage('Unable to verify attendance. Please try again.');
      }
    };
    checkAttendance();
    if (!customers || customers.length === 0) {
      loadCustomers();
    }
  }, [getTodayAttendance, customers, loadCustomers]);

  useEffect(() => {
    setAutoFixAttempted(false);
    setAutoFixStatus('');
  }, [selectedCustomer]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!selectedCustomer || !visitType || !photoData) return;

    try {
      const created = await addVisit({
        customerId: selectedCustomer,
        visitType,
        visitPurpose,
        outcome,
        orderValue,
        notes,
        requirements,
        visitLocation: photoData.location,
        photoData,
        overrideReason: null
      });
      if (created?.id) {
        navigate(`/visit/${created.id}`);
      } else {
        navigate('/');
      }
    } catch (error) {
      setSubmitError(error.message || 'Failed to save visit. If this includes a photo upload error, ensure the "visit-photos" bucket exists and is public or has auth insert policy.');
    }
  };

  const selectedCustomerData = customers.find(c => c.id === selectedCustomer);

  const haversineMeters = (lat1, lon1, lat2, lon2) => {
    if ([lat1, lon1, lat2, lon2].some(v => v == null || Number.isNaN(Number(v)))) return null;
    const R = 6371e3;
    const φ1 = Number(lat1) * Math.PI/180;
    const φ2 = Number(lat2) * Math.PI/180;
    const Δφ = (Number(lat2) - Number(lat1)) * Math.PI/180;
    const Δλ = (Number(lon2) - Number(lon1)) * Math.PI/180;
    const a = Math.sin(Δφ/2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ/2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return Math.round(R * c);
  };

  const distanceMeters = useMemo(() => {
    return selectedCustomerData && photoData?.location
      ? haversineMeters(
          selectedCustomerData.latitude,
          selectedCustomerData.longitude,
          photoData.location.latitude,
          photoData.location.longitude
        )
      : null;
  }, [selectedCustomerData?.latitude, selectedCustomerData?.longitude, photoData?.location?.latitude, photoData?.location?.longitude]);

  const geofenceStatus = useMemo(() => {
    if (distanceMeters == null) return null;
    if (distanceMeters <= 200) return { label: 'Inside 200m geofence', color: 'text-emerald-700 bg-emerald-50' };
    if (distanceMeters <= 500) return { label: 'Nearby (200-500m)', color: 'text-amber-700 bg-amber-50' };
    return { label: 'Outside geofence (>500m)', color: 'text-red-700 bg-red-50' };
  }, [distanceMeters]);
  const canChooseType = Boolean(selectedCustomer);
  const canCapture = canChooseType && Boolean(visitType);
  const canFillDetails = canCapture && Boolean(photoData);
  const canSubmit = selectedCustomer && visitType && photoData;

  useEffect(() => {
    const refreshCustomerCoords = async () => {
      if (!selectedCustomerData || !photoData?.location || distanceMeters == null || distanceMeters <= 200 || autoFixAttempted) return;
      const street = (selectedCustomerData.address || '').split(',')[0] || '';
      const postal = selectedCustomerData.postal_code || selectedCustomerData.postalCode || '';
      setAutoFixAttempted(true);
      setAutoFixStatus('Revalidating customer location from address...');
      try {
        const result = await geocodeAddress({
          street,
          city: selectedCustomerData.city,
          state: selectedCustomerData.state,
          postalCode: postal,
          country: selectedCustomerData.country
        });

        if (result) {
          const correctedDistance = haversineMeters(
            photoData.location.latitude,
            photoData.location.longitude,
            result.lat,
            result.lon
          );
          if (correctedDistance != null && correctedDistance <= 200) {
            await updateCustomer(selectedCustomerData.id, {
              name: selectedCustomerData.name,
              address: selectedCustomerData.address,
              phone: selectedCustomerData.phone,
              type: selectedCustomerData.type,
              city: selectedCustomerData.city,
              state: selectedCustomerData.state,
              postalCode: postal,
              country: selectedCustomerData.country,
              contactPerson: selectedCustomerData.contact_person || selectedCustomerData.contactPerson,
              email: selectedCustomerData.email,
              latitude: result.lat,
              longitude: result.lon
            });
            await loadCustomers();
            setAutoFixStatus('Customer coordinates auto-corrected from address geocode.');
            return;
          }
        }
        setAutoFixStatus('Address geocode is outside the 200m radius. Please verify the customer location.');
      } catch (err) {
        setAutoFixStatus('Auto-correction failed. Please review this customer location.');
      }
    };
    refreshCustomerCoords();
  }, [selectedCustomerData?.id, photoData?.location?.latitude, photoData?.location?.longitude, distanceMeters, autoFixAttempted, updateCustomer, loadCustomers]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {!attendanceAllowed ? (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 text-center text-slate-600">
          <p className="mb-4">{blockingMessage || 'Checking attendance...'}</p>
          <Button variant="outline" onClick={() => navigate('/employee-dashboard')}>
            Go to Dashboard
          </Button>
        </div>
      ) : (
        <>
          {/* Header */}
          <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-6 pb-12">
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
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-300"></p>
                  <h1 className="text-2xl font-semibold text-white">New Customer Visit</h1>
                </div>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="max-w-3xl mx-auto px-4 sm:px-6 -mt-8 pb-12">
            <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Customer Selection */}
          <Card className="card-surface p-6 shadow-lg">
            <div className="flex items-center gap-3 mb-4">
              <Building2 className="w-5 h-5 text-blue-600" />
              <h3 className="font-semibold text-slate-800">Select Customer</h3>
            </div>
            
            <div className="space-y-3">
              <Label htmlFor="customer">Automotive Client *</Label>
              <select
                id="customer"
                value={selectedCustomer}
                onChange={(e) => setSelectedCustomer(e.target.value)}
                className="w-full h-12 px-3 py-2 border border-slate-300 rounded-md bg-white text-sm"
                required
              >
                <option value="">Choose a client</option>
                {customers.map(customer => (
                  <option key={customer.id} value={customer.id}>
                    {customer.name} - {customer.type}
                  </option>
                ))}
              </select>
            </div>
          </Card>

          {/* Visit Type */}
          <Card className={`card-surface p-6 shadow-lg transition ${!canChooseType ? 'opacity-60 pointer-events-none' : ''}`}>
            <div className="space-y-4">
              <Label>Visit Type *</Label>
              <div className="grid grid-cols-2 gap-3">
                {visitTypes.map(type => {
                  const IconComponent = type.icon;
                  return (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => setVisitType(type.id)}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        visitType === type.id 
                          ? 'border-blue-500 bg-blue-50' 
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <IconComponent className="w-6 h-6 mx-auto mb-2 text-slate-600" />
                      <p className="text-sm font-medium">{type.name}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          </Card>

          {/* Photo Capture with Location */}
          <Card className={`card-surface p-6 shadow-lg transition ${!canCapture ? 'opacity-60 pointer-events-none' : ''}`}>
            <div className="flex items-center gap-3 mb-4">
              <Camera className="w-5 h-5 text-green-600" />
              <h3 className="font-semibold text-slate-800">Visit Photo *</h3>
            </div>
            <div className="flex items-center justify-end gap-2 mb-2">
              <label htmlFor="frontCamera" className="text-sm text-slate-600">Front camera</label>
              <input
                id="frontCamera"
                type="checkbox"
                checked={useFrontCamera}
                onChange={(e) => setUseFrontCamera(e.target.checked)}
              />
            </div>
            {canCapture ? (
              <CameraCapture 
                onCapture={handlePhotoCapture}
                buttonText="Take Photo"
                required={true}
                facingMode={useFrontCamera ? 'user' : 'environment'}
              />
            ) : (
              <p className="text-sm text-slate-500">Select customer and visit type to enable capture.</p>
            )}
          </Card>

          {/* Visit Purpose */}
          <Card className={`card-surface p-6 shadow-lg transition ${!canCapture ? 'opacity-60 pointer-events-none' : ''}`}>
            <div className="space-y-3">
              <Label htmlFor="purpose">Visit Purpose</Label>
              <select
                id="purpose"
                value={visitPurpose}
                onChange={(e) => setVisitPurpose(e.target.value)}
                className="w-full h-10 px-3 py-2 border border-slate-300 rounded-md bg-white text-sm"
                disabled={!canCapture}
              >
                <option value="">Select purpose</option>
                <option value="lead_generation">Lead Generation</option>
                <option value="requirement_discussion">Requirement Discussion</option>
                <option value="quotation_submission">Quotation Submission</option>
                <option value="service_support">Service Support</option>
                <option value="spare_parts_delivery">Spare Parts Delivery</option>
                <option value="robot_maintenance">Robot Maintenance</option>
                <option value="training">Training Session</option>
                <option value="follow_up">Follow-up Visit</option>
              </select>
            </div>
          </Card>

          {/* Visit Notes */}
          <Card className={`card-surface p-6 shadow-lg transition ${!canFillDetails ? 'opacity-60 pointer-events-none' : ''}`}>
            <div className="space-y-3">
              <Label htmlFor="notes">Visit Notes</Label>
              <Textarea
                id="notes"
                placeholder="Discussion points, outcomes, next steps, client feedback..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
                disabled={!canFillDetails}
              />
            </div>
          </Card>

          {/* Submit Button */}
          <Button 
            type="submit"
            disabled={!canSubmit}
            className="w-full bg-blue-600 hover:bg-blue-700 h-14 text-base"
          >
            <Save className="w-5 h-5 mr-2" />
            Start Visit
          </Button>
          {submitError && (
            <p className="text-sm text-red-600 text-center">{submitError}</p>
          )}
        </form>
      </div>
        </>
      )}
    </div>
  );
}
