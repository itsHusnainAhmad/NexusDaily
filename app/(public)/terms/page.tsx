import Link from 'next/link';

export default function TermsPage() {
  return (
    <div className="bg-[#F8FAFC] min-h-screen py-20" dir="ltr">
      <div className="max-w-4xl mx-auto px-6 bg-white p-10 shadow-sm border border-gray-100 rounded-sm">
        <h1 className="font-sans text-4xl font-black text-[#0F172A] mb-8 pb-4 border-b-2 border-[#0F172A]/10 text-center">Terms & Conditions</h1>
        
        <div className="space-y-8 font-sans text-base text-slate-700 leading-relaxed">
          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-4">Use of Service</h2>
            <p>
              By accessing the Nexus Daily website, you agree to use our platform solely for lawful and legitimate purposes. Any use of the platform that constitutes harassment, illegal activity, or system disruption may result in the immediate termination of your access and potential legal action.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-4">Intellectual Property Rights</h2>
            <p>
              All content published on this website—including articles, breaking news, images, videos, layouts, and logos—is the exclusive property of Nexus Daily. Unauthorized reproduction, redistribution, or publishing of any material without our explicit written consent is strictly prohibited.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-4">Accuracy of Content</h2>
            <p>
              While we make every effort to deliver reliable, accurate, and timely news, we do not warrant the absolute accuracy, completeness, or reliability of any information found on our platform. The reliance on and use of our news coverage is strictly at your own risk.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-4">Modifications</h2>
            <p>
              Nexus Daily reserves the right to modify these Terms and Conditions at any time without prior notice. Continued use of our website following any revisions signifies your acceptance of the updated terms.
            </p>
          </section>

          <section className="bg-slate-50 p-6 rounded-lg border-l-4 border-[#38BDF8]">
            <h2 className="text-lg font-bold text-slate-900 mb-3">Contact</h2>
            <p>
              For any legal inquiries or clarifications regarding our terms of service, please contact us at:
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
