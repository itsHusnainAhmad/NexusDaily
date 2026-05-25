import { NextRequest, NextResponse } from 'next/server';
import { runNewsFetch } from '@/lib/rss/scraper';
import { rateLimit } from '@/lib/utils/rate-limit';

export async function GET(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for') ?? 'cron';
  const { success } = await rateLimit(`cron_${ip}`, 10, 3600); // 10 runs per hour max
  
  if (!success) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  const authHeader = request.headers.get('authorization');
  const expectedSecret = `Bearer ${process.env.CRON_SECRET}`;
  
  if (authHeader !== expectedSecret) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const result = await runNewsFetch();
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    console.error('[Cron] Fatal error:', error);
    return NextResponse.json({ error: 'News fetch failed' }, { status: 500 });
  }
}
