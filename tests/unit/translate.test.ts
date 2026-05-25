import { translate, summarize } from '../../lib/ai/translate';

// Mock the AI functions to avoid hitting real APIs during unit tests
jest.mock('../../lib/ai/gemini', () => ({
  translateWithGemini: jest.fn().mockResolvedValue('Translated text'),
  summarizeWithGemini: jest.fn().mockResolvedValue('Summarized text'),
}));

jest.mock('../../lib/ai/groq', () => ({
  translateWithGroq: jest.fn().mockResolvedValue('Translated text (Groq)'),
  summarizeWithGroq: jest.fn().mockResolvedValue('Summarized text (Groq)'),
}));

describe('AI Translation and Summarization', () => {
  test('translate function should return expected structure', async () => {
    const result = await translate('Hello world', 'en', 'ur');
    expect(result).toHaveProperty('result');
    expect(result).toHaveProperty('provider');
  });

  test('summarize function should return string', async () => {
    const result = await summarize('Long article content...', 'en');
    expect(typeof result).toBe('string');
  });
});
