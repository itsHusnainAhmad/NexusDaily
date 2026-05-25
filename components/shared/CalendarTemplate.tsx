'use client';

import React, { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

function formatDateEnglish(dateStr: string) {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return dateStr;
  }
}

/**
 * [CalendarTemplate] — Premium Date Picker Widget
 * Renamed from AkhbarCalendar as requested.
 * Allows users to choose a specific edition date easily.
 */
export default function CalendarTemplate({ 
  selectedDate,
  baseUrl = '/akhbar'
}: { 
  selectedDate: string;
  baseUrl?: string;
}) {
  const router = useRouter();
  const dateInputRef = useRef<HTMLInputElement>(null);
  
  // Local state for the input display
  const [tempDate, setTempDate] = useState(selectedDate || new Date().toISOString().split('T')[0]);

  React.useEffect(() => {
    if (selectedDate) setTempDate(selectedDate);
  }, [selectedDate]);

  const handleDateChange = (newDate: string) => {
    setTempDate(newDate);
    // Navigate to the provided baseUrl with the date param
    const connector = baseUrl.includes('?') ? '&' : '?';
    router.push(`${baseUrl}${connector}date=${newDate}`);
  };

  return (
    <div className="w-full bg-white p-4 shadow-sm border border-gray-200 rounded-sm font-english">
      <div className="relative group flex flex-col items-center">
        <div className="bg-[#FF6900] text-white p-4 w-full shadow-md rounded-sm text-center hover:bg-[#ebb314] hover:text-black transition-all relative active:scale-95 duration-200 flex flex-col items-center justify-center min-h-[80px]">
          <div className="text-[18px] font-bold mb-1 font-english text-white group-hover:text-black mt-1">Past Issues</div>
          <div className="text-[12px] border-t border-white/30 pt-1 font-english opacity-90 group-hover:border-black/30">
            Choose Date
          </div>
          {/* Make the input absolutely cover the button and be natively clickable */}
          <input 
            type="date"
            value={tempDate}
            onChange={(e) => handleDateChange(e.target.value)}
            onClick={(e) => {
              try {
                if ('showPicker' in e.currentTarget) {
                   (e.currentTarget as any).showPicker();
                }
              } catch (err) {}
            }}
            className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
          />
        </div>
        
        {/* Display Date Preview */}
        <div className="mt-3 w-full text-center font-english font-bold text-gray-700 bg-[#FDF8F0] py-2 rounded-full border border-gray-200 text-sm">
           Date: {formatDateEnglish(tempDate)}
        </div>
      </div>
    </div>
  );
}
