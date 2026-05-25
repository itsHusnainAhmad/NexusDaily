import Header from '@/components/shared/Header';
import Footer from '@/components/shared/Footer';
import CookieConsent from '@/components/shared/CookieConsent';
import BreakingTicker from '@/components/shared/BreakingTicker';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Header />
      <main className="w-full">
        <BreakingTicker />
        {children}
      </main>
      <Footer />
      <CookieConsent />
    </>
  );
}
