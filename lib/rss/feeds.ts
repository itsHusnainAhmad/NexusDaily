export interface RSSFeed {
  name: string;
  url: string;
  language: 'ur' | 'en';
  category: string;
}

export const RSS_FEEDS: RSSFeed[] = [
  {
    name: 'Dawn News',
    url: 'https://www.dawn.com/feeds/home',
    language: 'en',
    category: 'general'
  },
  {
    name: 'The News International',
    url: 'https://www.thenews.com.pk/rss/1/1',
    language: 'en',
    category: 'general'
  },
  {
    name: 'Geo News',
    url: 'https://www.geo.tv/rss/1',
    language: 'en',
    category: 'general'
  },
  {
    name: 'ARY News',
    url: 'https://arynews.tv/feed/',
    language: 'en',
    category: 'general'
  },
  {
    name: 'Dawn Sports',
    url: 'https://www.dawn.com/feeds/sports',
    language: 'en',
    category: 'sports'
  },
  {
    name: 'Dawn Business',
    url: 'https://www.dawn.com/feeds/business',
    language: 'en',
    category: 'business'
  },
];
