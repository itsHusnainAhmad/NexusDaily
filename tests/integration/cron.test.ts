import { runNewsFetch } from '../../lib/rss/scraper';

// Mock dependencies
jest.mock('../../lib/supabase/admin', () => ({
  createClient: jest.fn().mockReturnValue({
    from: jest.fn().mockReturnThis(),
    select: jest.fn().mockReturnThis(),
    eq: jest.fn().mockReturnThis(),
    single: jest.fn().mockResolvedValue({ data: null }),
    insert: jest.fn().mockResolvedValue({ error: null }),
  }),
}));

jest.mock('../../lib/rss/parser', () => ({
  parseFeed: jest.fn().mockResolvedValue([
    { title: 'Test Article', link: 'http://test.com', content: 'Test content of sufficient length for the scraper to pick it up and not skip it.' }
  ]),
}));

jest.mock('../../lib/ai/translate', () => ({
  translate: jest.fn().mockResolvedValue({ result: 'Translated', provider: 'test' }),
  summarize: jest.fn().mockResolvedValue('Summarized'),
}));

describe('Cron Job Integration', () => {
  test('runNewsFetch executes without throwing', async () => {
    const result = await runNewsFetch();
    expect(result).toHaveProperty('fetched');
    expect(result).toHaveProperty('saved');
    expect(result).toHaveProperty('errors');
  });
});
