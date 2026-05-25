import { runNewsFetch } from '../../lib/rss/scraper';

async function main() {
  console.log('🚀 Starting manual news scrape...');
  const result = await runNewsFetch();
  console.log('✅ Scrape complete!', result);
  process.exit(0);
}

main().catch(err => {
  console.error('❌ Scrape failed:', err);
  process.exit(1);
});
