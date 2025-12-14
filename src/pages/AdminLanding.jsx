import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button.jsx';
import { Shield, Users, LogOut } from 'lucide-react';
import { useSupabase } from '@/context/SupabaseContext.jsx';

export default function AdminLanding() {
  const navigate = useNavigate();
  const { logout } = useSupabase();

  const tiles = [
    {
      title: 'Team Monitoring',
      desc: 'Live verification, alerts, and visit insights',
      icon: Shield,
      action: () => navigate('/admin-dashboard'),
      tone: 'from-indigo-500/15'
    },
    {
      title: 'Customers',
      desc: 'Manage client records and assignments',
      icon: Users,
      action: () => navigate('/customers'),
      tone: 'from-blue-500/15'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-14 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-wide text-white/80">Admin</p>
            <h1 className="text-3xl font-semibold leading-tight text-white">AutoRobotics Field Tracker</h1>
          </div>
          <Button
            variant="secondary"
            size="sm"
            className="bg-white/10 text-white border border-white/20 hover:bg-white/20"
            onClick={logout}
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 -mt-10 pb-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {tiles.map((tile) => (
            <button
              key={tile.title}
              onClick={tile.action}
              className="text-left bg-white rounded-2xl shadow-md border border-slate-100 p-5 transition hover:-translate-y-0.5 hover:shadow-lg"
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${tile.tone} to-white flex items-center justify-center mb-3`}>
                <tile.icon className="w-6 h-6 text-slate-800" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-1">{tile.title}</h3>
              <p className="text-sm text-slate-600">{tile.desc}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
