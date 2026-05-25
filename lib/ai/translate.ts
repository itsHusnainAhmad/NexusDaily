import { translateWithGemini, summarizeWithGemini } from './gemini';
import { translateWithGroq, summarizeWithGroq } from './groq';

export async function translate(
  text: string,
  from: 'ur' | 'en',
  to: 'ur' | 'en'
): Promise<{ result: string; provider: string }> {
  // Try Gemini first (higher quality)
  try {
    const result = await translateWithGemini(text, from, to);
    return { result, provider: 'gemini' };
  } catch (geminiError) {
    console.error('[Translate] Gemini failed, falling back to Groq:', geminiError);
    
    // Fallback to Groq
    try {
      const result = await translateWithGroq(text, from, to);
      return { result, provider: 'groq' };
    } catch (groqError) {
      console.error('[Translate] Groq also failed:', groqError);
      throw new Error('Translation failed: all AI providers unavailable');
    }
  }
}

export async function summarize(
  text: string,
  language: 'ur' | 'en'
): Promise<string> {
  try {
    return await summarizeWithGemini(text, language);
  } catch {
    return await summarizeWithGroq(text, language);
  }
}
