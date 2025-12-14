import React, { useEffect, useMemo, useState } from 'react';
import { useSupabase } from '../context/SupabaseContext.jsx';
import { Card } from "@/components/ui/card.jsx";
import { Building2, Phone, MapPin, ArrowLeft, Plus, Mail, User as UserIcon, Navigation, X, Edit, Trash2, Search, Home } from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import { useNavigate, useLocation } from 'react-router-dom';
import ClientFormModal from "@/components/ClientFormModal.jsx";

const WhatsAppIcon = ({ className = '' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12 .5C5.65.5.5 5.36.5 11.58c0 2.25.67 4.33 1.82 6.09L.5 23.5l6.05-1.96A11.72 11.72 0 0 0 12 22.66c6.35 0 11.5-4.86 11.5-10.92C23.5 5.36 18.35.5 12 .5Zm0 20.74c-1.69 0-3.35-.48-4.77-1.38l-.34-.21-3.58 1.16 1.17-3.36-.23-.35a9.36 9.36 0 0 1-1.5-5.24c0-5.13 4.38-9.31 9.75-9.31 5.38 0 9.76 4.18 9.76 9.31 0 5.14-4.38 9.32-9.76 9.32Zm5.32-6.87c-.29-.14-1.73-.85-2-.95-.27-.1-.47-.14-.66.14-.2.29-.76.95-.93 1.15-.17.19-.34.21-.63.07-.29-.14-1.22-.44-2.32-1.41-.86-.75-1.45-1.67-1.62-1.95-.17-.29-.02-.44.12-.58.12-.12.29-.32.43-.48.14-.15.17-.26.25-.43.09-.19.04-.34-.02-.48-.06-.14-.66-1.58-.9-2.17-.24-.58-.48-.5-.66-.5-.17 0-.37 0-.57 0-.2 0-.52.08-.79.38-.27.29-1.04 1-1.04 2.45 0 1.45 1.07 2.85 1.22 3.04.15.19 2.1 3.2 5.08 4.34.71.3 1.27.48 1.71.61.72.23 1.38.2 1.9.12.58-.09 1.73-.7 1.98-1.38.24-.67.24-1.24.17-1.36-.07-.12-.26-.2-.55-.34Z" />
  </svg>
);

const normalizePhoneNumber = (raw) => {
  if (!raw) return null;
  const digits = raw.replace(/[^\d]/g, '');
  if (digits.length < 10) return null;
  return digits.startsWith('91') ? digits : `91${digits}`.slice(-12);
};

const formatPhone = (raw) => {
  if (!raw) return '';
  const digits = raw.replace(/[^\d]/g, '');
  if (digits.length < 10) return raw;
  if (digits.length === 10) return `+91 ${digits.slice(0,5)} ${digits.slice(5)}`;
  if (digits.length === 12 && digits.startsWith('91')) return `+${digits.slice(0,2)} ${digits.slice(2,7)} ${digits.slice(7)}`;
  if (digits.length === 13 && digits.startsWith('091')) return `+${digits.slice(1,3)} ${digits.slice(3,8)} ${digits.slice(8)}`;
  return raw;
};

const buildWhatsAppLink = (raw) => {
  const number = normalizePhoneNumber(raw);
  return number ? `https://wa.me/${number}` : null;
};

const formatCityLine = (customer) => {
  const city = customer.city || '';
  const state = customer.state || '';
  const pin = customer.postal_code || customer.postalCode || '';
  const parts = [city, state].filter(Boolean).join(', ');
  return [parts, pin ? `PIN ${pin}` : null].filter(Boolean).join(' • ');
};

const telHref = (raw) => {
  const number = normalizePhoneNumber(raw);
  return number ? `tel:+${number}` : null;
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
  const [searchQuery, setSearchQuery] = useState('');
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
    let entries = Object.entries(groupedByCity)
      .filter(([city]) => selectedCity === 'all' || city === selectedCity);
    
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      entries = entries.map(([city, customers]) => [
        city,
        customers.filter(customer => 
          customer.name?.toLowerCase().includes(query) ||
          customer.type?.toLowerCase().includes(query) ||
          customer.phone?.includes(query) ||
          customer.email?.toLowerCase().includes(query)
        )
      ]).filter(([, customers]) => customers.length > 0);
    }
    
    return entries;
  }, [groupedByCity, selectedCity, searchQuery]);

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

  const backPath = user?.role === 'admin' ? '/admin-home' : '/employee-dashboard';

  const handleDeleteSelected = async () => {
    if (!selectedCustomer) return;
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
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-16">
          <div className="flex items-center gap-3 mb-6">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => navigate(backPath)}
              className="text-white hover:bg-white/10 transition-colors duration-200"
            >
              {user?.role === 'admin' ? <Home className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
            </Button>
            <div>
              <h1 className="text-2xl font-semibold text-white">Customers</h1>
              <p className="text-white/70 text-sm mt-1">{customers?.length || 0} clients • Quick access to contact info</p>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-white/50" />
              <input
                type="text"
                placeholder="Search customers by name, type, phone, or email..."
                className="w-full h-10 pl-10 pr-4 rounded-lg border border-white/30 bg-white/10 text-white placeholder-white/50 text-sm focus:outline-none focus:ring-2 focus:ring-white/30 transition-all duration-200"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              {user?.role === 'admin' && (
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="h-10 px-3 rounded-lg border border-white/30 bg-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-white/30 transition-all duration-200"
                >
                  {cityOptions.map(city => (
                    <option key={city} value={city} className="text-slate-900">
                      {city === 'all' ? 'All cities' : city}
                    </option>
                  ))}
                </select>
              )}
              <Button 
                size="sm"
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-4 py-2 rounded-lg transition-all duration-200 transform hover:scale-105"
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

      <div className="max-w-6xl mx-auto px-4 sm:px-6 -mt-12 pb-12 space-y-6">
        {actionError && (
          <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
            {actionError}
          </div>
        )}

        <CustomersList 
          customers={customers}
          filteredEntries={filteredEntries}
          searchQuery={searchQuery}
          user={user}
          onAddClient={() => setShowAddModal(true)}
          onSelectCustomer={setSelectedCustomer}
          onResetFilters={() => setSelectedCity('all')}
        />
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
                        if (window.confirm('Delete this customer? This will remove all related visits and data.')) {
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

function CustomersList({ customers, filteredEntries, searchQuery, user, onAddClient, onSelectCustomer, onResetFilters }) {
  if (!customers || customers.length === 0) {
    return (
      <div className="text-center text-slate-600 py-10 bg-white rounded-xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">No customers yet</h3>
        <Button
          className="bg-slate-900 hover:bg-slate-900 text-white border border-slate-900 shadow-sm"
          onClick={onAddClient}
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Client
        </Button>
      </div>
    );
  }

  if (filteredEntries.length === 0) {
    return (
      <Card className="p-12 text-center shadow-lg bg-white/80 backdrop-blur-sm rounded-2xl">
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 mx-auto flex items-center justify-center mb-6">
          <Building2 className="w-10 h-10 text-blue-500" />
        </div>
        <h3 className="text-xl font-semibold text-slate-800 mb-3">No customers found</h3>
        <p className="text-slate-500 mb-6 max-w-md mx-auto">
          {searchQuery ? 'Try adjusting your search terms or filters' : 'Add your first client to get started'}
        </p>
        {user?.role === 'admin' && (
          <Button
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-2 rounded-lg transition-all duration-200 transform hover:scale-105"
            onClick={() => {
              onResetFilters();
              onAddClient();
            }}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Client
          </Button>
        )}
      </Card>
    );
  }

  const allCustomers = filteredEntries.flatMap(([, cityCustomers]) => cityCustomers);

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {allCustomers.map(customer => (
        <CustomerCard key={customer.id} customer={customer} onSelect={onSelectCustomer} />
      ))}
    </div>
  );
}

function CustomerCard({ customer, onSelect }) {
  return (
    <Card
      className="bg-white/80 backdrop-blur-sm p-5 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer transform hover:scale-[1.02] group border border-slate-200/50 rounded-2xl"
      onClick={() => onSelect(customer)}
    >
      <div className="flex items-center gap-3 mb-3">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-200 group-hover:shadow-lg">
          <Building2 className="w-6 h-6 text-blue-600" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-slate-900 mb-1 truncate group-hover:text-blue-600 transition-colors">
            {customer.name}
          </h3>
          {customer.type && (
            <span className="bg-gradient-to-r from-slate-50 to-gray-50 text-slate-700 px-2 py-1 rounded-lg text-xs font-medium border border-slate-200">
              {customer.type}
            </span>
          )}
        </div>
      </div>
      
      {customer.phone && (
        <div className="flex items-center gap-2 text-sm text-slate-600 mb-3">
          <Phone className="w-4 h-4 text-slate-400" />
          <span>{formatPhone(customer.phone)}</span>
        </div>
      )}
      
      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        {customer.phone && (
          <>
            <Button
              size="sm"
              variant="outline"
              className="flex-1 h-8 text-xs hover:bg-green-50 hover:border-green-300 transition-all duration-200"
              onClick={(e) => {
                e.stopPropagation();
                const href = telHref(customer.phone);
                if (href) window.location.href = href;
              }}
            >
              <Phone className="w-3 h-3 mr-1 text-green-600" />
              Call
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="flex-1 h-8 text-xs hover:bg-green-50 hover:border-green-300 transition-all duration-200"
              onClick={(e) => {
                e.stopPropagation();
                const link = buildWhatsAppLink(customer.phone);
                if (link) window.open(link, '_blank');
              }}
            >
              <WhatsAppIcon className="w-3 h-3 mr-1 text-green-600" />
              Chat
            </Button>
          </>
        )}
        {hasCoords(customer) && (
          <Button
            size="sm"
            variant="outline"
            className="h-8 w-8 p-0 hover:bg-blue-50 hover:border-blue-300 transition-all duration-200"
            onClick={(e) => {
              e.stopPropagation();
              window.open(`https://www.google.com/maps?q=${customer.latitude},${customer.longitude}`, '_blank');
            }}
            title="Navigate"
          >
            <Navigation className="w-4 h-4 text-blue-600" />
          </Button>
        )}
      </div>
    </Card>
  );
}
