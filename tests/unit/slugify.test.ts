import { slugify } from '../../lib/utils/slugify';

describe('Slugify Utility', () => {
  test('slugify should format text correctly', () => {
    const title = 'Pakistan Cricket Win 2025!';
    const slug = slugify(title);
    expect(slug).toContain('pakistan-cricket-win-2025');
    expect(slug.split('-').length).toBe(5); // title + timestamp
  });
});
