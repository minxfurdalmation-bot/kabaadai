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
    <div className={`relative flex items-center justify-center shrink-0 ${glow ? 'drop-shadow-[0_0_12px_rgba(239,116,77,0.4)]' : ''}`}>
      <svg 
        viewBox="0 0 100 100" 
        className={className} 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        id="kabaad-ai-logo-svg"
      >
        <defs>
          {/* Main orange plastic gradient */}
          <linearGradient id="bin-orange-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f38b55" />
            <stop offset="30%" stopColor="#ef743c" />
            <stop offset="85%" stopColor="#d3551b" />
            <stop offset="100%" stopColor="#b13c0b" />
          </linearGradient>

          {/* Lid orange gradient */}
          <linearGradient id="lid-orange-grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f49b6b" />
            <stop offset="100%" stopColor="#d3551b" />
          </linearGradient>

          {/* Wheel gradient */}
          <linearGradient id="wheel-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3a3a45" />
            <stop offset="100%" stopColor="#111115" />
          </linearGradient>

          {/* Subtle drop shadow under bin */}
          <radialGradient id="bin-drop-shadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(0,0,0,0.5)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0)" />
          </radialGradient>
        </defs>

        {/* Shadow */}
        <ellipse cx="50" cy="94" rx="32" ry="5" fill="url(#bin-drop-shadow)" />

        {/* Wheel Axle & Left Wheel (Sticking out at bottom-left as in logo) */}
        <rect x="25" y="80" width="10" height="4" rx="1" fill="#4b5563" />
        <circle cx="25" cy="82" r="8" fill="url(#wheel-grad)" stroke="#111" strokeWidth="1.5" />
        <circle cx="25" cy="82" r="3" fill="#9ca3af" />

        {/* Hidden/Subtle Right Wheel for depth */}
        <circle cx="68" cy="81" r="5" fill="#1f2937" opacity="0.6" />

        {/* Bin Main Body */}
        <path 
          d="M 30 24 
             L 70 24
             L 64 81
             C 64 84, 61 86, 58 86
             L 42 86
             C 39 86, 36 84, 36 81
             Z" 
          fill="url(#bin-orange-grad)" 
          stroke="#111" 
          strokeWidth="1.8" 
          strokeLinejoin="round" 
        />

        {/* Front panel vertical inset lines for premium feel */}
        <path d="M 36 29 L 40 78" stroke="#d3551b" strokeWidth="2" opacity="0.5" strokeLinecap="round" />
        <path d="M 64 29 L 60 78" stroke="#d3551b" strokeWidth="2" opacity="0.5" strokeLinecap="round" />

        {/* Lid Lip & Cap */}
        <path 
          d="M 27 18 
             C 27 16, 29 15, 31 15
             L 69 15
             C 71 15, 73 16, 73 18
             L 71 25
             L 29 25
             Z" 
          fill="url(#lid-orange-grad)" 
          stroke="#111" 
          strokeWidth="1.8" 
          strokeLinejoin="round" 
        />

        {/* Lid Top Handle */}
        <path 
          d="M 44 15 
             L 44 11
             C 44 9, 46 8, 48 8
             L 52 8
             C 54 8, 56 9, 56 11
             L 56 15" 
          fill="none" 
          stroke="#111" 
          strokeWidth="2.2" 
          strokeLinecap="round" 
        />

        {/* Front Checkmark Seal (Signature Verification Stamp) */}
        <circle 
          cx="50" 
          cy="52" 
          r="13" 
          fill="#ef743c" 
          stroke="#fff" 
          strokeWidth="1.5" 
          className="shadow-sm"
        />
        
        {/* Inner white checkmark inside the orange seal */}
        <path 
          d="M 44.5 52.5 L 48 56 L 55.5 48" 
          stroke="#ffffff" 
          strokeWidth="3.2" 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          fill="none" 
        />

        {/* Dynamic ticks surrounding the seal */}
        {Array.from({ length: 16 }).map((_, i) => {
          const angleDeg = (i * 360) / 16 - 90;
          const angleRad = (angleDeg * Math.PI) / 180;
          
          // Green ticks at bottom right / bottom side as in logo
          const isGreen = i >= 3 && i <= 9;
          const strokeColor = isGreen ? '#8db843' : '#e5e7eb';
          
          const rOut = 20;
          const rIn = 16;
          
          const x1 = 50 + rIn * Math.cos(angleRad);
          const y1 = 52 + rIn * Math.sin(angleRad);
          const x2 = 50 + rOut * Math.cos(angleRad);
          const y2 = 52 + rOut * Math.sin(angleRad);

          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={strokeColor}
              strokeWidth="2.2"
              strokeLinecap="round"
              opacity={isGreen ? 0.95 : 0.6}
            />
          );
        })}
      </svg>
    </div>
  );
};


