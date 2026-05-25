import { createClient } from '@/lib/supabase/admin';
import Link from 'next/link';
import ArticleTable from '@/components/admin/ArticleTable';
import UniversalSearch from '@/components/admin/UniversalSearch';

export const dynamic = 'force-dynamic';

export default async function AdminDashboard() {
  const supabase = await createClient();

  // ── Stats ──────────────────────────────────────────────────────────────────
  const [
    { count: articlesCount },
    { count: publishedCount },
    { count: draftCount },
    { count: subscribersCount },
    { count: categoriesCount },
    { count: mediaCount },
    { data: recentArticles },
  ] = await Promise.all([
    supabase.from('articles').select('*', { count: 'exact', head: true }).is('deleted_at', null),
    supabase.from('articles').select('*', { count: 'exact', head: true }).eq('status', 'published').is('deleted_at', null),
    supabase.from('articles').select('*', { count: 'exact', head: true }).eq('status', 'draft').is('deleted_at', null),
    supabase.from('subscribers').select('*', { count: 'exact', head: true }),
    supabase.from('categories').select('*', { count: 'exact', head: true }).eq('is_active', true).is('deleted_at', null),
    supabase.from('media').select('*', { count: 'exact', head: true }),
    supabase.from('articles').select('*').is('deleted_at', null).order('created_at', { ascending: false }).limit(6),
  ]);

  // admin_logs table may not exist yet — fail gracefully with try/catch
  let recentLogs: any[] | null = null;
  try {
    const logsRes = await supabase
      .from('activity_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(8);
    recentLogs = logsRes.data;
  } catch { recentLogs = null; }

  const stats = [
    { label: 'Total News', value: articlesCount ?? 0, icon: 'article', color: '#FF6900', bg: '#fff7ed', href: '/admin/news' },
    { label: 'Published', value: publishedCount ?? 0, icon: 'check_circle', color: '#166534', bg: '#f0fdf4', href: '/admin/news?status=published' },
    { label: 'Drafts', value: draftCount ?? 0, icon: 'draft', color: '#d97706', bg: '#fffbeb', href: '/admin/news?status=draft' },
    { label: 'Subscribers', value: subscribersCount ?? 0, icon: 'group', color: '#0284c7', bg: '#f0f9ff', href: '/admin/subscribers' },
    { label: 'Categories', value: categoriesCount ?? 0, icon: 'category', color: '#7c3aed', bg: '#f5f3ff', href: '/admin/categories' },
    { label: 'Media Files', value: mediaCount ?? 0, icon: 'perm_media', color: '#0d9488', bg: '#f0fdfa', href: '/admin/media' },
  ];

  const actionLinks = [
    { href: '/admin/news/new', label: 'Write News', icon: 'edit_document', color: '#FF6900' },
    { href: '/admin/akhbar/upload', label: 'Upload E-Paper', icon: 'upload_file', color: '#0284c7' },
    { href: '/admin/media', label: 'Upload Media', icon: 'add_photo_alternate', color: '#0d9488' },
    { href: '/admin/categories', label: 'Categories', icon: 'category', color: '#7c3aed' },
    { href: '/admin/ads', label: 'Advertisements', icon: 'ads_click', color: '#64748b' },
    { href: '/admin/subscribers', label: 'Subscribers', icon: 'groups', color: '#d97706' },
  ];

  return (
    <div className="flex flex-col gap-6 w-full pb-16" dir="ltr">

      {/* ── Search ────────────────────────────────────────────────────────────── */}
      <div className="flex justify-center w-full">
        <UniversalSearch />
      </div>

      {/* ── Welcome Banner ───────────────────────────────────────────────────── */}
      <header className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900 border border-slate-800 text-white p-6 md:p-8 rounded-xl shadow-lg">
        <div className="absolute inset-0 opacity-5 select-none pointer-events-none text-[150px] font-black text-white flex items-center justify-end pr-8 leading-none">NEXUS</div>
        <div className="relative z-10">
          <p className="font-sans text-slate-400 text-sm font-semibold tracking-wider uppercase mb-1">Welcome back</p>
          <h2 className="font-sans text-[28px] md:text-[36px] font-black tracking-tight leading-none text-white">
            Nexus Daily Admin Portal
          </h2>
          <p className="font-sans text-slate-300 text-[15px] mt-2">What would you like to publish today?</p>
        </div>
        <div className="relative z-10 mt-6 flex flex-wrap gap-3">
          <Link href="/admin/news/new"
            className="inline-flex items-center gap-2 bg-[#FF6900] text-white font-sans font-bold text-sm px-6 py-2.5 rounded-lg shadow hover:bg-[#FF6900]/90 hover:scale-[1.02] active:scale-[0.98] transition-all">
            <span className="material-symbols-outlined text-[20px]">edit_document</span>
            Write New Article
          </Link>
          <Link href="/" target="_blank"
            className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-sans text-sm font-semibold px-6 py-2.5 rounded-lg transition-all">
            <span className="material-symbols-outlined text-[20px]">open_in_new</span>
            View Website
          </Link>
        </div>
      </header>

      {/* ── Stats Grid ────────────────────────────────────────────────────────── */}
      <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href}
            className="group bg-white rounded-xl border border-slate-100 p-4 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5 text-center flex flex-col items-center gap-2">
            <div className="w-11 h-11 rounded-full flex items-center justify-center" style={{ backgroundColor: s.bg }}>
              <span className="material-symbols-outlined text-[22px]" style={{ color: s.color }}>{s.icon}</span>
            </div>
            <span className="text-[26px] font-black font-sans tracking-tight leading-none" style={{ color: s.color }}>
              {s.value.toLocaleString()}
            </span>
            <span className="font-sans text-[13px] text-slate-500 font-medium leading-tight">{s.label}</span>
          </Link>
        ))}
      </section>

      {/* ── Quick Actions ─────────────────────────────────────────────────────── */}
      <section>
        <h3 className="font-sans text-[18px] font-black tracking-tight text-slate-900 mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-[#FF6900]">bolt</span>
          Quick Actions
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {actionLinks.map((a) => (
            <Link key={a.href} href={a.href}
              className="group flex flex-col items-center justify-center gap-3 bg-white border border-slate-100 rounded-xl p-5 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5 text-center">
              <div className="w-12 h-12 rounded-full flex items-center justify-center transition-all group-hover:scale-110"
                style={{ backgroundColor: `${a.color}15` }}>
                <span className="material-symbols-outlined text-[24px]" style={{ color: a.color }}>{a.icon}</span>
              </div>
              <span className="font-sans text-[14px] font-bold text-slate-700 leading-tight">{a.label}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Recent Articles + Activity Log ────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6">

        {/* Recent Articles */}
        <section className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <h3 className="font-sans text-[16px] font-bold text-slate-950 flex items-center gap-2">
              <span className="material-symbols-outlined text-[#FF6900] text-[20px]">schedule</span>
              Recent News Updates
            </h3>
            <Link href="/admin/news" className="font-sans text-xs font-bold text-slate-800 hover:text-[#FF6900] transition-colors">
              View All
            </Link>
          </div>
          <div className="overflow-x-auto">
            <ArticleTable articles={recentArticles || []} />
          </div>
        </section>

        {/* Activity Log */}
        <section className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <h3 className="font-sans text-[16px] font-bold text-slate-950 flex items-center gap-2">
              <span className="material-symbols-outlined text-[#FF6900] text-[20px]">history</span>
              System Logs
            </h3>
            <Link href="/admin/logs" className="font-sans text-xs font-bold text-slate-800 hover:text-[#FF6900] transition-colors">
              All Logs
            </Link>
          </div>
          <div className="flex flex-col divide-y divide-slate-100">
            {(recentLogs && recentLogs.length > 0) ? recentLogs.map((log: any) => (
              <div key={log.id} className="flex items-start gap-3 px-4 py-3 hover:bg-slate-50/30 transition-colors">
                <div className="mt-0.5 w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0">
                  <span className="material-symbols-outlined text-slate-600 text-[16px]">
                    {log.action?.includes('delete') ? 'delete' : log.action?.includes('create') ? 'add_circle' : 'edit'}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-sans text-[13px] text-slate-700 leading-snug line-clamp-2">{log.description || log.action}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="font-sans text-[10px] text-[#FF6900] font-bold truncate">{log.user_email?.split('@')[0] || 'admin'}</span>
                    <span className="text-slate-300">·</span>
                    <span className="font-sans text-[10px] text-slate-400">
                      {new Date(log.created_at).toLocaleString('en-PK', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: true })}
                    </span>
                  </div>
                </div>
              </div>
            )) : (
              <div className="flex flex-col items-center justify-center py-12 text-center gap-3">
                <span className="material-symbols-outlined text-[42px] text-slate-200">history</span>
                <p className="font-sans text-sm font-bold text-slate-400">No activities logged yet</p>
                <p className="font-sans text-xs text-slate-300">Your admin logs will appear here automatically.</p>
              </div>
            )}
          </div>
        </section>

      </div>
    </div>
  );
}
