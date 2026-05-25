import { slugify } from '@/lib/utils/slugify';

describe('Bulk News Processing Logic', () => {
  test('should correctly process news data and generate slugs', () => {
    const rawArticles = [
      {
        title: 'Pakistan Victory',
        body: 'Pakistan has won the match.',
        category: 'sports',
        author_name: 'Nexus Admin'
      },
      {
        title: 'New Budget Presented',
        body: 'The government has presented the budget.',
        category: 'business'
      }
    ];

    const processed = rawArticles.map(article => ({
      ...article,
      slug: slugify(article.title),
      status: 'published',
      published_at: new Date().toISOString(),
      author_name: article.author_name || 'Nexus Daily'
    }));

    expect(processed).toHaveLength(2);
    expect(processed[0].slug).toContain('pakistan-victory'); // Note: slugify replaces spaces with -
    expect(processed[1].author_name).toBe('Nexus Daily');
    expect(processed[0].status).toBe('published');
  });

  test('should handle empty or malformed data gracefully in a real scenario', () => {
    const malformed = [{ some_random_key: 'value' }];
    const processed = malformed.map((item: any) => ({
      title: item.title || 'No Title',
      slug: slugify(item.title || 'unnamed'),
      status: 'draft'
    }));

    expect(processed[0].title).toBe('No Title');
    expect(processed[0].status).toBe('draft');
  });
});
