import Link from 'next/link';

export default function PrivacyPage() {
  return (
    <div className="bg-[#F8FAFC] min-h-screen py-20" dir="ltr">
      <div className="max-w-4xl mx-auto px-6 bg-white p-10 shadow-sm border border-gray-100 rounded-sm">
        <h1 className="font-sans text-4xl font-black text-[#0F172A] mb-8 pb-4 border-b-2 border-[#0F172A]/10 text-center">Privacy Policy</h1>
        
        <div className="space-y-8 font-sans text-base text-slate-700 leading-relaxed">
          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-4">Introduction</h2>
            <p>
              Nexus Daily respects your privacy and is committed to protecting your personal data. This privacy policy explains how we collect, use, and safeguard your information when you visit our website. By using our website, you consent to the terms of this policy.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-4">Information Collection</h2>
            <p>
              When you subscribe to our news notifications, register an account, or contact us directly, we may collect information including your name, email address, phone number, and location. This data is utilized solely to deliver breaking news updates and improve your reading experience.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-4">Cookies</h2>
            <p>
              Our website uses cookies to enhance your browsing experience. Cookies are small files stored on your device that help us analyze web traffic and customize your preferences. You can manage or disable cookies through your browser settings.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-4">Third-Party Links</h2>
            <p>
              Our website may contain advertisements or links to external websites. We do not control and are not responsible for the privacy practices of these third-party platforms. We encourage you to review their privacy policies before providing any personal information.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-4">Data Protection</h2>
            <p>
              We implement industry-standard security measures to protect your personal data from unauthorized access, disclosure, or alteration. We do not sell, trade, or rent your personal information to third parties.
            </p>
          </section>

          <section className="bg-slate-50 p-6 rounded-lg border-l-4 border-[#38BDF8]">
            <h2 className="text-lg font-bold text-slate-900 mb-3">Contact Us</h2>
            <p>
              If you have any questions or concerns regarding this Privacy Policy, please contact our support team at:
              <br />
              <strong className="text-[#38BDF8] font-semibold">ha2506267@gmail.com</strong>
            </p>
          </section>
        </div>

        <div className="mt-12 pt-8 border-t border-gray-100 text-center">
          <Link href="/" className="inline-block bg-[#0F172A] hover:bg-[#38BDF8] hover:text-[#0B0F19] text-white px-8 py-3 rounded-sm font-bold text-sm transition-all">
            Back to Homepage
          </Link>
        </div>
      </div>
    </div>
  );
}
