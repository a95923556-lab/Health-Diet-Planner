import React from 'react';

export function BrandMark({ size = 32, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="16" fill="#176B4D" />
      <path d="M21 34C21 25.5 27 19.5 33.5 19.5C40 19.5 43 25.5 43 34H21Z" fill="#C7E98B" />
      <path d="M34.5 19.5C32.5 25 30.2 29 27.5 34" stroke="#176B4D" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M18 35.5H46C46 43.2 39.7 49.5 32 49.5C24.3 49.5 18 43.2 18 35.5Z" fill="#FFFFFF" />
    </svg>
  );
}

export function BrandWordmark({ dark = false }: { dark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <BrandMark size={30} />
      <span
        className={`font-display text-[17px] font-bold tracking-tight whitespace-nowrap ${
          dark ? 'text-white' : 'text-[#192820]'
        }`}
      >
        Health Diet Planner
      </span>
    </span>
  );
}
