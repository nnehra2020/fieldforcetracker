import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useSupabase } from '../context/SupabaseContext.jsx';
import { useNavigate } from 'react-router-dom';
import { EnhancedButton } from "@/components/ui/enhanced-button.jsx";
import { Card } from "@/components/ui/card.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Label } from "@/components/ui/label.jsx";

import { Button } from "@/components/ui/button.jsx";
import { ArrowLeft, Building2, Save, MapPin } from "lucide-react";
import Header from "@/components/Header.jsx";
import { geocodeAddress } from "@/utils/geocode.js";

export default function AddClient() {
  const { addCustomer } = useSupabase();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    houseNo: '',
    streetArea: '',
    landmark: '',
    city: '',
    district: '',
    state: '',
    pinCode: '',
    country: 'India',
    phone: '',
    type: '',
    contactPerson: '',
    email: '',
    latitude: '',
    longitude: ''
  });
  const [loading, setLoading] = useState(false);
  const [geoStatus, setGeoStatus] = useState('');
  const [geoLoading, setGeoLoading] = useState(false);

  const clientTypes = [
    'Manufacturing Plant',
    'Assembly Unit', 
    'R&D Center',
    'Service Center',
    'Dealership',
    'Warehouse',
    'Corporate Office'
  ];

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const addressState = useMemo(() => ({
    street: [formData.houseNo, formData.streetArea, formData.landmark].filter(Boolean).join(', '),
    city: formData.city,
    district: formData.district,
    state: formData.state,
    pinCode: formData.pinCode,
    country: formData.country,
    hasCoords: !!(formData.latitude && formData.longitude)
  }), [formData.houseNo, formData.streetArea, formData.landmark, formData.city, formData.district, formData.state, formData.pinCode, formData.country, formData.latitude, formData.longitude]);

  const isAddressReady = useMemo(() => {
    return (addressState.street || '').trim().length > 5 &&
           (addressState.city || '').trim().length > 1 &&
           (addressState.state || '').trim().length > 1 &&
           (addressState.postalCode || '').trim().length > 2 &&
           (addressState.country || '').trim().length > 1;
  }, [addressState]);

  const performGeocode = useCallback(async () => {
    try {
      setGeoLoading(true);
      setGeoStatus('Geocoding...');
      const result = await geocodeAddress(addressState);
      if (result) {
        setFormData(prev => ({
          ...prev,
          latitude: result.lat || '',
          longitude: result.lon || ''
        }));
        setGeoStatus(`Coords set: ${result.lat}, ${result.lon}`);
      } else {
        setFormData(prev => ({ ...prev, latitude: '', longitude: '' }));
        setGeoStatus('No geocode result. Click refresh or enter manually.');
      }
    } catch (err) {
      setFormData(prev => ({ ...prev, latitude: '', longitude: '' }));
      setGeoStatus('Geocoding failed. Click refresh or enter manually.');
    } finally {
      setGeoLoading(false);
    }
  }, [addressState]);

  // Auto-run geocode when address fields are complete and coords are empty
  useEffect(() => {
    if (!isAddressReady && !addressState.hasCoords) {
      setGeoStatus('Enter address, city, state, PIN code, and country to auto-geocode.');
      return;
    }
    if (!isAddressReady || addressState.hasCoords) return;

    const controller = new AbortController();
    const timer = setTimeout(() => performGeocode(), 700);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [isAddressReady, addressState]);

  // (removed) auto-populate from postal code

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.houseNo || !formData.streetArea) return;

    setLoading(true);
    try {
      const fullAddress = [
        formData.houseNo,
        formData.streetArea,
        formData.landmark,
        formData.city,
        formData.district,
        formData.state,
        formData.pinCode,
        formData.country
      ]
        .filter(Boolean)
        .join(', ');

      await addCustomer({
        name: formData.name,
        type: formData.type,
        phone: formData.phone,
        address: fullAddress || formData.houseNo,
        city: formData.city,
        district: formData.district,
        state: formData.state,
        postalCode: formData.pinCode,
        country: formData.country,
        contactPerson: formData.contactPerson,
        email: formData.email,
        latitude: formData.latitude,
        longitude: formData.longitude
      });
      navigate('/customers');
    } catch (error) {
      console.error('Error adding customer:', error);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      
      {/* Page Heading */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 flex items-center gap-3">
        <EnhancedButton 
          variant="ghost" 
          size="sm" 
          onClick={() => navigate('/customers')}
          className="text-slate-700 hover:bg-slate-100"
          icon={ArrowLeft}
        />
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Add New Client</h1>
          <p className="text-sm text-slate-500">Add automotive client details with location</p>
        </div>
      </div>

      {/* Form */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pb-10">
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Basic Information */}
          <Card className="p-6 border border-slate-100 shadow-md rounded-2xl">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800">Client Information</h3>
                  <p className="text-xs text-slate-500">Company details and type</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Company Name *</Label>
                <Input
                  id="name"
                  name="name"
                  placeholder="e.g., Tata Motors - Mumbai Plant"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="type">Client Type</Label>
                  <select
                    id="type"
                    name="type"
                    value={formData.type}
                    onChange={handleInputChange}
                    className="w-full h-10 px-3 py-2 border border-slate-300 rounded-md bg-white text-sm"
                  >
                    <option value="">Select type</option>
                    {clientTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="houseNo">House/Flat/Building No. *</Label>
                <Input
                  id="houseNo"
                  name="houseNo"
                  placeholder="e.g., 123, A-Block, 2nd Floor"
                  value={formData.houseNo}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="streetArea">Street/Road/Area/Locality *</Label>
                <Input
                  id="streetArea"
                  name="streetArea"
                  placeholder="e.g., MG Road, Sector 15, Koramangala"
                  value={formData.streetArea}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="landmark">Landmark (Optional)</Label>
                <Input
                  id="landmark"
                  name="landmark"
                  placeholder="e.g., Near Metro Station, Opposite Mall"
                  value={formData.landmark}
                  onChange={handleInputChange}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="city">City/Town/Village *</Label>
                  <Input
                    id="city"
                    name="city"
                    placeholder="e.g., Bangalore, Mumbai, Pune"
                    value={formData.city}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="district">District</Label>
                  <Input
                    id="district"
                    name="district"
                    placeholder="e.g., Bangalore Urban, Mumbai"
                    value={formData.district}
                    onChange={handleInputChange}
                  />
                </div>
                <div>
                  <Label htmlFor="state">State/UT *</Label>
                  <select
                    id="state"
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    className="w-full h-10 px-3 py-2 border border-slate-300 rounded-md bg-white text-sm"
                    required
                  >
                    <option value="">Select State</option>
                    <option value="Andhra Pradesh">Andhra Pradesh</option>
                    <option value="Karnataka">Karnataka</option>
                    <option value="Maharashtra">Maharashtra</option>
                    <option value="Tamil Nadu">Tamil Nadu</option>
                    <option value="Gujarat">Gujarat</option>
                    <option value="Rajasthan">Rajasthan</option>
                    <option value="Uttar Pradesh">Uttar Pradesh</option>
                    <option value="West Bengal">West Bengal</option>
                    <option value="Madhya Pradesh">Madhya Pradesh</option>
                    <option value="Bihar">Bihar</option>
                    <option value="Haryana">Haryana</option>
                    <option value="Punjab">Punjab</option>
                    <option value="Odisha">Odisha</option>
                    <option value="Kerala">Kerala</option>
                    <option value="Jharkhand">Jharkhand</option>
                    <option value="Assam">Assam</option>
                    <option value="Chhattisgarh">Chhattisgarh</option>
                    <option value="Himachal Pradesh">Himachal Pradesh</option>
                    <option value="Uttarakhand">Uttarakhand</option>
                    <option value="Goa">Goa</option>
                    <option value="Tripura">Tripura</option>
                    <option value="Meghalaya">Meghalaya</option>
                    <option value="Manipur">Manipur</option>
                    <option value="Nagaland">Nagaland</option>
                    <option value="Arunachal Pradesh">Arunachal Pradesh</option>
                    <option value="Mizoram">Mizoram</option>
                    <option value="Sikkim">Sikkim</option>
                    <option value="Delhi">Delhi</option>
                    <option value="Chandigarh">Chandigarh</option>
                    <option value="Puducherry">Puducherry</option>
                    <option value="Jammu and Kashmir">Jammu and Kashmir</option>
                    <option value="Ladakh">Ladakh</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="pinCode">PIN Code *</Label>
                  <Input
                    id="pinCode"
                    name="pinCode"
                    placeholder="e.g., 560001"
                    value={formData.pinCode}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                      setFormData({...formData, pinCode: value});
                    }}
                    maxLength={6}
                    pattern="[0-9]{6}"
                    required
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="country">Country</Label>
                <Input
                  id="country"
                  name="country"
                  value={formData.country}
                  onChange={handleInputChange}
                  disabled
                  className="bg-slate-50"
                />
              </div>
            </div>
          </Card>

          {/* Contact Information */}
          <Card className="p-6 border border-slate-100 shadow-md rounded-2xl">
            <div className="mb-4">
              <h3 className="font-semibold text-slate-800">Contact Details</h3>
              <p className="text-xs text-slate-500">Primary contact for this client</p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  name="phone"
                  placeholder="+91 98765 43210"
                  value={formData.phone}
                  onChange={handleInputChange}
                />
              </div>

              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="contact@company.com"
                  value={formData.email}
                  onChange={handleInputChange}
                />
              </div>

              <div className="sm:col-span-2">
                <Label htmlFor="contactPerson">Contact Person</Label>
                <Input
                  id="contactPerson"
                  name="contactPerson"
                  placeholder="Primary contact name"
                  value={formData.contactPerson}
                  onChange={handleInputChange}
                />
              </div>
            </div>
          </Card>

          {/* Coordinates / Geocode */}
          <Card className="p-6 border border-slate-100 shadow-md rounded-2xl">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-slate-800">Location Coordinates</h3>
                <p className="text-xs text-slate-500">Use the address to set coordinates.</p>
              </div>
              {geoStatus && (
                <span className="text-xs text-slate-500">{geoStatus}</span>
              )}
            </div>
            <div className="flex items-center gap-3">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={geoLoading}
                onClick={() => {
                  if (!isAddressReady) {
                    setGeoStatus('Enter address, city, state, PIN code, and country to geocode');
                    return;
                  }
                  performGeocode();
                }}
              >
                <MapPin className="w-4 h-4 mr-2" />
                {geoLoading ? 'Geocoding...' : 'Refresh from address'}
              </Button>
              {(formData.latitude && formData.longitude) && (
                <span className="text-xs text-slate-600">
                  Set: {formData.latitude}, {formData.longitude}
                </span>
              )}
            </div>
          </Card>

          {/* Submit Button */}
          <EnhancedButton 
            type="submit"
            loading={loading}
            disabled={
              !formData.name ||
              !formData.houseNo ||
              !formData.streetArea ||
              !formData.city ||
              !formData.state ||
              !formData.pinCode ||
              formData.pinCode.length !== 6 ||
              loading
            }
            variant="primary"
            size="lg"
            icon={Save}
            className="w-full h-12 rounded-xl"
          >
            {loading ? 'Adding Client...' : 'Add Client'}
          </EnhancedButton>
        </form>
      </div>
    </div>
  );
}
