import { NextRequest, NextResponse } from 'next/server';
import { translate } from '@/lib/ai/translate';
import { rateLimit } from '@/lib/utils/rate-limit';

export async function POST(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for') ?? 'unknown';
  const { success } = await rateLimit(ip, 10, 60);
  
  if (!success) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  try {
    const { text, from, to } = await request.json();
    const { result, provider } = await translate(text, from, to);
    return NextResponse.json({ result, provider });
  } catch (error) {
    return NextResponse.json({ error: 'Translation failed' }, { status: 500 });
  }
}
