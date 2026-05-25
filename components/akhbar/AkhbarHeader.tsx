'use client';
import { useLanguage } from '@/hooks/useLanguage';

export default function AkhbarHeader({ date, city }: { date: string, city: string }) {
  const { isUrdu } = useLanguage();
  
  return (
    <div className="w-full border-y-4 border-on-surface py-6 mb-12 flex flex-col items-center justify-center text-on-surface relative">
      <div className="absolute left-0 top-1/2 -translate-y-1/2 px-6 hidden md:block text-sm font-sans font-bold tracking-widest uppercase">
        Sahiwal Edition
      </div>
      <div className="absolute right-0 top-1/2 -translate-y-1/2 px-6 hidden md:block text-sm font-sans font-bold">
        {new Date(date).toLocaleDateString('en-US', { dateStyle: 'full', timeZone: 'Asia/Karachi' })}
      </div>

      <h1 className="text-5xl md:text-7xl font-sans font-black tracking-tight uppercase">Nexus Daily</h1>
      
      <div className="flex md:hidden justify-between w-full mt-6 px-4 text-xs font-sans font-bold">
        <span>{new Date(date).toLocaleDateString('en-US', { dateStyle: 'medium', timeZone: 'Asia/Karachi' })}</span>
        <span className="uppercase">Sahiwal Edition</span>
      </div>
    </div>
  );
}
