import React, { useRef, useEffect, useState } from 'react';
import { frameData } from '../assets/frames/frame-data';

const CameraPage = ({ onCapture }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const [selectedFrame, setSelectedFrame] = useState('classic');
  const [isReady, setIsReady] = useState(false);

  const stopAllTracks = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => {
        track.stop();
        track.enabled = false;
      });
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
      videoRef.current.pause();
      videoRef.current.load();
    }
    setIsReady(false);
  };

  useEffect(() => {
    const startCamera = async () => {
      if (streamRef.current) return; // Don't start if already running
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480 }
        });
        streamRef.current = mediaStream;
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          videoRef.current.onloadedmetadata = () => setIsReady(true);
        }
      } catch (error) {
        console.error('Camera access failed:', error);
      }
    };

    const stopCamera = () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
      setIsReady(false);
    };
    
    const handleVisibilityChange = () => {
      if (document.hidden || document.visibilityState === 'hidden') {
        stopCamera();
      } else if (document.visibilityState === 'visible') {
        startCamera();
      }
    };
    
    startCamera();
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('beforeunload', stopCamera);
    window.addEventListener('pagehide', stopCamera);
    
    return () => {
      stopCamera();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', stopCamera);
      window.removeEventListener('pagehide', stopCamera);
    };
  }, []);

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current || !isReady) return;
    
    const canvas = canvasRef.current;
    const video = videoRef.current;
    const ctx = canvas.getContext('2d');
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0);
    
    const imageData = canvas.toDataURL('image/png');
    if (onCapture) {
      onCapture({ imageData, frameType: selectedFrame });
    }
  };

  return (
    <div className="flex flex-col items-center space-y-6">
      <div className="relative">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-80 h-80 object-cover rounded-lg shadow-lg"
        />
        <canvas ref={canvasRef} className="hidden" />
      </div>

      <div className="grid grid-cols-3 gap-2">
        {Object.values(frameData).map((frame) => (
          <button
            key={frame.id}
            onClick={() => setSelectedFrame(frame.id)}
            className={`p-2 rounded border-2 ${
              selectedFrame === frame.id ? 'border-blue-500' : 'border-gray-200'
            }`}
          >
            {frame.name}
          </button>
        ))}
      </div>

      <button
        onClick={capturePhoto}
        disabled={!isReady}
        className="bg-red-500 hover:bg-red-600 disabled:bg-gray-400 text-white px-8 py-4 rounded-full"
      >
        📸 {isReady ? 'Capture' : 'Loading...'}
      </button>
    </div>
  );
};

export default CameraPage;