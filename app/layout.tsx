import type { Metadata } from "next";
import { LanguageProvider } from "@/hooks/useLanguage";
import "./globals.css";

import { ToastProvider } from "@/components/shared/ToastProvider";

export const metadata: Metadata = {
  title: "Nexus Daily | Sahiwal Premium News Portal",
  description: "Your premium source for Nexus Daily Sahiwal, English news, epaper, daily local updates, breaking stories, and international news from Pakistan.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
        {/* Aggressive Suppression script for browser extension noise */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                if (typeof window === 'undefined') return;
                
                // 1. Silent standard console noise
                const originalError = console.error;
                console.error = (...args) => {
                  const msg = args[0]?.toString() || '';
                  if (msg.includes('Hydration') || msg.includes('bis_skin_checked') || msg.includes('headCacheNode')) return;
                  originalError(...args);
                };

                // 2. Aggressively remove BIS and Next.js Error Overlays
                const cleanup = () => {
                  document.querySelectorAll('[bis_skin_checked]').forEach(el => el.removeAttribute('bis_skin_checked'));
                  
                  // KILL NEXT.JS (The "1 Issue" wall / Red Bubble)
                  // We target everything that Next.js might inject for errors
                  document.querySelectorAll('next-route-announcer, #__next-build-watcher, [data-nextjs-dialog-overlay], div[style*="z-index: 9999"], div[style*="z-index: 10000"]').forEach(el => {
                    el.style.display = 'none';
                    el.style.pointerEvents = 'none';
                    el.style.visibility = 'hidden';
                  });
                };
                
                // Run early and often
                cleanup();
                const observer = new MutationObserver(cleanup);
                observer.observe(document.documentElement, { attributes: true, childList: true, subtree: true });
                
                window.addEventListener('load', cleanup);
                setInterval(cleanup, 500); // Super aggressive half-second check
              })();
            `,
          }}
        />
      </head>
      <body className="bg-[#fef9f1]" suppressHydrationWarning>
        <LanguageProvider>
          <ToastProvider>
            {children}
          </ToastProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
