'use client';
import Sidebar from '@/components/admin/Sidebar';
import { usePathname } from 'next/navigation';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLogin = pathname === '/admin/login';

  return (
    <div className={`min-h-screen ${isLogin ? 'bg-slate-950' : 'bg-slate-50'} font-sans`} dir="ltr">
      {!isLogin && <Sidebar />}
      <div className={`${!isLogin ? 'ml-0 md:ml-80 pt-16 md:pt-0' : ''} transition-all`}>
        <main className={`w-full min-h-screen ${!isLogin ? 'p-4 md:p-8 flex flex-col gap-6 md:gap-10' : ''}`}>
          {children}
        </main>
      </div>
    </div>
  );
}
