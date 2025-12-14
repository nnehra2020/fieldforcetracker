import React, { useState, useEffect } from 'react';
import { useSupabase } from '../context/SupabaseContext.jsx';
import { Button } from "@/components/ui/button.jsx";
import { Card } from "@/components/ui/card.jsx";
import { Label } from "@/components/ui/label.jsx";
import { Textarea } from "@/components/ui/textarea.jsx";
import { X, Building2, Save, Camera, Users, Package, Wrench, Clock } from "lucide-react";
import CameraCapture from "@/components/CameraCapture.jsx";

export default function NewVisitModal({ isOpen, onClose, onSuccess }) {
  const { customers, addVisit, getTodayAttendance, loadCustomers } = useSupabase();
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

      // Reset form
      setSelectedCustomer('');
      setVisitType('');
      setVisitPurpose('');
      setOutcome('');
      setOrderValue('');
      setNotes('');
      setPhotoData(null);
      setRequirements('');
      
      onSuccess?.();
      onClose();
    } catch (error) {
      setSubmitError(error.message || 'Failed to save visit.');
    }
  };

  const canChooseType = Boolean(selectedCustomer);
  const canCapture = canChooseType && Boolean(visitType);
  const canFillDetails = canCapture && Boolean(photoData);
  const canSubmit = selectedCustomer && visitType && photoData;

  useEffect(() => {
    if (!isOpen) return;
    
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
  }, [isOpen, getTodayAttendance, customers, loadCustomers]);

  // Reset form when modal closes
  useEffect(() => {
    if (!isOpen) {
      setSelectedCustomer('');
      setVisitType('');
      setVisitPurpose('');
      setOutcome('');
      setOrderValue('');
      setNotes('');
      setPhotoData(null);
      setRequirements('');
      setAttendanceAllowed(false);
      setBlockingMessage('');
      setSubmitError('');
    }
  }, [isOpen]);

  return (
    <div className={`fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 transition-all duration-300 ${isOpen ? 'opacity-100 backdrop-blur-sm' : 'opacity-0 pointer-events-none backdrop-blur-none'}`}>
      <div className={`bg-white rounded-2xl shadow-2xl w-full max-w-2xl h-[90vh] flex flex-col overflow-hidden transform transition-all duration-500 ease-out ${isOpen ? 'scale-100 translate-y-0 opacity-100' : 'scale-95 translate-y-8 opacity-0'}`}>
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-400/20 to-indigo-400/20 animate-pulse" />
          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-3">
              <Building2 className="w-6 h-6" />
              <h2 className="text-xl font-semibold">Start New Visit</h2>
            </div>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={onClose}
              className="text-white hover:bg-white/10 relative z-20"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
          <p className="text-blue-100 mt-2 relative z-10">Select customer, capture photo and location</p>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">
          {submitError && (
            <div className="bg-red-50 text-red-700 border border-red-100 px-4 py-3 rounded-lg text-sm mb-6 flex items-start gap-2">
              <div className="w-4 h-4 rounded-full bg-red-200 flex-shrink-0 mt-0.5" />
              <span>{submitError}</span>
            </div>
          )}
          
          {!attendanceAllowed ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-full bg-amber-100 mx-auto flex items-center justify-center mb-4">
                <Clock className="w-8 h-8 text-amber-600" />
              </div>
              <p className="text-slate-600 mb-4">{blockingMessage || 'Checking attendance...'}</p>
              <Button variant="outline" onClick={onClose}>
                Close
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Customer Selection */}
              <Card className="p-4 border border-slate-200 transition-all duration-300 hover:shadow-md hover:border-blue-200">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 rounded-lg bg-blue-50 transition-colors duration-200">
                    <Building2 className="w-5 h-5 text-blue-600" />
                  </div>
                  <h3 className="font-medium text-slate-800">Select Customer</h3>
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
              <Card className={`p-4 border border-slate-200 transition-all duration-500 hover:shadow-md ${!canChooseType ? 'opacity-60 pointer-events-none scale-95' : 'opacity-100 scale-100'}`}>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-purple-50 transition-colors duration-200">
                      <Users className="w-5 h-5 text-purple-600" />
                    </div>
                    <Label>Visit Type *</Label>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {visitTypes.map(type => {
                      const IconComponent = type.icon;
                      return (
                        <button
                          key={type.id}
                          type="button"
                          onClick={() => setVisitType(type.id)}
                          className={`p-4 rounded-lg border-2 transition-all duration-300 transform hover:scale-105 ${
                            visitType === type.id 
                              ? 'border-blue-500 bg-blue-50 shadow-lg scale-105' 
                              : 'border-slate-200 hover:border-blue-300 hover:shadow-md'
                          }`}
                        >
                          <IconComponent className={`w-6 h-6 mx-auto mb-2 transition-colors duration-200 ${
                            visitType === type.id ? 'text-blue-600' : 'text-slate-600'
                          }`} />
                          <p className="text-sm font-medium">{type.name}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </Card>

              {/* Photo Capture with Location */}
              <Card className={`p-4 border border-slate-200 transition-all duration-500 hover:shadow-md ${!canCapture ? 'opacity-60 pointer-events-none scale-95' : 'opacity-100 scale-100'}`}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 rounded-lg bg-green-50 transition-colors duration-200">
                    <Camera className="w-5 h-5 text-green-600" />
                  </div>
                  <h3 className="font-medium text-slate-800">Visit Photo *</h3>
                </div>
                <div className="flex items-center justify-end gap-2 mb-2">
                  <span className="text-sm text-slate-600">Front camera</span>
                  <input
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
              <Card className={`p-4 border border-slate-200 transition ${!canCapture ? 'opacity-60 pointer-events-none' : ''}`}>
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
              <Card className={`p-4 border border-slate-200 transition ${!canFillDetails ? 'opacity-60 pointer-events-none' : ''}`}>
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

            </form>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 bg-slate-50 border-t flex gap-3 justify-end">
          <Button 
            type="button"
            variant="outline" 
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit}
            disabled={!attendanceAllowed || !canSubmit}
            className={`bg-blue-600 hover:bg-blue-700 transition-all duration-300 transform hover:scale-105 ${canSubmit ? 'animate-pulse' : ''}`}
          >
            <Save className="w-4 h-4 mr-2" />
            Start Visit
          </Button>
        </div>

      </div>
    </div>
  );
}