'use client';
import { useState } from 'react';
import Image from 'next/image';

export default function SubscribePage() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    const formData = new FormData(e.currentTarget);
    const topics = Array.from(formData.keys()).filter(k => k.startsWith('topic_')).map(k => k.replace('topic_', ''));
    
    const data = {
      name: formData.get('name'),
      phone: formData.get('phone'),
      cnic: formData.get('cnic'),
      city: formData.get('city'),
      topics: topics,
    };

    try {
      const res = await fetch('/api/subscribers', {
        method: 'POST',
        body: JSON.stringify(data),
        headers: { 'Content-Type': 'application/json' },
      });

      const result = await res.json();
      setLoading(false);
      
      if (res.ok) setSuccess(true);
      else setError(result.error || 'A problem occurred during registration. Please try again.');
    } catch (err) {
      setLoading(false);
      setError('Could not connect to server. Please check your internet connection.');
    }
  };

  return (
    <div className="flex-grow pb-16 px-4 max-w-4xl mx-auto w-full pt-16" dir="ltr">
      {/* Hero Section */}
      <section className="text-center mb-12">
        <div className="flex justify-center mb-6">
          <div className="relative w-48 h-48 bg-[#f2ede5] rounded-full flex items-center justify-center overflow-hidden shadow-inner border border-[#1d1c17]/10">
            <Image 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDM2BOkNUpBWWDeFcERezOswiRaaiEE0dC-84Wl1uME2azx31h6jVDO5FGx9Asr9QCqu9UI_o_YPMQf9QBiaekqHWP0LXZ5N73VSfhGSEGVpOYpQpqLZWxQyHZf9ZtnRAKyz276GNK6wguP38pl-Ij6p2-3WY2gnGjyUt57NirvWC2eN-0qsLKM0IbB04MICTvFUry6UJDhH0J9Mp_bOngVAxMSchqGBRff4zDXWAKBVSIfYzBYJ_fmnsWmaztmXWjZ5CE5zRO9L93m"
              alt="Newspaper and Phone Illustration"
              fill
              sizes="(max-width: 768px) 192px, 192px"
              className="object-cover opacity-90 grayscale-[50%]"
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="bg-[#FF6900]/90 p-4 rounded-xl flex items-center gap-4 text-white shadow-lg backdrop-blur-sm">
                <span className="material-symbols-outlined text-4xl">newspaper</span>
                <span className="material-symbols-outlined text-4xl">smartphone</span>
              </div>
            </div>
          </div>
        </div>
        <h2 className="font-english text-4xl sm:text-5xl text-[#D35400] font-black mb-4">Subscribe to Nexus Daily</h2>
        <p className="font-english text-lg text-[#5a403c] max-w-lg mx-auto">Get daily breaking news alerts directly on your WhatsApp. Fill out the simple registration form below.</p>
      </section>

      {/* Registration Form */}
      <div className="bg-[#f8f3eb] p-8 sm:p-12 rounded-sm shadow-sm border border-[#e3beb8]/30">
        {success ? (
          <div className="text-center p-8">
            <span className="material-symbols-outlined text-8xl text-green-600 mb-6">check_circle</span>
            <h2 className="text-4xl font-english mb-4 text-[#1d1c17] font-bold">
              Subscription Confirmed!
            </h2>
            <p className="font-english text-xl text-[#5a403c]">
              Welcome to Nexus Daily. You will start receiving breaking news updates on WhatsApp shortly.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-8">
            {error && (
              <div className="bg-red-50 text-red-600 p-6 rounded-sm mb-8 text-lg font-english border-l-4 border-red-600">
                {error}
              </div>
            )}

            {/* Step 1: Name */}
            <div className="space-y-2">
              <label htmlFor="full-name" className="font-english text-lg block font-bold text-[#D35400]">Full Name</label>
              <input 
                required
                id="full-name" 
                name="name" 
                placeholder="Enter your full name" 
                type="text"
                className="w-full bg-[#ece8e0] border-0 h-14 px-6 text-lg font-english focus:ring-4 focus:ring-[#FF6900]/20 rounded-sm placeholder:text-[#5a403c]/40 outline-none transition-shadow" 
              />
            </div>

            {/* Step 2: Email */}
            <div className="space-y-2">
              <label htmlFor="email" className="font-english text-lg block font-bold text-[#D35400]">Email Address (Optional)</label>
              <input 
                id="email" 
                name="email" 
                placeholder="you@example.com" 
                type="email"
                className="w-full bg-[#ece8e0] border-0 h-14 px-6 text-lg font-english focus:ring-4 focus:ring-[#FF6900]/20 rounded-sm placeholder:text-[#5a403c]/40 outline-none transition-shadow" 
              />
            </div>

            {/* Step 3: WhatsApp */}
            <div className="space-y-2">
              <label htmlFor="whatsapp" className="font-english text-lg block font-bold text-[#D35400]">WhatsApp Number</label>
              <div className="flex items-center gap-2">
                <span className="bg-[#e7e2da] h-14 flex items-center px-4 rounded-sm font-bold text-lg text-[#5a403c]">+92</span>
                <input 
                  required
                  id="whatsapp" 
                  name="phone" 
                  placeholder="300 1234567" 
                  type="tel"
                  className="w-full bg-[#ece8e0] border-0 h-14 px-6 text-lg font-english focus:ring-4 focus:ring-[#FF6900]/20 rounded-sm placeholder:text-[#5a403c]/40 outline-none transition-shadow" 
                />
              </div>
            </div>

            {/* Step 4: CNIC */}
            <div className="space-y-2">
              <label htmlFor="cnic" className="font-english text-lg block font-bold text-[#D35400]">National ID (Optional)</label>
              <input 
                id="cnic" 
                name="cnic" 
                placeholder="12345-1234567-1" 
                type="text"
                className="w-full bg-[#ece8e0] border-0 h-14 px-6 text-lg font-english focus:ring-4 focus:ring-[#FF6900]/20 rounded-sm placeholder:text-[#5a403c]/40 outline-none transition-shadow" 
              />
            </div>

            {/* Step 5: City */}
            <div className="space-y-2">
              <label htmlFor="city" className="font-english text-lg block font-bold text-[#D35400]">City</label>
              <input 
                id="city" 
                name="city"
                required
                placeholder="Enter your city name"
                className="w-full bg-[#ece8e0] border-0 h-14 px-6 text-lg font-english focus:ring-4 focus:ring-[#FF6900]/20 rounded-sm placeholder:text-[#5a403c]/40 outline-none transition-shadow"
              />
            </div>

            {/* Step 6: Interests */}
            <div className="space-y-4">
              <label className="font-english text-lg block font-bold text-[#D35400]">Select Categories You Prefer</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { id: 'politics', label: 'Politics' },
                  { id: 'sports', label: 'Sports' },
                  { id: 'business', label: 'Business' },
                  { id: 'entertainment', label: 'Entertainment' },
                  { id: 'health', label: 'Health' }
                ].map(({ id, label }) => (
                  <label key={id} className="flex items-center gap-4 p-4 bg-[#e7e2da] rounded-sm cursor-pointer hover:bg-[#FF6900]/5 transition-colors group">
                    <input 
                      name={`topic_${id}`} 
                      type="checkbox" 
                      value={id}
                      className="w-6 h-6 rounded-sm accent-[#FF6900] cursor-pointer" 
                    />
                    <span className="font-english text-lg">{label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <button 
                type="submit"
                disabled={loading}
                className="w-full bg-[#FF6900] text-white font-english text-xl font-bold py-4 rounded-sm shadow-lg hover:bg-[#D35400] transition-all active:scale-95 flex items-center justify-center group"
              >
                {loading ? (
                  <span className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <span>Register Now</span>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

