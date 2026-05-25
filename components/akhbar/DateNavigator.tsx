'use client';
import { useLanguage } from '@/hooks/useLanguage';
import { useRouter } from 'next/navigation';

export default function DateNavigator({ currentDate }: { currentDate: string }) {
  const { t } = useLanguage();
  const router = useRouter();

  const handlePrev = () => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() - 1);
    router.push(`/akhbar?date=${d.toISOString().split('T')[0]}`);
  };

  const handleNext = () => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() + 1);
    router.push(`/akhbar?date=${d.toISOString().split('T')[0]}`);
  };

  const handleToday = () => {
    router.push('/akhbar');
  };

  return (
    <div className="flex justify-between items-center bg-surface-container p-4 rounded-sm mb-8 font-sans text-lg border border-on-surface/5">
      <button onClick={handlePrev} className="px-6 py-3 hover:bg-white transition-colors rounded-sm text-primary font-bold">
        ← Previous Day
      </button>
      <button onClick={handleToday} className="px-8 py-3 bg-primary text-white hover:bg-primary-dark transition-colors rounded-sm shadow-sm font-bold">
        Today's Paper
      </button>
      <button onClick={handleNext} className="px-6 py-3 hover:bg-white transition-colors rounded-sm text-primary font-bold">
        Next Day →
      </button>
    </div>
  );
}
