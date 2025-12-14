import React, { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button.jsx";
import { Card } from "@/components/ui/card.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Label } from "@/components/ui/label.jsx";
import { Textarea } from "@/components/ui/textarea.jsx";
import { ArrowLeft, MapPin, Building2, Save } from "lucide-react";
import LocationCapture from "@/components/LocationCapture.jsx";

export default function NewVisit() {
  const { customers, addVisit } = useApp();
  const navigate = useNavigate();
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [notes, setNotes] = useState('');
  const [location, setLocation] = useState(null);
  const [showLocationCapture, setShowLocationCapture] = useState(false);

  const handleLocationCapture = (locationData) => {
    setLocation(locationData);
    setShowLocationCapture(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedCustomer || !location) return;

    const customer = customers.find(c => c.id === selectedCustomer);
    
    addVisit({
      customerId: selectedCustomer,
      customerName: customer.name,
      customerAddress: customer.address,
      notes,
      location
    });

    navigate('/');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white px-6 py-8">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center gap-3 mb-4">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => navigate('/')}
              className="text-white hover:bg-white/10"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <h1 className="text-2xl font-bold">New Customer Visit</h1>
          </div>
          <p className="text-slate-400">Log your customer visit with location</p>
        </div>
      </div>

      {/* Form */}
      <div className="max-w-lg mx-auto px-6 py-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Customer Selection */}
          <Card className="p-6 border-0 shadow-lg">
            <div className="flex items-center gap-3 mb-4">
              <Building2 className="w-5 h-5 text-blue-600" />
              <h3 className="font-semibold text-slate-800">Select Customer</h3>
            </div>
            
            <div className="space-y-3">
              <Label htmlFor="customer">Customer *</Label>
              <select
                id="customer"
                value={selectedCustomer}
                onChange={(e) => setSelectedCustomer(e.target.value)}
                className="w-full h-10 px-3 py-2 border border-slate-300 rounded-md bg-white text-sm"
                required
              >
                <option value="">Choose a customer</option>
                {customers.map(customer => (
                  <option key={customer.id} value={customer.id}>
                    {customer.name} - {customer.address}
                  </option>
                ))}
              </select>
            </div>
          </Card>

          {/* Location Capture */}
          <Card className="p-6 border-0 shadow-lg">
            <div className="flex items-center gap-3 mb-4">
              <MapPin className="w-5 h-5 text-green-600" />
              <h3 className="font-semibold text-slate-800">Visit Location</h3>
            </div>
            
            {location ? (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center gap-2 text-green-700 mb-2">
                  <MapPin className="w-4 h-4" />
                  <span className="font-medium">Location Captured</span>
                </div>
                <p className="text-sm text-green-600 truncate">{location.address}</p>
                <Button 
                  type="button"
                  variant="outline" 
                  size="sm" 
                  onClick={() => setShowLocationCapture(true)}
                  className="mt-2"
                >
                  Recapture Location
                </Button>
              </div>
            ) : showLocationCapture ? (
              <LocationCapture 
                onCapture={handleLocationCapture}
                buttonText="Capture Visit Location"
              />
            ) : (
              <Button 
                type="button"
                onClick={() => setShowLocationCapture(true)}
                className="w-full bg-green-600 hover:bg-green-700"
              >
                <MapPin className="w-5 h-5 mr-2" />
                Capture Location
              </Button>
            )}
          </Card>

          {/* Visit Notes */}
          <Card className="p-6 border-0 shadow-lg">
            <div className="space-y-3">
              <Label htmlFor="notes">Visit Notes</Label>
              <Textarea
                id="notes"
                placeholder="Enter visit details, discussion points, outcomes..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
              />
            </div>
          </Card>

          {/* Submit Button */}
          <Button 
            type="submit"
            disabled={!selectedCustomer || !location}
            className="w-full bg-blue-600 hover:bg-blue-700 h-14 text-base"
          >
            <Save className="w-5 h-5 mr-2" />
            Save Visit
          </Button>
        </form>
      </div>
    </div>
  );
}