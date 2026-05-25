import { NextRequest, NextResponse } from 'next/server';
import { summarize } from '@/lib/ai/translate';
import { rateLimit } from '@/lib/utils/rate-limit';

export async function POST(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for') ?? 'unknown';
  const { success } = await rateLimit(`sum_${ip}`, 10, 60);
  
  if (!success) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  try {
    const { text, language } = await request.json();
    if (!text) return NextResponse.json({ error: 'Text is required' }, { status: 400 });
    
    const result = await summarize(text, language || 'ur');
    return NextResponse.json({ result });
  } catch (error) {
    console.error('[API/summarize]', error);
    return NextResponse.json({ error: 'Summarization failed' }, { status: 500 });
  }
}
