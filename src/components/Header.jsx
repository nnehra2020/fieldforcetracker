import React, { useState } from 'react';
import { useSupabase } from '../context/SupabaseContext.jsx';
import { Button } from "@/components/ui/button.jsx";
import { LogOut, User, Menu, X, Home, MapPin, Users, History, Plus, LayoutDashboard } from "lucide-react";
import { useNavigate } from 'react-router-dom';

export default function Header() {
  const { user, logout } = useSupabase();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const greeting = (() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  })();
  const formattedDate = new Intl.DateTimeFormat('en-IN', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(new Date());

  const handleLogout = () => {
    logout();
  };

  const navItems = [
    ...((!user?.role || user?.role === 'employee') ? [{ label: 'Employee Dashboard', path: '/employee-dashboard', icon: LayoutDashboard }] : []),
    ...(user?.role === 'admin' ? [{ label: 'Admin Dashboard', path: '/admin-dashboard', icon: Home }] : []),
    { label: 'Customers', path: '/customers', icon: Users },
    { label: 'Profile', path: '/profile', icon: User },
    ...(user?.role !== 'admin' ? [{ label: 'Visit History', path: '/my-visits', icon: History }] : [])
  ];

  return (
    <div className="bg-slate-900 text-white shadow-sm px-6 py-3 relative">
      <div className="max-w-4xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/employee-dashboard')}>
          <User className="w-8 h-8 text-slate-200" />
          <div>
            <p className="font-semibold text-white">{user?.name}</p>
            <p className="text-xs uppercase tracking-wide text-slate-300">{greeting}</p>
            <p className="text-xs text-slate-300">{formattedDate}</p>
            <p className="text-sm text-slate-200">{user?.email}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2">
            {navItems.map((item) => (
              <Button
                key={item.path}
                variant="ghost"
                size="sm"
                className="text-white hover:text-slate-200"
                onClick={() => navigate(item.path)}
              >
                <item.icon className="w-4 h-4 mr-1" />
                {item.label}
              </Button>
            ))}
            <Button 
              variant="outline" 
              size="sm" 
              className="border-slate-300 text-white hover:text-slate-200"
              onClick={handleLogout}
            >
              <LogOut className="w-4 h-4 mr-1" />
              Logout
            </Button>
          </div>

          {/* Mobile hamburger */}
          <div className="relative md:hidden">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setOpen(!open)}
              className="text-white hover:text-slate-200"
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>

            {open && (
              <div className="absolute right-0 mt-2 bg-white border border-slate-200 rounded-xl shadow-lg w-64 z-20">
                <div className="p-2 flex flex-col gap-1">
                  {(!user?.role || user?.role === 'employee') && (
                    <MenuItem icon={LayoutDashboard} label="Employee Dashboard" onClick={() => { navigate('/employee-dashboard'); setOpen(false); }} />
                  )}
                  {user?.role === 'admin' && (
                    <MenuItem icon={Home} label="Admin Dashboard" onClick={() => { navigate('/admin-dashboard'); setOpen(false); }} />
                  )}
                  <MenuItem icon={Users} label="Customers" onClick={() => { navigate('/customers'); setOpen(false); }} />
                  <MenuItem icon={User} label="Profile" onClick={() => { navigate('/profile'); setOpen(false); }} />
                  {user?.role !== 'admin' && (
                    <MenuItem icon={History} label="Visit History" onClick={() => { navigate('/my-visits'); setOpen(false); }} />
                  )}
                  <MenuItem icon={LogOut} label="Logout" onClick={() => { handleLogout(); setOpen(false); }} danger />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function MenuItem({ icon: Icon, label, onClick, danger }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-left hover:bg-slate-100 ${
        danger ? 'text-red-600 hover:bg-red-50' : 'text-slate-700'
      }`}
    >
      <Icon className="w-4 h-4" />
      <span>{label}</span>
    </button>
  );
}
