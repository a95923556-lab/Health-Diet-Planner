import React, { useState } from 'react';
import type { Recipe } from '../types/schema';

const PHOTO_BY_THEME: Record<Recipe['visual_theme'], string> = {
  bowl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=960&q=80',
  salmon: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=960&q=80',
  dal: 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=960&q=80',
  oatmeal: 'https://images.unsplash.com/photo-1517673132405-a56a62b18caf?auto=format&fit=crop&w=960&q=80',
  salad: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=960&q=80',
  wrap: 'https://images.unsplash.com/photo-1553909489-cd47e0ef937f?auto=format&fit=crop&w=960&q=80',
  soup: 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=960&q=80',
  stirfry: 'https://images.unsplash.com/photo-1652282559323-ef357446d734?auto=format&fit=crop&w=960&q=80',
  yogurt: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=960&q=80',
  rice: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=960&q=80',
};

const THEME_CONFIG: Record<
  Recipe['visual_theme'],
  { bg: string; plate: string; accent1: string; accent2: string; accent3: string }
> = {
  bowl: { bg: '#E7F4ED', plate: '#FFFFFF', accent1: '#176B4D', accent2: '#C7E98B', accent3: '#D97B4A' },
  salmon: { bg: '#EAF1F5', plate: '#FFFFFF', accent1: '#E07A5F', accent2: '#2B7A5B', accent3: '#C7E98B' },
  dal: { bg: '#F7EFE3', plate: '#FFFFFF', accent1: '#D9912E', accent2: '#176B4D', accent3: '#C86D3B' },
  oatmeal: { bg: '#F2EFEA', plate: '#FFFFFF', accent1: '#7B4F7A', accent2: '#C7E98B', accent3: '#D4B996' },
  salad: { bg: '#E8F3EB', plate: '#FFFFFF', accent1: '#2A7B56', accent2: '#D95D4E', accent3: '#E4C15A' },
  wrap: { bg: '#F5F0E6', plate: '#FFFFFF', accent1: '#C89B62', accent2: '#176B4D', accent3: '#D96F4E' },
  soup: { bg: '#F5ECE4', plate: '#FFFFFF', accent1: '#C97B3A', accent2: '#2A7B56', accent3: '#E6CFA8' },
  stirfry: { bg: '#EBF2E8', plate: '#FFFFFF', accent1: '#3C7A47', accent2: '#D1A068', accent3: '#C95A42' },
  yogurt: { bg: '#EAF2F0', plate: '#FFFFFF', accent1: '#79B5A4', accent2: '#C7E98B', accent3: '#538B7A' },
  rice: { bg: '#F4F1E8', plate: '#FFFFFF', accent1: '#D4BE98', accent2: '#176B4D', accent3: '#D97B4A' },
};

export function FoodVisual({
  theme = 'bowl',
  className = 'h-40 w-full',
  alt = 'Meal visual',
  imageSrc: customImageSrc,
}: {
  theme?: Recipe['visual_theme'];
  className?: string;
  alt?: string;
  imageSrc?: string;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const c = THEME_CONFIG[theme] ?? THEME_CONFIG.bowl;
  const imageSrc = customImageSrc ?? PHOTO_BY_THEME[theme] ?? PHOTO_BY_THEME.bowl;

  return (
    <div className={`relative overflow-hidden ${className}`} style={{ backgroundColor: c.bg }}>
      {!imageFailed ? (
        <img
          src={imageSrc}
          alt={alt}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <div role="img" aria-label={alt} className="absolute inset-0 flex items-center justify-center">
          <svg viewBox="0 0 240 160" className="h-full w-full object-cover" aria-hidden="true">
            <circle cx="34" cy="24" r="46" fill="#FFFFFF" fillOpacity="0.4" />
            <circle cx="212" cy="136" r="54" fill={c.accent2} fillOpacity="0.28" />
            <circle cx="120" cy="82" r="52" fill={c.plate} stroke="#E1E9E3" strokeWidth="2" />
            <circle cx="120" cy="82" r="43" fill={c.bg} fillOpacity="0.55" />
            <path d="M84 82C84 62 100 46 120 46C128 46 135 48 140 52L116 98L84 82Z" fill={c.accent1} fillOpacity="0.9" />
            <circle cx="140" cy="86" r="19" fill={c.accent2} />
            <circle cx="109" cy="101" r="13" fill={c.accent3} fillOpacity="0.92" />
            <circle cx="136" cy="59" r="7" fill={c.accent3} />
            <circle cx="115" cy="64" r="4.5" fill="#FFFFFF" fillOpacity="0.7" />
            <circle cx="145" cy="81" r="3.5" fill="#FFFFFF" fillOpacity="0.8" />
            <path d="M128 106C136 108 148 104 152 96" stroke={c.accent1} strokeWidth="3" strokeLinecap="round" fill="none" />
            <circle cx="100" cy="77" r="2.2" fill="#FFFFFF" fillOpacity="0.85" />
            <circle cx="94" cy="88" r="2.2" fill="#FFFFFF" fillOpacity="0.85" />
          </svg>
        </div>
      )}
    </div>
  );
}
