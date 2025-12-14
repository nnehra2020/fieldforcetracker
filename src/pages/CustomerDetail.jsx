import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Building2, MapPin, Phone, Mail, User as UserIcon, Navigation, ArrowLeft, Edit, Trash2 } from 'lucide-react';
import { useSupabase } from '@/context/SupabaseContext.jsx';
import { supabase } from '@/lib/supabase.js';
import { Card } from '@/components/ui/card.jsx';
import { EnhancedButton } from '@/components/ui/enhanced-button.jsx';
import { Button } from '@/components/ui/button.jsx';
import ClientFormModal from '@/components/ClientFormModal.jsx';

const formatCityLine = (customer = {}) => {
  const city = customer.city || '';
  const state = customer.state || '';
  const pin = customer.postal_code || customer.postalCode || '';
  const parts = [city, state].filter(Boolean).join(', ');
  return [parts, pin ? `PIN ${pin}` : null].filter(Boolean).join(' • ');
};

const parseAddress = (customer = {}) => {
  const raw = customer.address || '';
  const parts = raw.split(',').map(p => p.trim()).filter(Boolean);
  return {
    street: parts[0] || raw || '',
    city: customer.city || parts[1] || '',
    state: customer.state || parts[2] || '',
    postalCode: customer.postal_code || parts[3] || '',
    country: customer.country || parts.slice(4).join(', ') || 'India'
  };
};

export default function CustomerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { customers, loadCustomers, updateCustomer, deleteCustomer, user } = useSupabase();
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editOpen, setEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const fetchCustomer = async () => {
      setLoading(true);
      setError('');
      try {
        let found = customers?.find((c) => String(c.id) === String(id));
        if (!found) {
          const { data, error: fetchError } = await supabase
            .from('customers')
            .select('*')
            .eq('id', id)
            .single();
          if (fetchError) throw fetchError;
          found = data;
          await loadCustomers();
        }
        setCustomer(found);
      } catch (err) {
        setError(err.message || 'Failed to load customer.');
      } finally {
        setLoading(false);
      }
    };

    fetchCustomer();
  }, [id, customers, loadCustomers]);

  const initialFormData = useMemo(() => {
    if (!customer) return {};
    const parsed = parseAddress(customer);
    return {
      name: customer.name || '',
      type: customer.type || '',
      phone: customer.phone || '',
      contactPerson: customer.contact_person || customer.contactPerson || '',
      email: customer.email || '',
      address: parsed.street,
      city: parsed.city,
      state: parsed.state,
      postalCode: parsed.postalCode,
      country: parsed.country,
      latitude: customer.latitude?.toString() || '',
      longitude: customer.longitude?.toString() || ''
    };
  }, [customer]);

  const handleSave = async (form) => {
    if (!customer) return;
    try {
      setSaving(true);
      const address = [form.address, form.city, form.state, form.postalCode, form.country]
        .filter(Boolean)
        .join(', ');
      const updated = await updateCustomer(customer.id, {
        name: form.name,
        type: form.type,
        phone: form.phone,
        contactPerson: form.contactPerson,
        email: form.email,
        address,
        city: form.city,
        state: form.state,
        postalCode: form.postalCode,
        country: form.country,
        latitude: form.latitude,
        longitude: form.longitude
      });
      setCustomer(updated);
      setEditOpen(false);
    } catch (err) {
      setError(err.message || 'Failed to save changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!customer) return;
    const ok = window.confirm('Delete this customer?');
    if (!ok) return;
    try {
      setDeleting(true);
      await deleteCustomer(customer.id);
      navigate('/customers');
    } catch (err) {
      setError(err.message || 'Failed to delete customer.');
    } finally {
      setDeleting(false);
    }
  };

  const backPath = user?.role === 'admin' ? '/customers' : '/customers';

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-500">
        Loading customer...
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="bg-white border border-red-100 text-red-700 px-4 py-3 rounded-lg shadow-sm">
          {error}
        </div>
      </div>
    );
  }

  if (!customer) return null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-10">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <EnhancedButton
                variant="ghost"
                size="sm"
                onClick={() => navigate(backPath)}
                className="text-white hover:bg-white/10"
                icon={ArrowLeft}
              />
              <div>
                <p className="text-xs uppercase tracking-wide text-white/70">Customer</p>
                <h1 className="text-2xl font-semibold text-white">{customer.name}</h1>
              </div>
            </div>
            {user?.role === 'admin' && (
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="bg-white/10 text-white border-white/20 hover:bg-white/20"
                  onClick={() => setEditOpen(true)}
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Edit
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="bg-white/10 text-white border-white/20 hover:bg-white/20"
                  onClick={handleDelete}
                  disabled={deleting}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  {deleting ? 'Deleting...' : 'Delete'}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 pb-12 mt-6">
        <Card className="p-6 border border-slate-100 shadow-md rounded-2xl">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
              <Building2 className="w-6 h-6 text-blue-600" />
            </div>
            <div className="flex-1 min-w-0 space-y-3">
              <div>
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <MapPin className="w-4 h-4 text-slate-400" />
                  <span>{formatCityLine(customer) || 'Address not set'}</span>
                </div>
                <p className="text-sm text-slate-700 mt-1 break-words">{customer.address}</p>
              </div>
              {customer.phone && (
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Phone className="w-4 h-4 text-slate-400" />
                  <span>{customer.phone}</span>
                </div>
              )}
              {customer.type && (
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <UserIcon className="w-4 h-4 text-slate-400" />
                  <span>{customer.type}</span>
                </div>
              )}
              {(customer.contact_person || customer.contactPerson || customer.email) && (
                <div className="flex items-center flex-wrap gap-4 text-sm text-slate-600">
                  {customer.contact_person || customer.contactPerson ? (
                    <span className="flex items-center gap-2">
                      <UserIcon className="w-4 h-4 text-slate-400" />
                      {customer.contact_person || customer.contactPerson}
                    </span>
                  ) : null}
                  {customer.email ? (
                    <span className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-slate-400" />
                      {customer.email}
                    </span>
                  ) : null}
                </div>
              )}
              {(customer.latitude && customer.longitude) && (
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Navigation className="w-4 h-4 text-slate-400" />
                  <span>{`${customer.latitude}, ${customer.longitude}`}</span>
                </div>
              )}
            </div>
          </div>
        </Card>
      </div>

      <ClientFormModal
        open={editOpen}
        title="Edit Client"
        initialData={initialFormData}
        onClose={() => setEditOpen(false)}
        onSubmit={handleSave}
        submitting={saving}
      />
    </div>
  );
}
