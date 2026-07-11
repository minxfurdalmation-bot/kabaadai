import React from 'react';

interface RivetedBinIconProps {
  className?: string;
  glow?: boolean;
}

export const RivetedBinIcon: React.FC<RivetedBinIconProps> = ({ 
  className = "w-16 h-16", 
  glow = false 
}) => {
  return (
    <div className={`relative flex items-center justify-center shrink-0 ${glow ? 'drop-shadow-[0_0_12px_rgba(207,92,54,0.4)]' : ''}`}>
      <svg 
        viewBox="0 0 100 100" 
        className={className} 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        id="riveted-bin-svg"
      >
        {/* Outer Riveted Steel Ring */}
        <circle cx="50" cy="50" r="48" stroke="#cf5c36" strokeWidth="2.5" strokeDasharray="3 4" className="opacity-60" />
        
        {/* Lid Top Handle */}
        <path d="M42 20 H58 V15 H42 Z" fill="#cf5c36" stroke="#2d2d38" strokeWidth="3" strokeLinejoin="round" />
        
        {/* Lid Cap */}
        <path d="M18 29 H82 L76 20 H24 Z" fill="#cf5c36" stroke="#2d2d38" strokeWidth="3" strokeLinejoin="round" />
        
        {/* Bin Main Body */}
        <path d="M22 34 L30 84 H70 L78 34 Z" fill="#1e1e24" stroke="#cf5c36" strokeWidth="3" strokeLinejoin="round" />
        
        {/* Steel Plate Horizontal Reinforcement Panels */}
        <path d="M24 45 H76" stroke="#2d2d38" strokeWidth="4" />
        <path d="M27 65 H73" stroke="#2d2d38" strokeWidth="4" />
        
        {/* Heavy Duty Vertical Grooves */}
        <line x1="40" y1="38" x2="40" y2="80" stroke="#424251" strokeWidth="3" strokeLinecap="round" />
        <line x1="50" y1="38" x2="50" y2="80" stroke="#424251" strokeWidth="3" strokeLinecap="round" />
        <line x1="60" y1="38" x2="60" y2="80" stroke="#424251" strokeWidth="3" strokeLinecap="round" />
        
        {/* Rivets (Dots) Along Rim and Support Bars */}
        {/* Left Side Rivets */}
        <circle cx="24" cy="38" r="2" fill="#df7959" />
        <circle cx="26" cy="50" r="2" fill="#df7959" />
        <circle cx="28" cy="62" r="2" fill="#df7959" />
        <circle cx="30" cy="74" r="2" fill="#df7959" />
        
        {/* Right Side Rivets */}
        <circle cx="76" cy="38" r="2" fill="#df7959" />
        <circle cx="74" cy="50" r="2" fill="#df7959" />
        <circle cx="72" cy="62" r="2" fill="#df7959" />
        <circle cx="70" cy="74" r="2" fill="#df7959" />

        {/* Center Plate Rivets */}
        <circle cx="45" cy="45" r="1.5" fill="#df7959" />
        <circle cx="55" cy="45" r="1.5" fill="#df7959" />
        <circle cx="45" cy="65" r="1.5" fill="#df7959" />
        <circle cx="55" cy="65" r="1.5" fill="#df7959" />
      </svg>
    </div>
  );
};
