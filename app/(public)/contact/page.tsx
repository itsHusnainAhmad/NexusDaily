'use client';
import React, { useState } from 'react';
import SocialIcons from '@/components/shared/SocialIcons';

export default function ContactPage() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get('name'),
      email: formData.get('email'),
      phone: formData.get('phone'),
      message: formData.get('message'),
    };

    try {
      const res = await fetch('/api/contacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        setSuccess(true);
        (e.target as HTMLFormElement).reset();
      } else {
        const errData = await res.json();
        setError(errData.error || 'There was an error sending your message.');
      }
    } catch (err) {
      setError('Unable to connect to the server.');
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="max-w-6xl mx-auto px-4 py-16" dir="ltr">
      <div className="text-center mb-12">
        <h1 className="font-sans text-4xl font-black text-gray-900 mb-6 border-b-4 border-[#38BDF8] inline-block pb-2">
          Contact Us
        </h1>
        <p className="font-sans text-lg text-gray-600 mt-4">
          Have any questions, suggestions, or feedback? Get in touch with our editorial and support teams.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* Contact Form */}
        <div className="bg-white p-8 shadow-lg border-t-4 border-[#0F172A] rounded-lg">
          <h2 className="font-sans text-2xl font-bold mb-8 text-gray-900">Send Us a Message</h2>
          {success ? (
            <div className="text-center p-8 bg-green-50 border border-green-200 rounded-lg">
              <span className="material-symbols-outlined text-7xl text-green-600 mb-4">check_circle</span>
              <h3 className="text-2xl font-sans mb-2 text-green-800 font-bold">Thank You!</h3>
              <p className="font-sans text-base text-green-700">Your message has been successfully received. Our team will get back to you shortly.</p>
              <button 
                onClick={() => setSuccess(false)}
                className="mt-6 font-sans text-[#38BDF8] hover:underline text-sm font-semibold"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-md mb-6 text-sm font-sans border-l-4 border-red-600">
                  {error}
                </div>
              )}
              <div>
                <label className="block font-sans text-sm font-medium text-gray-700 mb-2">Your Name <span className="text-red-500">*</span></label>
                <input required type="text" name="name" disabled={loading} className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#38BDF8] focus:border-transparent transition-all outline-none disabled:opacity-50" />
              </div>
              <div>
                <label className="block font-sans text-sm font-medium text-gray-700 mb-2">Phone Number (Optional)</label>
                <input type="tel" name="phone" disabled={loading} className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#38BDF8] focus:border-transparent transition-all outline-none disabled:opacity-50" />
              </div>
              <div>
                <label className="block font-sans text-sm font-medium text-gray-700 mb-2">Email Address (Optional)</label>
                <input type="email" name="email" disabled={loading} className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#38BDF8] focus:border-transparent transition-all outline-none disabled:opacity-50" />
              </div>
              <div>
                <label className="block font-sans text-sm font-medium text-gray-700 mb-2">Message <span className="text-red-500">*</span></label>
                <textarea required rows={5} name="message" disabled={loading} className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#38BDF8] focus:border-transparent transition-all outline-none resize-none disabled:opacity-50"></textarea>
              </div>
              <button disabled={loading} type="submit" className="w-full bg-[#0F172A] hover:bg-[#38BDF8] hover:text-[#0B0F19] text-white font-sans text-base font-bold py-4 rounded-md transition-all shadow-md flex justify-center items-center gap-2">
                {loading ? <span className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> : 'Send Message'}
              </button>
            </form>
          )}
        </div>

        {/* Info & Social */}
        <div className="flex flex-col gap-8">
          <div className="bg-white p-8 shadow-lg border-t-4 border-[#0F172A] rounded-lg">
            <h2 className="font-sans text-2xl font-bold mb-6 text-gray-900">Headquarters</h2>
            <div className="space-y-4 font-sans text-sm text-gray-700">
              <div className="flex items-start gap-4">
                <span className="text-[#38BDF8] mt-1 text-2xl">📍</span>
                <p>Sahiwal, Pakistan</p>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-[#38BDF8] text-2xl">📞</span>
                <p>03446672065</p>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-[#38BDF8] text-2xl">✉️</span>
                <p>ha2506267@gmail.com</p>
              </div>
            </div>
          </div>

          <div className="bg-[#0B0F19] p-8 shadow-lg border-t-4 border-[#0F172A] rounded-lg text-white">
            <h2 className="font-sans text-2xl font-bold mb-6">Connect Socially</h2>
            <div className="flex justify-center bg-white/5 p-6 rounded-md">
              <SocialIcons variant="contact" iconClassName="w-10 h-10" className="flex-wrap justify-center gap-6" />
            </div>
            <p className="font-sans text-center mt-6 text-white/50 text-xs">
              Follow our official social accounts for real-time news alerts and video highlights.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
