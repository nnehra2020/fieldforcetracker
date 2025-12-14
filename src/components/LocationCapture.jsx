import React, { useState, useRef } from 'react';
import { Button } from "@/components/ui/button.jsx";
import { Camera, MapPin, Loader2, CheckCircle2 } from "lucide-react";

export default function LocationCapture({ onCapture, buttonText = "Capture Location" }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [captured, setCaptured] = useState(false);

  const getLocation = () => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation not supported"));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (position) => resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy
        }),
        (error) => reject(error),
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
      );
    });
  };

  const getAddress = async (lat, lng) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
      );
      const data = await response.json();
      return data.display_name || "Address not found";
    } catch {
      return "Address not available";
    }
  };

  const captureLocation = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const location = await getLocation();
      const address = await getAddress(location.latitude, location.longitude);
      
      const locationData = {
        latitude: location.latitude,
        longitude: location.longitude,
        address,
        timestamp: new Date().toISOString()
      };
      
      setCaptured(true);
      onCapture(locationData);
    } catch (err) {
      setError(err.message || "Failed to capture location");
    }
    
    setLoading(false);
  };

  if (captured) {
    return (
      <div className="flex items-center gap-2 text-emerald-600 bg-emerald-50 px-4 py-2 rounded-lg">
        <CheckCircle2 className="w-5 h-5" />
        <span>Location captured successfully</span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}
      
      <Button
        onClick={captureLocation}
        disabled={loading}
        className="w-full bg-blue-600 hover:bg-blue-700 h-12"
      >
        {loading ? (
          <Loader2 className="w-5 h-5 animate-spin mr-2" />
        ) : (
          <>
            <MapPin className="w-5 h-5 mr-2" />
            <Camera className="w-5 h-5 mr-2" />
          </>
        )}
        {loading ? "Capturing..." : buttonText}
      </Button>
    </div>
  );
}