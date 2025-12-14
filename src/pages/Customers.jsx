import React, { useEffect, useMemo, useState } from 'react';
import { useSupabase } from '../context/SupabaseContext.jsx';
import { Card } from "@/components/ui/card.jsx";
import { Building2, Phone, MapPin, ArrowLeft, Plus, Mail, User as UserIcon, Navigation, X, Edit, Trash2, Home } from "lucide-react";
import { EnhancedButton } from "@/components/ui/enhanced-button.jsx";
import { Button } from "@/components/ui/button.jsx";
import { useNavigate, useLocation } from 'react-router-dom';
import ClientFormModal from "@/components/ClientFormModal.jsx";

const WhatsAppIcon = ({ className = '' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12 .5C5.65.5.5 5.36.5 11.58c0 2.25.67 4.33 1.82 6.09L.5 23.5l6.05-1.96A11.72 11.72 0 0 0 12 22.66c6.35 0 11.5-4.86 11.5-10.92C23.5 5.36 18.35.5 12 .5Zm0 20.74c-1.69 0-3.35-.48-4.77-1.38l-.34-.21-3.58 1.16 1.17-3.36-.23-.35a9.36 9.36 0 0 1-1.5-5.24c0-5.13 4.38-9.31 9.75-9.31 5.38 0 9.76 4.18 9.76 9.31 0 5.14-4.38 9.32-9.76 9.32Zm5.32-6.87c-.29-.14-1.73-.85-2-.95-.27-.1-.47-.14-.66.14-.2.29-.76.95-.93 1.15-.17.19-.34.21-.63.07-.29-.14-1.22-.44-2.32-1.41-.86-.75-1.45-1.67-1.62-1.95-.17-.29-.02-.44.12-.58.12-.12.29-.32.43-.48.14-.15.17-.26.25-.43.09-.19.04-.34-.02-.48-.06-.14-.66-1.58-.9-2.17-.24-.58-.48-.5-.66-.5-.17 0-.37 0-.57 0-.2 0-.52.08-.79.38-.27.29-1.04 1-1.04 2.45 0 1.45 1.07 2.85 1.22 3.04.15.19 2.1 3.2 5.08 4.34.71.3 1.27.48 1.71.61.72.23 1.38.2 1.9.12.58-.09 1.73-.7 1.98-1.38.24-.67.24-1.24.17-1.36-.07-.12-.26-.2-.55-.34Z" />
  </svg>
);

const formatPhone = (raw) => {
  if (!raw) return '';
  const digits = raw.replace(/[^\d]/g, '');
  if (digits.length === 10) return `+91 ${digits.slice(0,5)} ${digits.slice(5)}`;
  if (digits.length === 12 && digits.startsWith('91')) return `+${digits.slice(0,2)} ${digits.slice(2,7)} ${digits.slice(7)}`;
  if (digits.length === 13 && digits.startsWith('091')) return `+${digits.slice(1,3)} ${digits.slice(3,8)} ${digits.slice(8)}`;
  return raw;
};

const buildWhatsAppLink = (raw) => {
  if (!raw) return null;
  const digits = raw.replace(/[^\d]/g, '');
  if (!digits) return null;
  const number = digits.startsWith('91') ? digits : `91${digits}`.slice(-12);
  return `https://wa.me/${number}`;
};

const formatCityLine = (customer) => {
  const city = customer.city || '';
  const state = customer.state || '';
  const pin = customer.postal_code || customer.postalCode || '';
  const parts = [city, state].filter(Boolean).join(', ');
  return [parts, pin ? `PIN ${pin}` : null].filter(Boolean).join(' • ');
};

const telHref = (raw) => {
  if (!raw) return null;
  const digits = raw.replace(/[^\d]/g, '');
  if (!digits) return null;
  return `tel:+${digits.startsWith('91') ? digits : `91${digits}`.slice(-12)}`;
};

const hasCoords = (customer) => {
  const lat = Number(customer.latitude);
  const lon = Number(customer.longitude);
  return !Number.isNaN(lat) && !Number.isNaN(lon);
};

const parseAddress = (customer = {}) => {
  const raw = customer.address || '';
  const parts = raw.split(',').map(p => p.trim()).filter(Boolean);
  return {
    street: parts[0] || raw || '',
    city: customer.city || parts[1] || '',
    state: customer.state || parts[2] || '',
    postalCode: customer.postal_code || customer.postalCode || parts[3] || '',
    country: customer.country || parts.slice(4).join(', ') || 'India'
  };
};

const deriveCity = (customer) => {
  if (customer?.city) return customer.city;
  const address = customer?.address || '';
  const parts = address.split(',').map(p => p.trim()).filter(Boolean);
  if (parts.length >= 2) return parts[1];
  if (parts.length >= 1) return parts[0];
  return 'Uncategorized';
};

export default function Customers() {
  const { customers, loadCustomers, user, addCustomer, updateCustomer, deleteCustomer } = useSupabase();
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedCity, setSelectedCity] = useState('all');
  const [actionError, setActionError] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [adding, setAdding] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);

  useEffect(() => {
    if (!customers || customers.length === 0) {
      loadCustomers();
    }
  }, [customers, loadCustomers]);

  useEffect(() => {
    if (location.state?.openAdd) {
      setSelectedCustomer(null);
      setEditingCustomer(null);
      setShowAddModal(true);
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location, navigate]);

  const groupedByCity = useMemo(() => {
    if (!customers) return {};
    return customers.reduce((acc, customer) => {
      const city = deriveCity(customer);
      acc[city] = acc[city] || [];
      acc[city].push(customer);
      return acc;
    }, {});
  }, [customers]);

  const cityOptions = useMemo(() => {
    const cities = Object.keys(groupedByCity);
    return ['all', ...cities.sort()];
  }, [groupedByCity]);

  const filteredEntries = useMemo(() => {
    return Object.entries(groupedByCity)
      .filter(([city]) => selectedCity === 'all' || city === selectedCity);
  }, [groupedByCity, selectedCity]);

  useEffect(() => {
    if (customers && customers.length > 0 && filteredEntries.length === 0 && selectedCity !== 'all') {
      setSelectedCity('all');
    }
  }, [customers, filteredEntries.length, selectedCity]);

  const handleAddClient = async (form) => {
    try {
      setActionError('');
      setAdding(true);
      const fullAddress = [form.address, form.city, form.state, form.postalCode, form.country]
        .filter(Boolean)
        .join(', ');
      await addCustomer({
        name: form.name,
        type: form.type,
        phone: form.phone,
        contactPerson: form.contactPerson,
        email: form.email,
        address: fullAddress,
        city: form.city,
        state: form.state,
        postalCode: form.postalCode,
        country: form.country || 'India',
        latitude: form.latitude,
        longitude: form.longitude
      });
      setShowAddModal(false);
    } catch (error) {
      setActionError(error.message || 'Failed to add client.');
    } finally {
      setAdding(false);
    }
  };

  const openEditForSelected = (customer) => {
    if (!customer) return;
    const parsed = parseAddress(customer);
    setEditingCustomer({
      ...customer,
      address: parsed.street,
      city: parsed.city,
      state: parsed.state,
      postalCode: parsed.postalCode,
      country: parsed.country
    });
  };

  const closeEditModal = () => {
    setEditingCustomer(null);
    setSelectedCustomer(null);
  };

  const handleUpdateClient = async (form) => {
    if (!editingCustomer) return;
    try {
      setActionError('');
      setSavingEdit(true);
      const fullAddress = [form.address, form.city, form.state, form.postalCode, form.country]
        .filter(Boolean)
        .join(', ');
      const updated = await updateCustomer(editingCustomer.id, {
        name: form.name,
        type: form.type,
        phone: form.phone,
        contactPerson: form.contactPerson,
        email: form.email,
        address: fullAddress,
        city: form.city,
        state: form.state,
        postalCode: form.postalCode,
        country: form.country || 'India',
        latitude: form.latitude,
        longitude: form.longitude
      });
      setSelectedCustomer(updated);
      setEditingCustomer(null);
    } catch (error) {
      setActionError(error.message || 'Failed to update client.');
    } finally {
      setSavingEdit(false);
    }
  };

  const backPath = user?.role === 'admin' ? '/admin-dashboard' : '/employee-dashboard';

  const handleDeleteSelected = async () => {
    if (!selectedCustomer) return;
    const ok = window.confirm('Delete this customer? This will remove related visits.');
    if (!ok) return;
    try {
      setActionError('');
      await deleteCustomer(selectedCustomer.id);
      setSelectedCustomer(null);
    } catch (error) {
      setActionError(error.message || 'Failed to delete client.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-12">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate('/admin-home')}
                className="text-white hover:bg-white/10"
              >
                <Home className="w-5 h-5" />
              </Button>
              <h1 className="text-2xl font-semibold text-white">Customers</h1>
            </div>
            <div className="flex items-center gap-3 flex-wrap justify-end">
              {user?.role === 'admin' && (
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="h-10 px-3 rounded-lg border border-slate-200 text-sm text-slate-700 bg-white shadow-sm"
                >
                  {cityOptions.map(city => (
                    <option key={city} value={city}>
                      {city === 'all' ? 'All cities' : city}
                    </option>
                  ))}
                </select>
              )}
              <Button 
                size="sm"
                className="bg-slate-900 hover:bg-slate-900 text-white border border-slate-900 shadow-sm"
                onClick={() => {
                  setSelectedCustomer(null);
                  setEditingCustomer(null);
                  setShowAddModal(true);
                }}
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Client
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 pb-12 mt-6">
        {actionError && (
          <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
            {actionError}
          </div>
        )}

        {(!customers || customers.length === 0) ? (
          <div className="text-center text-slate-600 py-10 bg-white rounded-xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">No customers yet</h3>
            <Button
              className="bg-slate-900 hover:bg-slate-900 text-white border border-slate-900 shadow-sm"
              onClick={() => setShowAddModal(true)}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Client
            </Button>
          </div>
        ) : user?.role === 'admin' ? (
          filteredEntries.length === 0 ? (
            <div className="text-center text-slate-600 py-12 bg-white rounded-xl shadow-sm border border-slate-100">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">No customers for this filter</h3>
              <Button
                className="bg-slate-900 hover:bg-slate-900 text-white border border-slate-900 shadow-sm"
                onClick={() => {
                  setSelectedCity('all');
                  setShowAddModal(true);
                }}
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Client
              </Button>
            </div>
          ) : (
            <div className="space-y-6">
              {filteredEntries.map(([city, cityCustomers]) => (
                <div key={city} className="space-y-3">
                  <h3 className="text-lg font-semibold text-slate-900">{city}</h3>
                  <div className="space-y-3">
                    {cityCustomers.map(customer => (
                    <Card
                      key={customer.id}
                      className="p-6 border border-slate-100 shadow-md hover:shadow-lg transition-all rounded-xl cursor-pointer"
                      onClick={() => setSelectedCustomer(customer)}
                    >
                      <div className="flex items-start gap-4 relative">
                        <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
                          <Building2 className="w-6 h-6 text-blue-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <h3 className="font-semibold text-slate-800 text-lg mb-1 truncate">
                                {customer.name}
                              </h3>
                              {/* location removed per request */}
                            </div>
                            <div className="flex items-center gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                className={`${customer.phone ? 'text-slate-700 border-slate-300 hover:bg-slate-50' : 'text-slate-400 border-slate-200 cursor-not-allowed'}`}
                                disabled={!customer.phone}
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  const href = telHref(customer.phone);
                                  if (href) window.location.href = href;
                                }}
                              >
                                <Phone className="w-4 h-4" />
                                <span className="sr-only">Call</span>
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className={`${customer.phone ? 'text-slate-700 border-slate-300 hover:bg-slate-50' : 'text-slate-400 border-slate-200 cursor-not-allowed'}`}
                                disabled={!customer.phone}
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  const link = buildWhatsAppLink(customer.phone);
                                  if (link) window.open(link, '_blank');
                                }}
                                title="WhatsApp"
                              >
                                <WhatsAppIcon className="w-4 h-4" />
                                <span className="sr-only">WhatsApp</span>
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className={`${customer.address && customer.latitude && customer.longitude ? 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100' : 'text-slate-400 border-slate-200 cursor-not-allowed'}`}
                                disabled={!customer.address || !customer.latitude || !customer.longitude}
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  if (customer.latitude && customer.longitude) {
                                    window.open(`https://www.google.com/maps?q=${customer.latitude},${customer.longitude}`, '_blank');
                                  } else if (customer.address) {
                                    window.open(`https://www.google.com/maps?q=${encodeURIComponent(customer.address)}`, '_blank');
                                  }
                                }}
                                title="Navigate"
                              >
                                <Navigation className="w-4 h-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className={`${customer.email ? 'text-slate-700 border-slate-300 hover:bg-slate-50' : 'text-slate-400 border-slate-200 cursor-not-allowed'}`}
                                disabled={!customer.email}
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  if (customer.email) window.location.href = `mailto:${customer.email}`;
                                }}
                              >
                                <Mail className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </Card>
                  ))}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          <div className="space-y-4">
            {customers.map(customer => (
              <Card
                key={customer.id}
                className="p-6 border border-slate-100 shadow-md hover:shadow-lg transition-all rounded-xl cursor-pointer"
                onClick={() => setSelectedCustomer(customer)}
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <Building2 className="w-6 h-6 text-blue-600" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-slate-800 text-lg mb-2">
                      {customer.name}
                    </h3>

                    <div className="space-y-2">
                      {/* location removed per request */}

                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-slate-400 flex-shrink-0" />
                        <p className="text-sm text-slate-600">{formatPhone(customer.phone)}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <ClientFormModal
        open={showAddModal}
        title="Add Client"
        onClose={() => setShowAddModal(false)}
        onSubmit={handleAddClient}
        submitting={adding}
      />

      {selectedCustomer && !showAddModal && !editingCustomer && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-start justify-center px-4 py-10 overflow-y-auto"
          onClick={() => {
            if (!editingCustomer) setSelectedCustomer(null);
          }}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl p-6 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
                <Building2 className="w-6 h-6 text-blue-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs uppercase tracking-wide text-slate-500">Customer</p>
                <h2 className="text-xl font-semibold text-slate-900 leading-tight">{selectedCustomer.name}</h2>
              </div>
              <button
                className="ml-2 text-slate-500 hover:text-slate-700"
                onClick={() => setSelectedCustomer(null)}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-2 mb-4">
              {user?.role === 'admin' && (
                <>
                  <Button variant="outline" size="sm" onClick={() => openEditForSelected(selectedCustomer)}>
                    <Edit className="w-4 h-4" />
                  </Button>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-red-200 text-red-600 hover:bg-red-50"
                      onClick={() => {
                        const confirmation = window.prompt('Type DELETE CUSTOMER to confirm deletion');
                        if (confirmation === 'DELETE CUSTOMER') {
                          handleDeleteSelected();
                        }
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </>
              )}
            </div>

            <div className="divide-y divide-slate-100">
              {selectedCustomer.address && (
                <div className="py-3 flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center">
                    <MapPin className="w-4 h-4 text-slate-500" />
                  </div>
                  <div className="text-sm text-slate-700 leading-relaxed">
                    <div className="font-medium text-slate-900">Address</div>
                    <div>{selectedCustomer.address}</div>
                  </div>
                </div>
              )}
              {selectedCustomer.phone && (
                <div className="py-3 flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center">
                    <Phone className="w-4 h-4 text-slate-500" />
                  </div>
                  <div className="text-sm text-slate-700 leading-relaxed">
                    <div className="font-medium text-slate-900">Phone</div>
                    <div>{selectedCustomer.phone}</div>
                  </div>
                </div>
              )}
              {selectedCustomer.type && (
                <div className="py-3 flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center">
                    <UserIcon className="w-4 h-4 text-slate-500" />
                  </div>
                  <div className="text-sm text-slate-700 leading-relaxed">
                    <div className="font-medium text-slate-900">Type</div>
                    <div>{selectedCustomer.type}</div>
                  </div>
                </div>
              )}
              {(selectedCustomer.contact_person || selectedCustomer.contactPerson) && (
                <div className="py-3 flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center">
                    <UserIcon className="w-4 h-4 text-slate-500" />
                  </div>
                  <div className="text-sm text-slate-700 leading-relaxed">
                    <div className="font-medium text-slate-900">Contact</div>
                    <div>{selectedCustomer.contact_person || selectedCustomer.contactPerson}</div>
                  </div>
                </div>
              )}
              {selectedCustomer.email && (
                <div className="py-3 flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center">
                    <Mail className="w-4 h-4 text-slate-500" />
                  </div>
                  <div className="text-sm text-slate-700 leading-relaxed">
                    <div className="font-medium text-slate-900">Email</div>
                    <div>{selectedCustomer.email}</div>
                  </div>
                </div>
              )}
              {selectedCustomer.latitude && selectedCustomer.longitude && (
                <div className="py-3 flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center">
                    <Navigation className="w-4 h-4 text-slate-500" />
                  </div>
                  <div className="text-sm text-slate-700 leading-relaxed">
                    <div className="font-medium text-slate-900">Coordinates</div>
                    <div>{selectedCustomer.latitude}, {selectedCustomer.longitude}</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {editingCustomer && (
        <ClientFormModal
          open={true}
          title="Edit Client"
          initialData={{
            name: editingCustomer.name || '',
            type: editingCustomer.type || '',
            phone: editingCustomer.phone || '',
            contactPerson: editingCustomer.contact_person || editingCustomer.contactPerson || '',
            email: editingCustomer.email || '',
            address: editingCustomer.address || '',
            city: editingCustomer.city || '',
            state: editingCustomer.state || '',
            postalCode: editingCustomer.postalCode || '',
            country: editingCustomer.country || 'India',
            latitude: editingCustomer.latitude?.toString() || '',
            longitude: editingCustomer.longitude?.toString() || ''
          }}
          onClose={closeEditModal}
          onSubmit={handleUpdateClient}
          submitting={savingEdit}
        />
      )}
    </div>
  );
}
