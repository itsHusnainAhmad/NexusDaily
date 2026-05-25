import React from 'react';
import AdSlot from './AdSlot';

export type AdSize = 'leaderboard' | 'square' | 'sidebar' | 'skyscraper' | 'tower';

interface AdsTemplateProps {
  size?: AdSize;
  position?: string;
  className?: string;
}

/**
 * [AdsTemplate] — Premium Dynamic Advertisement Component
 * Now connected to /api/ads (Supabase) via AdSlot.
 */
export default function AdsTemplate({ size = 'leaderboard', position, className = '' }: AdsTemplateProps) {
  const heights: Record<AdSize, number> = { 
    leaderboard: 90, 
    square: 250, 
    sidebar: 250, 
    skyscraper: 600, 
    tower: 600 
  };
  
  const h = heights[size];

  // Map sizes to database positions (Unified Standard)
  const positionMap: Record<AdSize, string> = {
    leaderboard: 'header_top',
    square: 'sidebar_square',
    sidebar: 'sidebar_square',
    skyscraper: 'sidebar_tower',
    tower: 'sidebar_tower'
  };

  return (
    <AdSlot 
      position={position || positionMap[size]} 
      className={`${className} border border-gray-100 shadow-sm`} 
      style={{ height: h, width: '100%' }}
    />
  );
}
