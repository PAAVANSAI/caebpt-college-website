import React from 'react';

export default function CollegeEmblem({
  className = '',
  size = 52,
  darkSurface = false
}) {
  return (
    <span
      className={`inline-flex items-center justify-center flex-shrink-0 select-none ${
        darkSurface
          ? 'bg-white/95 rounded-2xl p-1 shadow-md ring-1 ring-[#d4a72c]/50'
          : ''
      } ${className}`}
      style={{ width: size, height: size }}
    >
      <img
        src="/images/college_logo.webp"
        onError={(e) => {
          e.currentTarget.onerror = null;
          e.currentTarget.src = '/images/college_logo.png';
        }}
        alt="College of Agricultural Engineering, Bapatla Official Crest (ESTD 1983)"
        width={size}
        height={size}
        className="w-full h-full object-contain"
        decoding="async"
      />
    </span>
  );
}
