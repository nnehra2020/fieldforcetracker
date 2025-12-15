import React, { useState, useRef, useEffect } from 'react';
import { Button } from "@/components/ui/button.jsx";
import { Camera, X, RotateCcw, Loader2, CheckCircle2, AlertTriangle, FlipHorizontal } from "lucide-react";

export default function CameraCapture({ onCapture, buttonText = "Take Photo", required = false, disabled = false, facingMode = 'environment' }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [captured, setCaptured] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [currentFacingMode, setCurrentFacingMode] = useState(facingMode);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);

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

  const startCamera = async (facingModeToUse = currentFacingMode) => {
    setLoading(true);
    setError(null);
    
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError('Camera not supported on this device');
      setLoading(false);
      return;
    }
    
    try {
      // Stop existing stream
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      
      const constraints = {
        video: {
          facingMode: facingModeToUse,
          width: { ideal: facingModeToUse === 'user' ? 640 : window.innerWidth },
          height: { ideal: facingModeToUse === 'user' ? 480 : window.innerHeight },
          aspectRatio: { ideal: 4/3 },
          zoom: zoomLevel
        }
      };
      
      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      setStream(mediaStream);
      setShowCamera(true);
      setIsFullscreen(true);
      
      // Prevent body scroll when camera is active
      document.body.style.overflow = 'hidden';
      
      setTimeout(() => {
        if (videoRef.current) {
          const videoEl = videoRef.current;
          videoEl.srcObject = mediaStream;
          videoEl.play().catch(console.error);
        }
      }, 100);
    } catch (err) {
      console.error('Camera error:', err);
      let errorMessage = 'Camera access required';
      
      switch (err.name) {
        case 'NotAllowedError':
          errorMessage = 'Please allow camera access';
          break;
        case 'NotFoundError':
          errorMessage = 'No camera found';
          break;
        case 'NotReadableError':
          errorMessage = 'Camera in use by another app';
          break;
        default:
          errorMessage = 'Camera error occurred';
      }
      
      setError(errorMessage);
    }
    setLoading(false);
  };
  
  const switchCamera = async () => {
    const newFacingMode = currentFacingMode === 'environment' ? 'user' : 'environment';
    setCurrentFacingMode(newFacingMode);
    setZoomLevel(1); // Reset zoom when switching cameras
    await startCamera(newFacingMode);
  };
  
  const handleZoom = (direction) => {
    const newZoom = direction === 'in' ? Math.min(zoomLevel * 1.2, 3) : Math.max(zoomLevel / 1.2, 0.5);
    setZoomLevel(newZoom);
    
    // Apply zoom to video element
    if (videoRef.current) {
      videoRef.current.style.transform = `scale(${1/newZoom})`;
    }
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
    setIsFullscreen(false);
    document.body.style.overflow = 'auto';
  };
  
  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      document.body.style.overflow = 'auto';
    };
  }, [stream]);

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
        <div className={`${isFullscreen ? 'fixed inset-0 z-50 bg-black' : 'space-y-4'}`}>
          <div className={`relative ${isFullscreen ? 'w-full h-full' : 'rounded-2xl overflow-hidden bg-slate-900 aspect-video min-h-[300px]'}`}>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover transition-transform duration-200"
              style={{ transform: `scale(${1/zoomLevel})` }}
            />
            
            {/* Mobile Camera Controls Overlay */}
            {isFullscreen && (
              <>
                {/* Top Controls */}
                <div className="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/50 to-transparent">
                  <div className="flex justify-between items-center text-white">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={reset}
                      className="text-white hover:bg-white/20 p-2"
                    >
                      <X className="w-6 h-6" />
                    </Button>
                    
                    {/* Zoom Controls */}
                    <div className="flex items-center gap-2 bg-black/30 rounded-full px-3 py-1">
                      <button
                        onClick={() => handleZoom('out')}
                        className="text-white hover:bg-white/20 rounded-full w-8 h-8 flex items-center justify-center text-lg font-bold"
                      >
                        -
                      </button>
                      <span className="text-white text-sm min-w-[3rem] text-center">
                        {Math.round(zoomLevel * 100)}%
                      </span>
                      <button
                        onClick={() => handleZoom('in')}
                        className="text-white hover:bg-white/20 rounded-full w-8 h-8 flex items-center justify-center text-lg font-bold"
                      >
                        +
                      </button>
                    </div>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={switchCamera}
                      className="text-white hover:bg-white/20 p-2"
                    >
                      <FlipHorizontal className="w-6 h-6" />
                    </Button>
                  </div>
                </div>
                
                {/* Bottom Controls */}
                <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/50 to-transparent">
                  <div className="flex justify-center items-center">
                    <div className="flex items-center gap-8">
                      <Button
                        variant="ghost"
                        onClick={reset}
                        className="text-white hover:bg-white/20 px-6 py-3"
                      >
                        Cancel
                      </Button>
                      
                      {/* Large Capture Button */}
                      <button
                        onClick={capturePhoto}
                        disabled={loading}
                        className="w-20 h-20 rounded-full bg-white border-4 border-white shadow-lg active:scale-95 transition-transform flex items-center justify-center"
                      >
                        {loading ? (
                          <Loader2 className="w-8 h-8 animate-spin text-gray-600" />
                        ) : (
                          <div className="w-16 h-16 rounded-full bg-white border-2 border-gray-300" />
                        )}
                      </button>
                      
                      <div className="w-16" /> {/* Spacer for symmetry */}
                    </div>
                  </div>
                </div>
                
                {/* Focus indicator */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-32 h-32 border-2 border-white/50 rounded-lg" />
                </div>
              </>
            )}
          </div>
          
          <canvas ref={canvasRef} className="hidden" />
          
          {/* Non-fullscreen controls */}
          {!isFullscreen && (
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
          )}
        </div>
      ) : (
        <Button
          onClick={() => startCamera()}
          disabled={loading || disabled}
          className={`w-full h-14 text-base font-medium ${disabled ? 'bg-slate-200 text-slate-500 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 text-white active:bg-blue-800'} transition-colors`}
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