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
  address: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
  latitude: '',
  longitude: ''
};

export default function ClientFormModal({ open, title, initialData = {}, onClose, onSubmit, submitting = false }) {
  const [form, setForm] = useState({ ...emptyForm });
  const [geoStatus, setGeoStatus] = useState('');
  const [geoLoading, setGeoLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setForm({ ...emptyForm, ...initialData });
      setGeoStatus('');
      setGeoLoading(false);
    }
    // intentionally only on open toggle to avoid repeated state resets
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open) return null;

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleGeocode = async () => {
    setGeoStatus('');
    const ready = form.address && form.city && form.state && form.postalCode && form.country;
    if (!ready) {
      setGeoStatus('Enter address, city, state, PIN code, and country to geocode');
      return;
    }
    try {
      setGeoLoading(true);
      setGeoStatus('Geocoding address...');
      const result = await geocodeAddress({
        street: form.address,
        city: form.city,
        state: form.state,
        postalCode: form.postalCode,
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
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 px-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        <form className="space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-xs text-slate-500">Company Name *</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
                placeholder="e.g., Tata Motors - Mumbai Plant"
                required
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs text-slate-500">Type</label>
                <select
                  name="type"
                  value={form.type}
                  onChange={handleChange}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white"
                >
                  <option value="">Select type</option>
                  {clientTypes.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs text-slate-500">Phone</label>
                <input
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
                  placeholder="+91 98765 43210"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs text-slate-500">Contact Person</label>
                <input
                  name="contactPerson"
                  value={form.contactPerson}
                  onChange={handleChange}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
                  placeholder="Primary contact name"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-slate-500">Email</label>
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
                  placeholder="contact@company.com"
                />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <p className="text-sm font-semibold text-slate-800">Address *</p>
              <p className="text-xs text-slate-500">Street / Building / Area</p>
            </div>
            <input
              name="address"
              value={form.address}
              onChange={handleChange}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
              placeholder="Street / Building / Area"
              required
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs text-slate-500">City</label>
                <input
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
                  placeholder="Mumbai"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-slate-500">State</label>
                <input
                  name="state"
                  value={form.state}
                  onChange={handleChange}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
                  placeholder="Maharashtra"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs text-slate-500">Postal Code</label>
                <input
                  name="postalCode"
                  value={form.postalCode}
                  onChange={handleChange}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
                  placeholder="400001"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-slate-500">Country</label>
                <input
                  name="country"
                  value={form.country}
                  onChange={handleChange}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
                  placeholder="India"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-800">Coordinates</p>
              <div className="flex items-center gap-2">
                {geoStatus && <span className="text-xs text-slate-500">{geoStatus}</span>}
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleGeocode}
                  disabled={geoLoading}
                  className="border-slate-300"
                >
                  <MapPin className="w-3 h-3 mr-1" />
                  {geoLoading ? 'Geocoding...' : 'Auto-detect from address'}
                </Button>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                name="latitude"
                value={form.latitude}
                onChange={handleChange}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
                placeholder="e.g., 19.0760"
              />
              <input
                name="longitude"
                value={form.longitude}
                onChange={handleChange}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
                placeholder="e.g., 72.8777"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button size="sm" type="submit" disabled={submitting}>{submitting ? 'Saving...' : 'Save'}</Button>
            <Button size="sm" variant="ghost" type="button" onClick={onClose}>Cancel</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
