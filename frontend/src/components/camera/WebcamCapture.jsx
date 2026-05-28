import React, { useRef, useState, useEffect, useCallback } from 'react';
import Webcam from 'react-webcam';
import { Camera, CameraOff, Play, Square, Loader2 } from 'lucide-react';
import Button from '../ui/Button';
import useAttendanceStore from '../../store/attendanceStore';
import FaceOverlay from './FaceOverlay';
import CameraStatus from './CameraStatus';

const WebcamCapture = ({ sessionId, onRecognized }) => {
  const webcamRef = useRef(null);
  const containerRef = useRef(null);
  
  const [isActive, setIsActive] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [faces, setFaces] = useState([]);
  
  const recognizeFrame = useAttendanceStore((state) => state.recognizeFrame);
  const isRecognizing = useAttendanceStore((state) => state.isRecognizing);

  const [dimensions, setDimensions] = useState({ width: 640, height: 480 });

  // Update overlay container dimensions on change
  const updateDimensions = useCallback(() => {
    if (webcamRef.current && webcamRef.current.video) {
      const videoWidth = webcamRef.current.video.videoWidth;
      const videoHeight = webcamRef.current.video.videoHeight;
      const displayWidth = webcamRef.current.video.clientWidth;
      const displayHeight = webcamRef.current.video.clientHeight;
      
      setDimensions({
        width: displayWidth || 640,
        height: displayHeight || 480,
        videoWidth: videoWidth || 640,
        videoHeight: videoHeight || 480
      });
    }
  }, []);

  useEffect(() => {
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, [updateDimensions]);

  // Frame processing loop
  useEffect(() => {
    let intervalId;
    
    if (isActive && cameraReady && sessionId) {
      const capture = async () => {
        if (!webcamRef.current) return;
        
        // Skip frame if previous api request is still processing
        if (isRecognizing) return;
        
        const imageSrc = webcamRef.current.getScreenshot();
        if (!imageSrc) return;
        
        // Send frame for recognition
        const result = await recognizeFrame(imageSrc, sessionId);
        
        if (result && result.recognized) {
          // Store detected faces to draw boxes
          const mappedFaces = (result.recognized || []).map(r => ({
            location: r.location,
            name: r.name || 'Recognizing...',
            confidence: r.confidence,
            matched: r.confidence > 0,
            isNew: r.isNew
          }));
          
          setFaces(mappedFaces);
          
          if (onRecognized && result.recognized.length > 0) {
            onRecognized(result.recognized);
          }
        }
      };

      // Process a frame every 1200ms
      intervalId = setInterval(capture, 1200);
    } else {
      setFaces([]);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isActive, cameraReady, sessionId, isRecognizing, recognizeFrame, onRecognized]);

  const handleStart = () => {
    setIsActive(true);
  };

  const handleStop = () => {
    setIsActive(false);
    setCameraReady(false);
    setFaces([]);
  };

  const videoConstraints = {
    width: 1280,
    height: 720,
    facingMode: 'user',
  };

  return (
    <div className="flex flex-col items-center space-y-6 w-full">
      {/* Webcam Feed Wrapper */}
      <div 
        ref={containerRef}
        className="relative w-full aspect-video max-w-2xl bg-slate-950 rounded-2xl border border-[var(--border)] overflow-hidden shadow-2xl flex items-center justify-center"
      >
        {isActive ? (
          <>
            <Webcam
              audio={false}
              ref={webcamRef}
              screenshotFormat="image/jpeg"
              videoConstraints={videoConstraints}
              onUserMedia={() => {
                setCameraReady(true);
                // Give video buffer 200ms to mount and paint before getting dimensions
                setTimeout(updateDimensions, 200);
              }}
              onUserMediaError={() => handleStop()}
              className="w-full h-full object-cover rounded-2xl"
            />
            
            {cameraReady && (
              <FaceOverlay 
                faces={faces} 
                dimensions={dimensions} 
              />
            )}
            
            {!cameraReady && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 bg-slate-950/90 z-10 space-y-3">
                <Loader2 className="animate-spin text-indigo-500" size={32} />
                <p className="text-sm font-medium">Starting camera...</p>
              </div>
            )}
          </>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-[var(--text-secondary)] space-y-4">
            <div className="p-4 rounded-full bg-slate-100 dark:bg-slate-900 text-slate-400">
              <CameraOff size={36} />
            </div>
            <div className="text-center">
              <p className="font-semibold text-[var(--text-primary)]">Camera is deactivated</p>
              <p className="text-xs max-w-xs mx-auto mt-1">Activate the webcam to start real-time biometric student recognition.</p>
            </div>
          </div>
        )}
        
        {/* Status Badge */}
        {isActive && cameraReady && (
          <CameraStatus isProcessing={isRecognizing} faceCount={faces.length} />
        )}
      </div>

      {/* Control Buttons */}
      <div className="flex items-center space-x-4">
        {!isActive ? (
          <Button
            variant="primary"
            onClick={handleStart}
            icon={<Play size={16} />}
          >
            Start Camera
          </Button>
        ) : (
          <Button
            variant="danger"
            onClick={handleStop}
            icon={<Square size={16} />}
          >
            Stop Camera
          </Button>
        )}
      </div>
    </div>
  );
};

export default WebcamCapture;
