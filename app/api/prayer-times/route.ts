import { NextResponse } from 'next/server';

// Aladhan.com API — free, no key required
// Method 1 = Standard for Pakistan (University of Islamic Sciences)
const BASE = 'https://api.aladhan.com/v1/timingsByCity';

export async function GET() {
  try {
    const today = new Date();
    const dd = String(today.getDate()).padStart(2, '0');
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const yyyy = today.getFullYear();
    const dateStr = `${dd}-${mm}-${yyyy}`;

    const url = `${BASE}/${dateStr}?city=Sahiwal&country=Pakistan&method=1`;
    const res = await fetch(url, { next: { revalidate: 43200 } }); // cache 12h
    if (!res.ok) throw new Error(`Aladhan API error: ${res.status}`);

    const json = await res.json();
    const t = json.data.timings;

    const times = [
      { label: 'Fajr',    time: t.Fajr   || '' },
      { label: 'Sunrise', time: t.Sunrise || '' },
      { label: 'Dhuhr',   time: t.Dhuhr  || '' },
      { label: 'Asr',     time: t.Asr    || '' },
      { label: 'Maghrib', time: t.Maghrib || '' },
      { label: 'Isha',    time: t.Isha   || '' },
    ];

    return NextResponse.json({ times, city: 'Sahiwal', date: dateStr });
  } catch (err) {
    console.error('[Prayer Times]', err);
    // Hardcoded Sahiwal fallback
    return NextResponse.json({
      times: [
        { label: 'Fajr',    time: '04:41' },
        { label: 'Sunrise', time: '05:58' },
        { label: 'Dhuhr',   time: '12:22' },
        { label: 'Asr',     time: '03:45' },
        { label: 'Maghrib', time: '06:35' },
        { label: 'Isha',    time: '07:58' },
      ],
      city: 'Sahiwal',
      date: '',
      fallback: true,
    });
  }
}
