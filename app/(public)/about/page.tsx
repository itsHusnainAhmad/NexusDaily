import React from 'react';

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16" dir="ltr">
      <div className="text-center mb-12">
        <h1 className="font-sans text-4xl font-black text-gray-900 mb-6 border-b-4 border-[#38BDF8] inline-block pb-2">
          About Us
        </h1>
      </div>

      <div className="bg-white p-8 md:p-12 shadow-xl border-t-8 border-[#0F172A] rounded-lg">
        <div className="mb-10 text-center">
          <h2 className="font-sans text-3xl text-[#0F172A] font-bold mb-4">
            Nexus Media Group
          </h2>
          <p className="font-sans text-lg text-gray-600 italic">
            The Voice of Truth, Integrity, and Global Perspectives
          </p>
        </div>

        <div className="space-y-8 font-sans text-base leading-relaxed text-gray-800">
          <p className="text-center font-bold text-lg leading-relaxed text-slate-700">
            A trusted global news institution built on a legacy of investigative journalism and unbiased reporting.
          </p>

          <p>
            Nexus Daily, powered by the Nexus Media Group, is a premier international news organization dedicated to delivering accurate, comprehensive, and timely reporting from around the globe. What began as a traditional newsroom has evolved into a state-of-the-art digital media network covering world politics, economy, technology, science, sports, and lifestyle.
          </p>

          <p>
            Our core objective is to hold a mirror to society by providing investigative, high-quality, and completely independent journalism. With contributors in major capitals and a sophisticated distribution platform, Nexus Daily has established itself as an indispensable resource for readers seeking objective truth in an increasingly complex world.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12">
            <div className="bg-slate-50 p-6 rounded-lg border-l-4 border-[#38BDF8]">
              <h3 className="text-lg font-bold mb-4 text-[#0F172A]">Our Mission</h3>
              <p className="text-slate-600 text-sm">To empower global audiences with reliable, accurate, and completely unbiased information, fostering public dialogue and encouraging positive global change.</p>
            </div>
            <div className="bg-slate-50 p-6 rounded-lg border-l-4 border-[#38BDF8]">
              <h3 className="text-lg font-bold mb-4 text-[#0F172A]">Our Vision</h3>
              <p className="text-slate-600 text-sm">To lead the next era of digital journalism by integrating modern technology with classic editorial standards, ensuring a trustworthy space that global readers can rely on blindly.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
