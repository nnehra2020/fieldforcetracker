import React, { useState, useRef } from 'react';
import { Button } from "@/components/ui/button.jsx";
import { Camera, MapPin, Loader2, CheckCircle2, AlertTriangle } from "lucide-react";

export default function CameraCapture({ onCapture, buttonText = "Take Photo", required = false, disabled = false }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [captured, setCaptured] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [stream, setStream] = useState(null);

  const getLocation = () => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Location access required"));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (position) => resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: new Date().toISOString()
        }),
        (error) => reject(new Error("Location access denied")),
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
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

  const startCamera = async () => {
    setLoading(true);
    setError(null);
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      setStream(mediaStream);
      setShowCamera(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      }, 100);
    } catch (err) {
      setError("Camera access required for verification");
    }
    setLoading(false);
  };

  const capturePhoto = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    
    setLoading(true);
    try {
      // Get real-time location
      const location = await getLocation();
      const address = await getAddress(location.latitude, location.longitude);

      // Capture photo with metadata
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0);

      // Convert to blob
      canvas.toBlob((blob) => {
        const photoData = {
          photo: blob,
          location,
          address,
          timestamp: location.timestamp,
          metadata: {
            accuracy: location.accuracy,
            capturedAt: new Date().toISOString()
          }
        };

        // Stop camera
        if (stream) {
          stream.getTracks().forEach(track => track.stop());
        }
        setShowCamera(false);
        setCaptured(true);
        onCapture(photoData);
        setLoading(false);
      }, 'image/jpeg', 0.9);
    } catch (err) {
      setError(err.message || "Failed to capture. Please try again.");
      setLoading(false);
    }
  };

  const reset = () => {
    setCaptured(false);
    setError(null);
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
    setShowCamera(false);
  };

  if (captured) {
    return (
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 text-emerald-600 bg-emerald-50 px-4 py-2 rounded-xl">
          <CheckCircle2 className="w-5 h-5" />
          <span className="font-medium">Photo captured with location</span>
        </div>
        <Button variant="ghost" size="sm" onClick={reset}>
          Retake
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="bg-red-50 text-red-600 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" />
          {error}
        </div>
      )}

      {showCamera ? (
        <div className="space-y-4">
          <div className="relative rounded-2xl overflow-hidden bg-slate-900 aspect-video">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />
          </div>
          <canvas ref={canvasRef} className="hidden" />
          <div className="flex gap-3">
            <Button
              onClick={capturePhoto}
              disabled={loading}
              className="flex-1 bg-emerald-600 hover:bg-emerald-700"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin mr-2" />
              ) : (
                <Camera className="w-5 h-5 mr-2" />
              )}
              {loading ? "Capturing..." : "Take Photo"}
            </Button>
            <Button variant="outline" onClick={reset}>
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <Button
          onClick={startCamera}
          disabled={loading || disabled}
          className={`w-full h-14 text-base ${disabled ? 'bg-slate-200 text-slate-500 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 text-white'}`}
        >
          {loading ? (
            <Loader2 className="w-5 h-5 animate-spin mr-2" />
          ) : (
            <Camera className="w-5 h-5 mr-2" />
          )}
          {buttonText}
        </Button>
      )}
    </div>
  );
}
