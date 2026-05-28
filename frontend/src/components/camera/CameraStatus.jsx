import React from 'react';
import { Circle } from 'lucide-react';

const CameraStatus = ({ isProcessing, faceCount }) => {
  return (
    <div className="absolute top-4 left-4 z-20 flex items-center space-x-2.5">
      {/* Live Indicator */}
      <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-900/80 backdrop-blur-md text-white border border-white/10 shadow-lg">
        <span className={`w-2 h-2 rounded-full ${isProcessing ? 'bg-indigo-500 animate-pulse' : 'bg-emerald-500'}`} />
        <span>{isProcessing ? 'Analyzing...' : 'Scanning'}</span>
      </div>

      {/* Face Count Indicator */}
      {faceCount > 0 && (
        <div className="flex items-center space-x-1 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-500/90 text-white border border-indigo-400/25 shadow-lg shadow-indigo-500/10">
          <span>{faceCount} {faceCount === 1 ? 'Face' : 'Faces'} Detected</span>
        </div>
      )}
    </div>
  );
};

export default CameraStatus;
