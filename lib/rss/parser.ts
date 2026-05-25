import Parser from 'rss-parser';

const parser = new Parser({
  timeout: 10000,
  headers: { 'User-Agent': 'NexusDaily/1.0' }
});

export async function parseFeed(url: string) {
  try {
    const feed = await parser.parseURL(url);
    return feed.items.map(item => ({
      title: item.title || '',
      link: item.link || '',
      content: item.contentSnippet || item.content || item.summary || '',
      pubDate: item.pubDate,
    }));
  } catch (error) {
    console.error(`[Parser] Failed to parse ${url}:`, error);
    return [];
  }
}
