import React from 'react';
import type { Recipe } from '../types/schema';

const THEME_CONFIG: Record<
  Recipe['visual_theme'],
  { bg: string; plate: string; accent1: string; accent2: string; accent3: string; label: string }
> = {
  bowl: { bg: '#E7F4ED', plate: '#FFFFFF', accent1: '#176B4D', accent2: '#C7E98B', accent3: '#D97B4A', label: 'Grain Bowl' },
  salmon: { bg: '#EAF1F5', plate: '#FFFFFF', accent1: '#E07A5F', accent2: '#2B7A5B', accent3: '#C7E98B', label: 'Baked Salmon' },
  dal: { bg: '#F7EFE3', plate: '#FFFFFF', accent1: '#D9912E', accent2: '#176B4D', accent3: '#C86D3B', label: 'Lentil Dal' },
  oatmeal: { bg: '#F2EFEA', plate: '#FFFFFF', accent1: '#7B4F7A', accent2: '#C7E98B', accent3: '#D4B996', label: 'Oat Bowl' },
  salad: { bg: '#E8F3EB', plate: '#FFFFFF', accent1: '#2A7B56', accent2: '#D95D4E', accent3: '#E4C15A', label: 'Garden Greens' },
  wrap: { bg: '#F5F0E6', plate: '#FFFFFF', accent1: '#C89B62', accent2: '#176B4D', accent3: '#D96F4E', label: 'Herb Wrap' },
  soup: { bg: '#F5ECE4', plate: '#FFFFFF', accent1: '#C97B3A', accent2: '#2A7B56', accent3: '#E6CFA8', label: 'Warm Soup' },
  stirfry: { bg: '#EBF2E8', plate: '#FFFFFF', accent1: '#3C7A47', accent2: '#D1A068', accent3: '#C95A42', label: 'Stir-Fry' },
  yogurt: { bg: '#EAF2F0', plate: '#FFFFFF', accent1: '#79B5A4', accent2: '#C7E98B', accent3: '#538B7A', label: 'Mint Yogurt' },
  rice: { bg: '#F4F1E8', plate: '#FFFFFF', accent1: '#D4BE98', accent2: '#176B4D', accent3: '#D97B4A', label: 'Rice Plate' },
};

export function FoodVisual({
  theme = 'bowl',
  className = 'h-40 w-full',
  alt = 'Meal visual',
}: {
  theme?: Recipe['visual_theme'];
  className?: string;
  alt?: string;
}) {
  const c = THEME_CONFIG[theme] ?? THEME_CONFIG.bowl;
  return (
    <div
      role="img"
      aria-label={alt}
      className={`relative overflow-hidden flex items-center justify-center ${className}`}
      style={{ backgroundColor: c.bg }}
    >
      <svg viewBox="0 0 240 160" className="w-full h-full object-cover" aria-hidden="true">
        {/* Soft editorial tabletop shapes */}
        <circle cx="34" cy="24" r="46" fill="#FFFFFF" fillOpacity="0.4" />
        <circle cx="212" cy="136" r="54" fill={c.accent2} fillOpacity="0.28" />
        {/* Ceramic bowl / plate */}
        <circle cx="120" cy="82" r="52" fill={c.plate} stroke="#E1E9E3" strokeWidth="2" />
        <circle cx="120" cy="82" r="43" fill={c.bg} fillOpacity="0.55" />
        {/* Composed culinary shapes */}
        <path d="M84 82C84 62 100 46 120 46C128 46 135 48 140 52L116 98L84 82Z" fill={c.accent1} fillOpacity="0.9" />
        <circle cx="140" cy="86" r="19" fill={c.accent2} />
        <circle cx="109" cy="101" r="13" fill={c.accent3} fillOpacity="0.92" />
        <circle cx="136" cy="59" r="7" fill={c.accent3} />
        <circle cx="115" cy="64" r="4.5" fill="#FFFFFF" fillOpacity="0.7" />
        <circle cx="145" cy="81" r="3.5" fill="#FFFFFF" fillOpacity="0.8" />
        <path d="M128 106C136 108 148 104 152 96" stroke={c.accent1} strokeWidth="3" strokeLinecap="round" fill="none" />
        {/* Minimal garnish dots */}
        <circle cx="100" cy="77" r="2.2" fill="#FFFFFF" fillOpacity="0.85" />
        <circle cx="94" cy="88" r="2.2" fill="#FFFFFF" fillOpacity="0.85" />
      </svg>
    </div>
  );
}
