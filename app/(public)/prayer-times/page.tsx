import React from 'react';

export const metadata = {
  title: 'Prayer Times - Sahiwal | Nexus Daily',
  description: 'Get the latest and accurate daily prayer times for Sahiwal, Pakistan on Nexus Daily.',
};

async function getPrayerTimes() {
  try {
    const res = await fetch('https://api.aladhan.com/v1/timingsByCity?city=Sahiwal&country=Pakistan&method=1', {
      next: { revalidate: 3600 } // Cache for 1 hour
    });
    const json = await res.json();
    return json.data?.timings || null;
  } catch (error) {
    return null;
  }
}

function format12h(time24: string) {
  if (!time24) return '--:--';
  const [hours, minutes] = time24.split(':');
  let h = parseInt(hours);
  const m = minutes;
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${m} ${ampm}`;
}

export default async function PrayerTimesPage() {
  const timings = await getPrayerTimes();
  
  const prayers = timings ? [
    { label: 'Fajr', time: timings.Fajr, icon: 'wb_twilight' },
    { label: 'Sunrise', time: timings.Sunrise, icon: 'routine' },
    { label: 'Dhuhr', time: timings.Dhuhr, icon: 'light_mode' },
    { label: 'Asr', time: timings.Asr, icon: 'brightness_5' },
    { label: 'Maghrib', time: timings.Maghrib, icon: 'nights_stay' },
    { label: 'Isha', time: timings.Isha, icon: 'bedtime' },
  ] : [];

  return (
    <div className="min-h-[60vh] bg-gray-50 py-12 px-4" dir="ltr">
      <div className="max-w-[800px] mx-auto">
        <div className="text-center mb-10">
          <span className="material-symbols-outlined text-[#FF6900] text-6xl mb-4">mosque</span>
          <h1 className="font-english text-4xl md:text-5xl text-[#FF6900] mb-4">Prayer Times</h1>
          <p className="font-english text-xl text-gray-600">Accurate today's prayer times for Sahiwal, Pakistan</p>
        </div>

        {timings ? (
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
            <div className="bg-[#FF6900] text-white p-6 text-center shadow-inner">
              <p className="font-english tracking-widest text-lg font-black bg-black/20 inline-block px-4 py-1 rounded">
                {new Date().toLocaleDateString('en-PK', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Karachi' })}
              </p>
            </div>
            <div className="p-6 md:p-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {prayers.map((prayer) => (
                  <div key={prayer.label} className="bg-gray-50 border border-gray-100 rounded-lg p-6 text-center hover:shadow-md transition-shadow group">
                    <span className="material-symbols-outlined text-4xl text-gray-400 group-hover:text-[#ebb314] transition-colors mb-3">
                      {prayer.icon}
                    </span>
                    <h3 className="font-english text-2xl text-gray-800 mb-2">{prayer.label}</h3>
                    <div className="font-english font-black text-2xl text-[#FF6900] bg-white border border-gray-200 py-2 rounded shadow-sm">
                      {format12h(prayer.time)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center bg-white p-10 rounded-xl shadow-lg border border-gray-100">
             <span className="material-symbols-outlined text-gray-400 text-5xl mb-4">cloud_off</span>
             <h2 className="font-english text-2xl text-red-600">Could not load prayer times at this moment</h2>
             <p className="font-english text-gray-500 mt-2">Please try again later.</p>
          </div>
        )}
      </div>
    </div>
  );
}

