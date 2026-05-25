import { NextResponse } from 'next/server';

// YouTube Channel ID
const CHANNEL_ID = 'UCTboVkhPtDpwn46M1SchtiA';
const RSS_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;

export interface YouTubeVideo {
  id: string;       // video ID e.g. "abc123"
  title: string;
  thumbnail: string;
  published: string;
  url: string;
}

export async function GET() {
  try {
    const res = await fetch(RSS_URL, {
      next: { revalidate: 3600 }, // Cache for 1 hour — refresh daily auto
    });

    if (!res.ok) throw new Error(`RSS fetch failed: ${res.status}`);

    const xml = await res.text();

    // Parse the RSS XML manually (lightweight approach, no lib needed)
    const entries = xml.match(/<entry>([\s\S]*?)<\/entry>/g) || [];

    const videos: YouTubeVideo[] = entries.slice(0, 12).map((entry) => {
      const getId = (tag: string) => {
        const m = entry.match(new RegExp(`<${tag}[^>]*>([^<]+)<\/${tag}>`));
        return m ? m[1].trim() : '';
      };
      const getAttr = (tag: string, attr: string) => {
        const m = entry.match(new RegExp(`<${tag}[^>]*${attr}="([^"]+)"`));
        return m ? m[1] : '';
      };

      const videoId = getAttr('yt:videoId', '').length
        ? getAttr('yt:videoId', '')
        : (entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/) || [])[1] || '';

      // yt:videoId tag
      const vidId = (entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/) || [])[1]?.trim() || '';

      return {
        id: vidId,
        title: getId('title'),
        thumbnail: `https://img.youtube.com/vi/${vidId}/mqdefault.jpg`,
        published: getId('published'),
        url: `https://www.youtube.com/watch?v=${vidId}`,
      };
    }).filter(v => v.id);

    if (videos.length === 0) {
      return NextResponse.json({ videos: [] });
    }

    return NextResponse.json({ videos });
  } catch (err) {
    console.error('[YouTube RSS error]', err);
    return NextResponse.json({ videos: [] });
  }
}
