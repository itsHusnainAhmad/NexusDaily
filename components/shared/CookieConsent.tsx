'use client';
import { useState, useEffect } from 'react';

export default function CookieConsent() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('nexus_cookie_consent');
    if (!consent) {
      // Delay showing it slightly for better UX
      setTimeout(() => setShow(true), 1500);
    }
  }, []);

  const acceptCookies = () => {
    localStorage.setItem('nexus_cookie_consent', 'true');
    setShow(false);
  };

  if (!show) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-4 sm:p-6 sm:pb-6 pointer-events-none" dir="ltr">
      <div className="max-w-4xl mx-auto bg-white border border-slate-200 shadow-[0_-10px_40px_rgba(0,0,0,0.08)] rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-6 justify-between pointer-events-auto transform translate-y-0 transition-transform duration-500 ease-out">
        
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0">
            <span className="material-symbols-outlined text-[#38BDF8] text-3xl">cookie</span>
          </div>
          <div>
            <h3 className="font-sans font-bold text-lg text-slate-900 mb-0.5">We value your privacy</h3>
            <p className="font-sans text-sm text-slate-500 leading-tight">
              Nexus Daily uses cookies to enhance your browsing experience, serve personalized content, and analyze platform traffic.
            </p>
          </div>
        </div>

        <div className="flex gap-3 w-full sm:w-auto shrink-0">
          <button 
            onClick={() => setShow(false)}
            className="flex-1 sm:flex-none px-5 py-2 rounded-md font-sans font-semibold text-sm text-slate-600 bg-slate-50 hover:bg-slate-100 transition-colors border border-slate-200"
          >
            Decline
          </button>
          <button 
            onClick={acceptCookies}
            className="flex-1 sm:flex-none px-6 py-2 rounded-md font-sans font-bold text-sm text-[#0B0F19] bg-[#38BDF8] hover:bg-[#38BDF8]/90 shadow-sm transition-all active:scale-95"
          >
            Accept Cookies
          </button>
        </div>

      </div>
    </div>
  );
}
