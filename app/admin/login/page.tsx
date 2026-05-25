'use client';
import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const supabase = createClient();
  const router = useRouter();

  // Check if already logged in reliably
  useEffect(() => {
    (async () => {
      // 🚨 CRITICAL FIX: Use getUser() instead of getSession() to ACTUALLY verify the token with the server.
      const { data: { user }, error } = await supabase.auth.getUser();
      
      const params = new URLSearchParams(window.location.search);
      const isUnauthorized = params.get('error') === 'unauthorized';
      const isMiddlewareFail = params.get('reason') === 'middleware_auth_fail';
      
      // Only push if user is legit and NO error flags are set
      if (user && !error && !isUnauthorized && !isMiddlewareFail) {
        router.push('/admin');
      } else if (error || isMiddlewareFail) {
        // If the server rejected it, clear the stale local session to break the loop!
        await supabase.auth.signOut();
      }
    })();
  }, [router, supabase.auth]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (authError) {
      if (authError.message.includes('Invalid login')) {
        setError('Incorrect email or password. Please try again.');
      } else if (authError.message.includes('Email not confirmed')) {
        setError('Email has not been verified. Please contact system administrator.');
      } else {
        setError(authError.message);
      }
      setLoading(false);
    } else {
      router.push('/admin');
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden" dir="ltr">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950"></div>

      {/* Decorative shapes */}
      <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-[#38BDF8]/5 blur-3xl"></div>
      <div className="absolute bottom-[-30%] left-[-15%] w-[500px] h-[500px] rounded-full bg-[#38BDF8]/3 blur-3xl"></div>

      {/* Dot pattern */}
      <div className="absolute inset-0 opacity-[0.03]">
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:32px_32px]"></div>
      </div>

      <main className="relative z-10 w-full max-w-[420px] mx-4">
        {/* Card */}
        <div className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-[0_25px_60px_rgba(0,0,0,0.2)] overflow-hidden border border-slate-200">

          {/* Top accent line */}
          <div className="h-1.5 bg-[#38BDF8]"></div>

          {/* Header */}
          <div className="pt-10 pb-6 flex flex-col items-center gap-2 px-8">
            <div className="w-16 h-16 bg-[#0F172A] rounded-xl flex items-center justify-center shadow-lg transform rotate-3">
              <span className="material-symbols-outlined text-[#38BDF8] text-3xl transform -rotate-3">newspaper</span>
            </div>
            <h1 className="font-sans text-3xl font-black text-slate-900 tracking-tight mt-2">Nexus Daily</h1>
            <p className="font-sans text-slate-500 text-xs font-semibold">Sign in to Access Administrative Dashboard</p>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="px-8 pb-10 flex flex-col gap-5" autoComplete="off">
            {error && (
              <div className="bg-red-50 text-red-700 p-3.5 rounded-xl text-center font-sans text-xs font-bold border border-red-200 flex items-center justify-center gap-2 animate-in fade-in-0">
                <span className="material-symbols-outlined text-[18px]">error</span>
                {error}
              </div>
            )}

            {/* Email */}
            <div className="space-y-2">
              <label htmlFor="login-email" className="font-sans text-xs font-bold text-slate-600 block">Email Address</label>
              <div className="relative">
                <input
                  id="login-email"
                  name="login-email"
                  type="email"
                  required
                  autoComplete="new-password"
                  placeholder="admin@nexusdaily.com"
                  className="w-full h-12 px-4 pl-12 bg-slate-50 border border-slate-200 text-sm font-sans focus:border-[#38BDF8] focus:bg-white transition-all duration-200 outline-none rounded-xl text-left"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  dir="ltr"
                />
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-[20px]">mail</span>
              </div>
            </div>

            {/* Password */}
            <div className="space-y-2">
              <label htmlFor="login-pass" className="font-sans text-xs font-bold text-slate-600 block">Security Password</label>
              <div className="relative">
                <input
                  id="login-pass"
                  name="login-pass"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="new-password"
                  placeholder="••••••••"
                  className="w-full h-12 px-4 pl-12 bg-slate-50 border border-slate-200 text-sm focus:border-[#38BDF8] focus:bg-white transition-all duration-200 outline-none rounded-xl text-left"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  dir="ltr"
                />
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-[20px]">lock</span>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-900 transition-colors"
                  tabIndex={-1}
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-[#0F172A] hover:bg-[#38BDF8] hover:text-[#0B0F19] text-white font-sans text-sm font-bold shadow-md hover:shadow-lg active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2 mt-3 rounded-xl disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>Sign In</span>
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Footer */}
        <div className="mt-6 text-center">
          <p className="text-white/40 text-xs font-sans tracking-wide">
            Nexus Daily Administrative Console
          </p>
        </div>
      </main>
    </div>
  );
}
