import React from 'react';
import { Badge } from "@/components/ui/badge.jsx";
import { MapPin, AlertTriangle, CheckCircle2, Clock } from "lucide-react";

export default function LocationVerification({ visitLocation, customerLocation, timestamp }) {
  if (!visitLocation || !customerLocation) return null;

  // Validate coordinates
  const isValidCoordinate = (lat, lon) => {
    return typeof lat === 'number' && typeof lon === 'number' &&
           lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180 &&
           !isNaN(lat) && !isNaN(lon);
  };

  if (!isValidCoordinate(visitLocation.latitude, visitLocation.longitude) ||
      !isValidCoordinate(customerLocation.latitude, customerLocation.longitude)) {
    return (
      <div className="border rounded-lg p-4 text-red-600 bg-red-50 border-red-200">
        <div className="flex items-center gap-3">
          <AlertTriangle className="w-5 h-5" />
          <span className="font-semibold">Invalid Location Data</span>
        </div>
      </div>
    );
  }

  // Calculate distance between visit and customer location
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = lat1 * Math.PI/180;
    const φ2 = lat2 * Math.PI/180;
    const Δφ = (lat2-lat1) * Math.PI/180;
    const Δλ = (lon2-lon1) * Math.PI/180;

    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

    return R * c; // Distance in meters
  };

  const distance = calculateDistance(
    visitLocation.latitude,
    visitLocation.longitude,
    customerLocation.latitude,
    customerLocation.longitude
  );

  const isNearCustomer = distance <= 500; // Within 500 meters
  const isSuspicious = distance > 2000; // More than 2km away

  const getVerificationStatus = () => {
    if (isNearCustomer) {
      return {
        icon: CheckCircle2,
        color: 'text-emerald-600 bg-emerald-50 border-emerald-200',
        text: 'Verified Location',
        distance: `${Math.round(distance)}m from customer`
      };
    } else if (isSuspicious) {
      return {
        icon: AlertTriangle,
        color: 'text-red-600 bg-red-50 border-red-200',
        text: 'Location Mismatch',
        distance: distance >= 1000 
          ? `${(distance/1000).toFixed(1)}km from customer` 
          : `${Math.round(distance)}m from customer`
      };
    } else {
      return {
        icon: MapPin,
        color: 'text-amber-600 bg-amber-50 border-amber-200',
        text: 'Location Check',
        distance: distance >= 1000 
          ? `${(distance/1000).toFixed(1)}km from customer` 
          : `${Math.round(distance)}m from customer`
      };
    }
  };

  const status = getVerificationStatus();
  const StatusIcon = status.icon;

  return (
    <div className={`border rounded-lg p-4 ${status.color}`}>
      <div className="flex items-center gap-3 mb-3">
        <StatusIcon className="w-5 h-5" />
        <div>
          <h4 className="font-semibold">{status.text}</h4>
          <p className="text-sm opacity-80">{status.distance}</p>
        </div>
      </div>
      
      <div className="space-y-2 text-sm">
        <div className="flex items-center gap-2">
          <Clock className="w-3 h-3" />
          <span>Captured: {new Date(timestamp).toLocaleString('en-IN')}</span>
        </div>
        
        <div className="grid grid-cols-2 gap-4 text-xs">
          <div>
            <p className="font-medium">Visit Location:</p>
            <p className="opacity-70">{visitLocation.latitude.toFixed(6)}, {visitLocation.longitude.toFixed(6)}</p>
          </div>
          <div>
            <p className="font-medium">Customer Location:</p>
            <p className="opacity-70">{customerLocation.latitude.toFixed(6)}, {customerLocation.longitude.toFixed(6)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}