import React, { useState } from 'react';

export default function CivicLogo({ size = 'md', showSubtitle = true, dark = false, inverted = false }) {
  const [imgError, setImgError] = useState(false);
  const isSm = size === 'sm';
  const isLg = size === 'lg';

  // Support dark mode if dark prop is explicitly true
  const isDark = dark;

  const iconDim = isSm ? 'w-8 h-8' : isLg ? 'w-14 h-14' : 'w-11 h-11';
  const titleSize = isSm ? 'text-base' : isLg ? 'text-2xl' : 'text-xl';
  const subSize = isSm ? 'text-[9px]' : isLg ? 'text-xs' : 'text-[10px]';

  return (
    <div className="flex items-center gap-3 select-none">
      {/* Official Government of Kerala State Emblem */}
      <div className={`relative ${iconDim} shrink-0 flex items-center justify-center`}>
        {!imgError ? (
          <img
            src="/kerala_emblem.png"
            alt="Government of Kerala Official Seal"
            className="w-full h-full object-contain rounded-full drop-shadow-md transition-transform hover:scale-105"
            onError={() => setImgError(true)}
          />
        ) : (
          /* High-res vector fallback */
          <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
            <defs>
              <linearGradient id="shieldGrad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
                <stop stopColor="#1e3a8a" />
                <stop offset="0.5" stopColor="#1d4ed8" />
                <stop offset="1" stopColor="#0f766e" />
              </linearGradient>
              <linearGradient id="goldGrad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
                <stop stopColor="#fbbf24" />
                <stop offset="1" stopColor="#d97706" />
              </linearGradient>
              <linearGradient id="glowLine" x1="0" y1="0" x2="48" y2="0" gradientUnits="userSpaceOnUse">
                <stop stopColor="#38bdf8" />
                <stop offset="1" stopColor="#34d399" />
              </linearGradient>
            </defs>

            <path
              d="M24 4L7 11V22C7 32.5 14.3 42.1 24 44C33.7 42.1 41 32.5 41 22V11L24 4Z"
              fill="url(#shieldGrad)"
              stroke="url(#goldGrad)"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <circle cx="24" cy="23" r="10" stroke="url(#glowLine)" strokeWidth="1.5" strokeDasharray="3 2" opacity="0.85" />
            <path d="M24 14V32" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
            <path d="M19 18H29" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M18 32H30" stroke="url(#goldGrad)" strokeWidth="2" strokeLinecap="round" />
            <path d="M19 18L16 23M16 23H20L18 25L16 23Z" fill="url(#goldGrad)" stroke="url(#goldGrad)" strokeWidth="1" />
            <path d="M29 18L32 23M32 23H28L30 25L32 23Z" fill="url(#goldGrad)" stroke="url(#goldGrad)" strokeWidth="1" />
            <circle cx="24" cy="11" r="2.5" fill="#38bdf8" stroke="#ffffff" strokeWidth="1" />
            <circle cx="15" cy="23" r="1.5" fill="#34d399" />
            <circle cx="33" cy="23" r="1.5" fill="#34d399" />
          </svg>
        )}
      </div>

      {/* Typography */}
      <div className="flex flex-col">
        <div className="flex items-center gap-1.5">
          <span className={`font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'} ${titleSize} font-sans`}>
            Civic<span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-teal-500">Chain</span>
          </span>
          <span className={`text-[10px] font-bold font-mono px-1.5 py-0.5 rounded border align-middle ${
            isDark 
              ? 'bg-blue-600/30 text-blue-300 border-blue-500/30' 
              : 'bg-blue-50 text-blue-700 border-blue-200'
          }`}>
            AI
          </span>
        </div>

        {showSubtitle && (
          <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
            <span className={`font-extrabold tracking-wide uppercase ${subSize} ${isDark ? 'text-amber-400' : 'text-amber-700'}`}>
              Govt. of Kerala
            </span>
            <span className={`${isDark ? 'text-slate-500' : 'text-slate-300'} text-[10px]`}>•</span>
            <span className={`font-bold ${subSize} ${isDark ? 'text-emerald-400' : 'text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-1.5 py-0.2 rounded'}`}>
              For a Better Kerala
            </span>
            <span className={`${isDark ? 'text-slate-500' : 'text-slate-300'} text-[10px] hidden sm:inline`}>•</span>
            <span className={`font-medium ${subSize} ${isDark ? 'text-slate-400' : 'text-slate-500'} hidden sm:inline`}>
              Public Grievance Portal
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
