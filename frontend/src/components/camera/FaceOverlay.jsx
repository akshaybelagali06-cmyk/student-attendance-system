import React from 'react';

const FaceOverlay = ({ faces, dimensions }) => {
  if (!faces || faces.length === 0 || !dimensions.videoWidth) return null;

  const { width, height, videoWidth, videoHeight } = dimensions;

  // Compute horizontal and vertical scaling factors
  const scaleX = width / videoWidth;
  const scaleY = height / videoHeight;

  return (
    <div 
      className="absolute inset-0 pointer-events-none z-10 overflow-hidden"
      style={{ width, height }}
    >
      {faces.map((face, index) => {
        const { location, name, confidence, matched, isNew } = face;
        
        // Calculate box dimensions relative to the HTML client dimensions
        const boxTop = location.top * scaleY;
        const boxLeft = location.left * scaleX;
        const boxWidth = (location.right - location.left) * scaleX;
        const boxHeight = (location.bottom - location.top) * scaleY;

        // Theme colors based on match state
        const borderClass = matched 
          ? isNew 
            ? 'border-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.5)] bg-emerald-500/5 pulse-box'
            : 'border-indigo-400 shadow-[0_0_8px_rgba(99,102,241,0.3)] bg-indigo-500/5'
          : 'border-red-500 shadow-[0_0_8px_rgba(239,68,68,0.3)] bg-red-500/5';
          
        const labelBgClass = matched 
          ? isNew ? 'bg-emerald-500' : 'bg-indigo-500'
          : 'bg-red-500';

        return (
          <div
            key={index}
            className={`absolute border-2 rounded-lg transition-all duration-150 ${borderClass}`}
            style={{
              top: boxTop,
              left: boxLeft,
              width: boxWidth,
              height: boxHeight,
            }}
          >
            {/* Label box overlayed at the top or bottom of the frame */}
            <div 
              className={`absolute -bottom-7 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded text-[10px] font-bold text-white whitespace-nowrap shadow-md ${labelBgClass}`}
            >
              {name} {matched && `(${(confidence * 100).toFixed(0)}%)`}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default FaceOverlay;
