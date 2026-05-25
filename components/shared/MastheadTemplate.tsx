'use client';

import React from 'react';
import CalendarTemplate from './CalendarTemplate';

interface MastheadTemplateProps {
  title?: string;
  subtitle?: string;
  subtitleColor?: string;
  selectedDate: string;
  baseUrl?: string;
  showCalendar?: boolean;
}

/**
 * [MastheadTemplate] — Premium Broadsheet Heading
 * A unified, high-end masthead for the E-paper and Category pages.
 */
export default function MastheadTemplate({
  title = "NEXUS DAILY",
  subtitle,
  subtitleColor = "#FF6900",
  selectedDate,
  baseUrl,
  showCalendar = true
}: MastheadTemplateProps) {
  return (
    <div className="w-full mb-12 bg-[#FDF8F0] pt-8 pb-4">
      <div className="max-w-[1400px] mx-auto px-4">
        {/* -- Broadsheet Masthead Composition -- */}
        <div className="flex flex-col items-center border-y-4 border-[#1b285f]/10 py-10 relative group">
          {/* Subtle Decorative Lines */}
          <div className="absolute top-2 left-0 right-0 h-px bg-[#1b285f]/5" />
          <div className="absolute bottom-2 left-0 right-0 h-px bg-[#1b285f]/5" />

          <div className="w-full flex flex-col md:flex-row items-center justify-between gap-8">
            {/* 🗓️ Left/Center Slot: Calendar (Integrated) */}
            {showCalendar && (
              <div className="flex-shrink-0 w-[260px] order-2 md:order-1">
                <CalendarTemplate 
                  selectedDate={selectedDate} 
                  baseUrl={baseUrl}
                />
              </div>
            )}

            {/* 📰 Center Slot: Branding */}
            <div className={`flex-1 text-center ${showCalendar ? 'md:pl-8' : ''} order-1 md:order-2`}>
              <h1 className="text-6xl md:text-8xl font-black text-[#1b285f] tracking-tighter filter drop-shadow-sm mb-4 hover:scale-[1.01] transition-transform cursor-default font-english leading-tight">
                {title}
              </h1>
              
              <div className="flex items-center justify-center gap-6">
                <div className="h-0.5 bg-[#FF6900]/20 flex-1 hidden md:block" />
                <div 
                  className="px-8 py-2 rounded-full text-base md:text-lg font-english font-bold text-white shadow-lg transform hover:rotate-1 transition-all flex items-center gap-3 uppercase tracking-wider"
                  style={{ backgroundColor: subtitleColor }}
                >
                  <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
                  {subtitle || "Sahiwal Edition"}
                  <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
                </div>
                <div className="h-0.5 bg-[#FF6900]/20 flex-1 hidden md:block" />
              </div>

              {/* Decorative "Est. 2026" / Tagline */}
              <div className="mt-6 flex items-center justify-center gap-10 text-[#1b285f]/40 font-english text-sm border-t border-[#1b285f]/5 pt-4 uppercase tracking-widest font-black">
                <span>Est. 2026</span>
                <span className="h-4 w-px bg-[#1b285f]/20" />
                <span>The Voice of Truth</span>
                <span className="h-4 w-px bg-[#1b285f]/20" />
                <span>Global Press</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

