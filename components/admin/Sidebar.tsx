'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function Sidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<{ email?: string; name?: string } | null>(null);

  // Close sidebar on mobile when navigating
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const supabase = createClient();
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          const email = session.user.email || '';
          const name = session.user.user_metadata?.full_name || email.split('@')[0];
          setUser({ email, name });
        }
      } catch (err) {}
    };
    fetchUser();
  }, []);

  if (pathname === '/admin/login') {
    return null;
  }

  const menuItems = [
    { name: 'Dashboard', icon: 'dashboard', path: '/admin' },
    { name: 'All News', icon: 'news', path: '/admin/news' },
    { name: 'E-Paper Management', icon: 'newspaper', path: '/admin/akhbar' },
    { name: 'Categories', icon: 'category', path: '/admin/categories' },
    { name: 'Media Library', icon: 'perm_media', path: '/admin/media' },
    { name: 'Advertisements', icon: 'ads_click', path: '/admin/ads' },
    { name: 'Subscribers', icon: 'groups', path: '/admin/subscribers' },
    { name: 'Contacts & Feedbacks', icon: 'contact_mail', path: '/admin/contacts' },
    { name: 'Trash Bin', icon: 'delete', path: '/admin/trash' },
    { name: 'User Management', icon: 'manage_accounts', path: '/admin/users' },
    { name: 'Activity Logs', icon: 'history', path: '/admin/logs' },
    { name: 'Backup System', icon: 'backup', path: '/admin/backups' },
  ];

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="md:hidden fixed top-0 inset-x-0 h-16 bg-slate-900 border-b border-slate-800 z-40 flex items-center justify-between px-4 shadow-md">
        <div className="flex items-center gap-3">
          <button onClick={() => setIsOpen(true)} className="text-slate-300 hover:text-white transition-colors">
            <span className="material-symbols-outlined text-[32px]">menu</span>
          </button>
          <span className="font-sans text-white text-[18px] font-black tracking-wide uppercase">Admin Portal</span>
        </div>
        <Link href="/">
          <span className="text-sm font-sans font-black text-[#FF6900] tracking-widest uppercase">NEXUS</span>
        </Link>
      </div>

      {/* Dark Overlay for Mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[90] md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Drawer */}
      <aside
        className={`fixed left-0 top-0 h-full z-[100] md:z-40 overflow-y-auto bg-slate-900 text-slate-200 w-80 md:w-80 border-r border-slate-800 shadow-2xl md:shadow-lg transition-transform duration-300 md:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
        dir="ltr"
      >
        <div className="p-6 md:p-8 flex flex-col items-center">
          {/* Close button for Mobile */}
          <button
            onClick={() => setIsOpen(false)}
            className="md:hidden absolute top-4 right-4 text-slate-400 w-10 h-10 flex items-center justify-center bg-slate-800 rounded-full shadow-sm hover:text-white"
          >
            <span className="material-symbols-outlined text-2xl">close</span>
          </button>

          <h1 className="text-[24px] font-black text-[#FF6900] font-sans tracking-widest uppercase mb-1 mt-4 md:mt-0">NEXUS DAILY</h1>
          <p className="text-slate-400 text-xs font-sans tracking-widest uppercase mb-8">Admin Control Panel</p>

          <div className="flex items-center gap-4 mb-8 w-full px-4 py-3 bg-slate-800/40 border border-slate-800/50 rounded-sm">
            <div className="bg-[#FF6900]/10 shrink-0 w-10 h-10 rounded-full flex items-center justify-center overflow-hidden">
              <span className="material-symbols-outlined text-[#FF6900]">admin_panel_settings</span>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-sans font-bold text-white text-sm truncate">{user ? user.name : 'Admin Profile'}</span>
              <span className="text-[11px] text-slate-400 font-sans tracking-wide truncate">{user ? user.email : 'Super Administrator'}</span>
            </div>
          </div>

          <nav className="w-full space-y-1">
            {(() => {
              let activePath = '';
              for (const item of menuItems) {
                if (pathname === item.path || (item.path !== '/admin' && pathname.startsWith(item.path + '/'))) {
                  if (item.path.length > activePath.length) activePath = item.path;
                }
              }
              if (!activePath) activePath = '/admin';

              return menuItems.map((item) => {
                const isActive = item.path === activePath;
                return (
                  <Link
                    key={item.path}
                    href={item.path}
                    className={`flex items-center gap-4 px-4 py-3 my-1 font-sans font-medium text-[15px] rounded-sm transition-all duration-200 ${isActive
                        ? 'bg-[#FF6900] text-white font-bold shadow-md shadow-[#FF6900]/20'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                  >
                    <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                    <span>{item.name}</span>
                  </Link>
                );
              });
            })()}

            <div className="pt-6 mt-6 border-t border-slate-800 w-full">
              <Link href="/" target="_blank" className="flex items-center gap-4 text-slate-300 px-4 py-3 font-sans font-medium text-[15px] rounded-sm hover:bg-slate-800 hover:text-white transition-all">
                <span className="material-symbols-outlined text-[20px]">public</span>
                <span>View Website</span>
              </Link>
              <button
                onClick={async () => { 
                  const supabase = createClient();
                  await supabase.auth.signOut();
                  window.location.href = '/admin/login';
                }}
                className="w-full flex items-center gap-4 text-rose-400 px-4 py-3 font-sans font-medium text-[15px] rounded-sm hover:bg-rose-500/10 hover:text-rose-300 transition-all text-left"
              >
                <span className="material-symbols-outlined text-[20px]">logout</span>
                <span>Logout</span>
              </button>
            </div>
          </nav>
        </div>
      </aside>
    </>
  );
}
