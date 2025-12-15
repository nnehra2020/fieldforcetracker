import React, { useEffect, useState } from 'react';
import { Button } from "@/components/ui/button.jsx";
import { MapPin, Plus, X } from "lucide-react";
import { geocodeAddress } from "@/utils/geocode.js";

const clientTypes = [
  'Manufacturing Plant',
  'Assembly Unit',
  'R&D Center',
  'Service Center',
  'Dealership',
  'Warehouse',
  'Corporate Office'
];

const emptyForm = {
  name: '',
  type: '',
  phone: '',
  contactPerson: '',
  email: '',
  houseNo: '',
  streetArea: '',
  landmark: '',
  city: '',
  state: '',
  pinCode: '',
  country: 'India',
  latitude: '',
  longitude: ''
};

export default function ClientFormModal({
  open,
  title,
  initialData = {},
  onClose,
  onSubmit,
  submitting = false
}) {
  const [form, setForm] = useState({ ...emptyForm });
  const [geoStatus, setGeoStatus] = useState('');
  const [geoLoading, setGeoLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setForm({ ...emptyForm, ...initialData });
      setGeoStatus('');
      setGeoLoading(false);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
    // intentionally only on open toggle to avoid repeated state resets
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open) return null;

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleGeocode = async () => {
    setGeoStatus('');
    const ready = form.houseNo && form.streetArea && form.city && form.state && form.pinCode && form.country;
    if (!ready) {
      setGeoStatus('Enter address, city, state, PIN code, and country to geocode');
      return;
    }
    try {
      setGeoLoading(true);
      setGeoStatus('Geocoding address...');
      const result = await geocodeAddress({
        street: [form.houseNo, form.streetArea, form.landmark].filter(Boolean).join(', '),
        city: form.city,
        state: form.state,
        postalCode: form.pinCode,
        country: form.country
      });
      if (result) {
        setForm(prev => ({
          ...prev,
          latitude: result.lat?.toString() || '',
          longitude: result.lon?.toString() || ''
        }));
        setGeoStatus('Coordinates set from address.');
      } else {
        setGeoStatus('No geocode result. Please adjust address or enter manually.');
      }
    } catch (err) {
      console.error('Geocoding error:', err);
      setGeoStatus('Geocode failed. Try again or enter manually.');
    } finally {
      setGeoLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit?.(form);
  };

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-start justify-center z-50 px-4 py-8 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full p-6 space-y-6 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-xl font-semibold text-slate-900">{title}</h3>
            <p className="text-sm text-slate-500 mt-1">Fill in the client information below</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        <form className="space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-semibold text-slate-800 mb-3">Basic Information</h4>
              <div className="space-y-3">
                <div className="space-y-1">
                  <span className="text-sm font-medium text-slate-700">Company Name *</span>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., Tata Motors - Mumbai Plant"
                    required
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <span className="text-sm font-medium text-slate-700">Type</span>
                    <select
                      name="type"
                      value={form.type}
                      onChange={handleChange}
                      className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Select type</option>
                      {clientTypes.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <span className="text-sm font-medium text-slate-700">Phone</span>
                    <input
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="+91 98765 43210"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <span className="text-sm font-medium text-slate-700">Contact Person</span>
                    <input
                      name="contactPerson"
                      value={form.contactPerson}
                      onChange={handleChange}
                      className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Primary contact name"
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="text-sm font-medium text-slate-700">Email</span>
                    <input
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={handleChange}
                      className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="contact@company.com"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-semibold text-slate-800 mb-3">Address Information</h4>
              <div className="space-y-3">
                <div className="space-y-1">
                  <span className="text-sm font-medium text-slate-700">House/Flat/Building No. *</span>
                  <input
                    name="houseNo"
                    value={form.houseNo}
                    onChange={handleChange}
                    className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="123, A-Block, 2nd Floor"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-sm font-medium text-slate-700">Street/Road/Area/Locality *</span>
                  <input
                    name="streetArea"
                    value={form.streetArea}
                    onChange={handleChange}
                    className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="MG Road, Sector 15, Koramangala"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-sm font-medium text-slate-700">Landmark</span>
                  <input
                    name="landmark"
                    value={form.landmark}
                    onChange={handleChange}
                    className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Near Metro Station, Opposite Mall"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-sm font-medium text-slate-700">City/Town *</span>
                  <input
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Bangalore, Mumbai, Pune"
                    required
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <span className="text-sm font-medium text-slate-700">State/UT *</span>
                    <select
                      name="state"
                      value={form.state}
                      onChange={handleChange}
                      className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                      <option value="Delhi">Delhi</option>
                      <option value="Chandigarh">Chandigarh</option>
                      <option value="Puducherry">Puducherry</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <span className="text-sm font-medium text-slate-700">PIN Code *</span>
                    <input
                      name="pinCode"
                      value={form.pinCode}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                        setForm({...form, pinCode: value});
                      }}
                      className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="560001"
                      maxLength={6}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <span className="text-sm font-medium text-slate-700">Country</span>
                  <input
                    name="country"
                    value={form.country}
                    onChange={handleChange}
                    className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    disabled
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-semibold text-slate-800 mb-3">Location Coordinates</h4>
              <div className="space-y-3">
                <div className="p-3 bg-blue-50 rounded-lg border border-blue-200 space-y-3">
                  <div>
                    <p className="text-sm font-medium text-blue-900">Auto-detect coordinates</p>
                    <p className="text-xs text-blue-700">Fill address fields above, then click to get coordinates</p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleGeocode}
                    disabled={geoLoading}
                    className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    <MapPin className="w-4 h-4 mr-2" />
                    {geoLoading ? 'Detecting...' : 'Get Coordinates'}
                  </Button>
                </div>
                {geoStatus && (
                  <div className={`p-3 rounded-lg text-sm ${
                    geoStatus.includes('set') ? 'bg-green-50 text-green-700 border border-green-200' : 
                    'bg-amber-50 text-amber-700 border border-amber-200'
                  }`}>
                    {geoStatus}
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <span className="text-sm font-medium text-slate-700">Latitude</span>
                    <input
                      name="latitude"
                      value={form.latitude}
                      onChange={handleChange}
                      className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="e.g., 19.0760"
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="text-sm font-medium text-slate-700">Longitude</span>
                    <input
                      name="longitude"
                      value={form.longitude}
                      onChange={handleChange}
                      className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="e.g., 72.8777"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <Button 
              type="button" 
              variant="outline" 
              onClick={onClose}
              className="px-6"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={submitting}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6"
            >
              {submitting ? 'Saving...' : 'Save Client'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
