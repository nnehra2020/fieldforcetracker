import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Users, UserPlus } from 'lucide-react';
import LogoutButton from '@/components/LogoutButton.jsx';

export default function AdminLanding() {
  const navigate = useNavigate();

  const tiles = [
    {
      title: 'Team Monitoring',
      desc: 'Live verification, alerts, and visit insights',
      icon: Shield,
      action: () => navigate('/team-dashboard'),
      tone: 'from-indigo-500/15'
    },
    {
      title: 'Employee Management',
      desc: 'Add, manage, and organize your field force team',
      icon: UserPlus,
      action: () => navigate('/employee-management'),
      tone: 'from-green-500/15'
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
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-12">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-semibold text-white leading-tight">Admin Dashboard</h1>
              <p className="text-sm text-white/80">AutoRobotics Field Force Tracker</p>
            </div>
            <LogoutButton
              variant="secondary"
              size="sm"
              className="bg-white/10 text-white border border-white/20 hover:bg-white/20"
            />
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 -mt-10 pb-10 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {tiles.map((tile) => (
            <button
              key={tile.title}
              onClick={tile.action}
              className="text-left bg-white rounded-2xl shadow-lg border border-slate-100 p-6 transition hover:-translate-y-0.5 hover:shadow-xl"
            >
              <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${tile.tone} to-white flex items-center justify-center mb-4`}>
                <tile.icon className="w-7 h-7 text-slate-800" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-2">{tile.title}</h3>
              <p className="text-sm text-slate-600">{tile.desc}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
