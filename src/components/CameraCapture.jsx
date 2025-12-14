import React, { useState, useRef } from 'react';
import { Button } from "@/components/ui/button.jsx";
import { Camera, MapPin, Loader2, CheckCircle2, AlertTriangle } from "lucide-react";

export default function CameraCapture({ onCapture, buttonText = "Take Photo", required = false, disabled = false, facingMode = 'environment' }) {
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
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
      );
    });
  };

  const getAddress = async (lat, lng) => {
    try {
      // Validate coordinates
      const latitude = parseFloat(lat);
      const longitude = parseFloat(lng);
      
      if (isNaN(latitude) || isNaN(longitude) || 
          latitude < -90 || latitude > 90 || 
          longitude < -180 || longitude > 180) {
        return "Invalid coordinates";
      }
      
      // Simple coordinate-based address (avoiding CORS)
      return `Location: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
    } catch {
      return "Address not available";
    }
  };

  const startCamera = async () => {
    setLoading(true);
    setError(null);
    
    // Check if camera is available
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError('Camera not supported on this device');
      setLoading(false);
      return;
    }
    
    try {
      console.log('Requesting camera access...');
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode, 
          width: { ideal: 1280 }, 
          height: { ideal: 720 }
        }
      });
      
      console.log('Camera access granted');
      setStream(mediaStream);
      setShowCamera(true);
      
      // Wait for video element to be rendered
      setTimeout(() => {
        if (videoRef.current) {
          const videoEl = videoRef.current;
          videoEl.srcObject = mediaStream;
          
          const onLoaded = () => {
            console.log('Video metadata loaded, starting playback');
            videoEl.play()
              .then(() => console.log('Video playing successfully'))
              .catch(err => console.error('Video play error:', err));
            videoEl.removeEventListener('loadedmetadata', onLoaded);
          };
          
          videoEl.addEventListener('loadedmetadata', onLoaded);
          
          // Force immediate play attempt
          setTimeout(() => {
            if (videoEl.readyState >= 2) {
              console.log('Force playing video');
              videoEl.play().catch(console.error);
            }
          }, 100);
        } else {
          console.error('Video ref still null after timeout');
        }
      }, 50);
    } catch (err) {
      console.error('Camera access error:', err);
      let errorMessage = 'Camera access required for verification';
      
      switch (err.name) {
        case 'NotAllowedError':
          errorMessage = 'Camera access denied. Please allow camera permissions and try again.';
          break;
        case 'NotFoundError':
          errorMessage = 'No camera found on this device.';
          break;
        case 'NotReadableError':
          errorMessage = 'Camera is being used by another application.';
          break;
        case 'OverconstrainedError':
          errorMessage = 'Camera constraints not supported.';
          break;
        default:
          errorMessage = `Camera error: ${err.message || 'Unknown error'}`;
      }
      
      setError(errorMessage);
    }
    setLoading(false);
  };

  const capturePhoto = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    
    setLoading(true);
    try {
      const location = await getLocation();
      const address = await getAddress(location.latitude, location.longitude);

      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0);

      canvas.toBlob((blob) => {
        if (!blob) {
          setError('Failed to create photo');
          setLoading(false);
          return;
        }
        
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
          <div className="relative rounded-2xl overflow-hidden bg-slate-900 aspect-video min-h-[300px]">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
              style={{ display: 'block' }}
            />
            <div className="absolute top-2 left-2 bg-black/50 text-white px-2 py-1 rounded text-xs">
              Camera Active
            </div>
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