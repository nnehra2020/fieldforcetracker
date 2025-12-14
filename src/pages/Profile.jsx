import React, { useEffect, useState } from 'react';
import { useSupabase } from '../context/SupabaseContext.jsx';
import Header from "@/components/Header.jsx";
import { Card } from "@/components/ui/card.jsx";
import { Badge } from "@/components/ui/badge.jsx";
import { Button } from "@/components/ui/button.jsx";
import { User, Mail, Shield, MapPin, Hash, Clock } from "lucide-react";
import { useNavigate } from 'react-router-dom';

export default function Profile() {
  const { user, getTodayAttendance, loading } = useSupabase();
  const [attendance, setAttendance] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const loadAttendance = async () => {
      try {
        const today = await getTodayAttendance();
        setAttendance(today);
      } catch (error) {
        console.error('Failed to load attendance', error);
      }
    };
    loadAttendance();
  }, [getTodayAttendance]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center text-slate-500">Loading profile...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wide">Profile</p>
            <h1 className="text-2xl font-bold text-slate-900">{user?.name}</h1>
            <p className="text-sm text-slate-500">{user?.email}</p>
          </div>
          <Button variant="outline" onClick={() => navigate('/employee-dashboard')}>
            Back to Dashboard
          </Button>
        </div>

        <Card className="p-6 border border-slate-100 shadow-md rounded-xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
              <User className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="font-semibold text-slate-900">{user?.name}</p>
              <p className="text-sm text-slate-500">{user?.email}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InfoRow icon={Shield} label="Role" value={user?.role || '—'} />
            <InfoRow icon={MapPin} label="Territory" value={user?.territory || '—'} />
            <InfoRow icon={Hash} label="Employee ID" value={user?.employee_id || '—'} />
            <InfoRow icon={Mail} label="Contact" value={user?.email || '—'} />
          </div>

          <div className="mt-4 flex items-center gap-2">
            <Badge variant="secondary" className="bg-blue-50 text-blue-700">
              {user?.role === 'admin' ? 'Admin' : 'Sales Executive'}
            </Badge>
            {attendance?.check_out_time ? (
              <Badge className="bg-slate-100 text-slate-700">Checked out</Badge>
            ) : attendance ? (
              <Badge className="bg-emerald-100 text-emerald-700">Checked in</Badge>
            ) : (
              <Badge className="bg-amber-100 text-amber-700">Not checked in</Badge>
            )}
          </div>
        </Card>

        <Card className="p-6 border border-slate-100 shadow-md rounded-xl">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Today</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm text-slate-700">
            <TimeRow label="Check-in" time={attendance?.check_in_time} />
            <TimeRow label="Check-out" time={attendance?.check_out_time} />
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-500" />
              <span>Status: </span>
              <span className="font-medium">
                {attendance?.check_out_time ? 'Day complete' : attendance ? 'Active' : 'Not started'}
              </span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-2 text-sm text-slate-700">
      <Icon className="w-4 h-4 text-slate-500 mt-0.5" />
      <div>
        <p className="text-xs uppercase tracking-wide text-slate-400">{label}</p>
        <p className="font-medium text-slate-900">{value}</p>
      </div>
    </div>
  );
}

function TimeRow({ label, time }) {
  return (
    <div className="flex items-center gap-2">
      <Clock className="w-4 h-4 text-slate-500" />
      <span>{label}:</span>
      <span className="font-medium">
        {time ? new Date(time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--'}
      </span>
    </div>
  );
}
