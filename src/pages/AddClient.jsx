import React, { useState, useEffect } from 'react';
import { useSupabase } from '../context/SupabaseContext.jsx';
import { useNavigate } from 'react-router-dom';
import { EnhancedButton } from "@/components/ui/enhanced-button.jsx";
import { Card } from "@/components/ui/card.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Label } from "@/components/ui/label.jsx";
import { Textarea } from "@/components/ui/textarea.jsx";
import { Button } from "@/components/ui/button.jsx";
import { ArrowLeft, Building2, Save, MapPin } from "lucide-react";
import Header from "@/components/Header.jsx";
import { geocodeAddress } from "@/utils/geocode.js";

export default function AddClient() {
  const { addCustomer } = useSupabase();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    addressLine1: '',
    addressLine2: '',
    landmark: '',
    city: '',
    state: '',
    postalCode: '',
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

  // Auto-run geocode when address fields are complete and coords are empty
  useEffect(() => {
    const street = [formData.addressLine1, formData.addressLine2, formData.landmark]
      .filter(Boolean)
      .join(', ');
    const ready =
      (street || '').trim().length > 5 &&
      (formData.city || '').trim().length > 1 &&
      (formData.state || '').trim().length > 1 &&
      (formData.postalCode || '').trim().length > 2 &&
      (formData.country || '').trim().length > 1;

    if (!ready && !formData.latitude && !formData.longitude) {
      setGeoStatus('Enter address, city, state, PIN code, and country to auto-geocode.');
      return;
    }
    if (!ready) return;
    if (formData.latitude && formData.longitude) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        setGeoLoading(true);
        setGeoStatus('Auto geocoding...');
        const result = await geocodeAddress({
          street,
          city: formData.city,
          state: formData.state,
          postalCode: formData.postalCode,
          country: formData.country
        });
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
        if (err.name !== 'AbortError') {
          setFormData(prev => ({ ...prev, latitude: '', longitude: '' }));
          setGeoStatus('Geocoding failed. Click refresh or enter manually.');
        }
      } finally {
        setGeoLoading(false);
      }
    }, 700);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [formData.addressLine1, formData.addressLine2, formData.landmark, formData.city, formData.state, formData.postalCode, formData.country, formData.latitude, formData.longitude]);

  // (removed) auto-populate from postal code

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.addressLine1) return;

    setLoading(true);
    try {
      const fullAddress = [
        formData.addressLine1,
        formData.addressLine2,
        formData.landmark,
        formData.city,
        formData.state,
        formData.postalCode,
        formData.country
      ]
        .filter(Boolean)
        .join(', ');

      await addCustomer({
        name: formData.name,
        type: formData.type,
        phone: formData.phone,
        address: fullAddress || formData.addressLine1,
        city: formData.city,
        state: formData.state,
        postalCode: formData.postalCode,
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
                <Label htmlFor="addressLine1">Address Line 1 (House/Building/Flat No.) *</Label>
                <Input
                  id="addressLine1"
                  name="addressLine1"
                  placeholder="e.g., 4, Amrita Shergill Road"
                  value={formData.addressLine1}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="addressLine2">Address Line 2 (Street/Area/Locality)</Label>
                <Input
                  id="addressLine2"
                  name="addressLine2"
                  placeholder="e.g., 1st Floor, Block A, Near Old Temple"
                  value={formData.addressLine2}
                  onChange={handleInputChange}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="landmark">Sub-Locality / Landmark (Optional)</Label>
                <Input
                  id="landmark"
                  name="landmark"
                  placeholder="e.g., Defence Colony or Near Metro Station"
                  value={formData.landmark}
                  onChange={handleInputChange}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="city">City / Town *</Label>
                  <Input
                    id="city"
                    name="city"
                    placeholder="e.g., New Delhi"
                    value={formData.city}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="state">State / Territory *</Label>
                  <Input
                    id="state"
                    name="state"
                    placeholder="e.g., Delhi"
                    value={formData.state}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="postalCode">PIN Code (6-digit) *</Label>
                  <Input
                    id="postalCode"
                    name="postalCode"
                    placeholder="e.g., 110003"
                    value={formData.postalCode}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="country">Country</Label>
                  <Input
                    id="country"
                    name="country"
                    placeholder="INDIA"
                    value={formData.country}
                    onChange={handleInputChange}
                  />
                </div>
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
                onClick={async () => {
                  try {
                    setGeoStatus('Geocoding address...');
                    setGeoLoading(true);
                    const street = [formData.addressLine1, formData.addressLine2, formData.landmark].filter(Boolean).join(', ');
                    const ready =
                      street.trim().length > 5 &&
                      formData.city.trim().length > 1 &&
                      formData.state.trim().length > 1 &&
                      formData.postalCode.trim().length > 2 &&
                      formData.country.trim().length > 1;
                    if (!ready) {
                      setGeoStatus('Enter address, city, state, PIN code, and country to geocode');
                      setGeoLoading(false);
                      return;
                    }
                    let result = await geocodeAddress({
                      street,
                      city: formData.city,
                      state: formData.state,
                      postalCode: formData.postalCode,
                      country: formData.country
                    });
                    if (result) {
                      setFormData(prev => ({
                        ...prev,
                        latitude: result.lat || '',
                        longitude: result.lon || ''
                      }));
                      setCoordSource('geocode');
                      setGeoStatus(`Coords set: ${result.lat}, ${result.lon}`);
                    } else {
                      setFormData(prev => ({ ...prev, latitude: '', longitude: '' }));
                      setGeoStatus('No result found. Enter coordinates manually.');
                    }
                  } catch (err) {
                    setFormData(prev => ({ ...prev, latitude: '', longitude: '' }));
                    setGeoStatus('Geocoding failed. Enter coordinates manually.');
                  } finally {
                    setGeoLoading(false);
                  }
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
              !formData.addressLine1 ||
              !formData.city ||
              !formData.state ||
              !formData.postalCode ||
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
