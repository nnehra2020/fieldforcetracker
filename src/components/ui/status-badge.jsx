import React from 'react';
import { CheckCircle2, AlertTriangle, Clock, MapPin } from 'lucide-react';

export const StatusBadge = ({ status, children, className = '', ...props }) => {
  const statusConfig = {
    success: {
      icon: CheckCircle2,
      classes: 'bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-700 border border-emerald-200',
      iconColor: 'text-emerald-600'
    },
    warning: {
      icon: AlertTriangle,
      classes: 'bg-gradient-to-r from-amber-50 to-orange-50 text-amber-700 border border-amber-200',
      iconColor: 'text-amber-600'
    },
    danger: {
      icon: AlertTriangle,
      classes: 'bg-gradient-to-r from-red-50 to-rose-50 text-red-700 border border-red-200 animate-pulse',
      iconColor: 'text-red-600'
    },
    info: {
      icon: Clock,
      classes: 'bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 border border-blue-200',
      iconColor: 'text-blue-600'
    },
    location: {
      icon: MapPin,
      classes: 'bg-gradient-to-r from-purple-50 to-pink-50 text-purple-700 border border-purple-200',
      iconColor: 'text-purple-600'
    }
  };

  const config = statusConfig[status] || statusConfig.info;
  const Icon = config.icon;

  return (
    <div 
      className={`inline-flex items-center gap-2 px-3 py-2 rounded-full text-sm font-medium transition-all duration-200 ${config.classes} ${className}`}
      {...props}
    >
      <Icon className={`w-4 h-4 ${config.iconColor}`} />
      {children}
    </div>
  );
};