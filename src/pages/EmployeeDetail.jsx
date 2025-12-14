import React from 'react';
import { Card } from "@/components/ui/card.jsx";
import { ArrowLeft, Users } from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import { useNavigate } from 'react-router-dom';
import Header from "@/components/Header.jsx";

export default function EmployeeDetail() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white px-6 py-8">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center gap-3 mb-4">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => navigate('/admin-dashboard')}
              className="text-white hover:bg-white/10"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <h1 className="text-2xl font-bold">Employee Details</h1>
          </div>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-6 py-8">
        <Card className="p-12 border-0 shadow-sm text-center">
          <Users className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h3 className="font-semibold text-slate-800 mb-2">Employee Details</h3>
          <p className="text-slate-500">Employee details view coming soon</p>
        </Card>
      </div>
    </div>
  );
}