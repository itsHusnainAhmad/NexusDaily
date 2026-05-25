import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

export async function translateWithGemini(
  text: string,
  from: 'ur' | 'en',
  to: 'ur' | 'en'
): Promise<string> {
  const langNames = { ur: 'Urdu', en: 'English' };
  
  const prompt = `You are a professional Pakistani news translator.
Translate the following ${langNames[from]} text to ${langNames[to]}.
Requirements:
- Keep news terminology accurate
- Maintain formal news language style  
- For Urdu output: use standard Pakistani Urdu (not Indian Hindi)
- Return ONLY the translated text, no explanations

Text to translate:
${text}`;

  const result = await model.generateContent(prompt);
  return result.response.text().trim();
}

export async function summarizeWithGemini(
  text: string,
  language: 'ur' | 'en',
  maxSentences: number = 3
): Promise<string> {
  const langNames = { ur: 'Urdu', en: 'English' };
  
  const prompt = `Summarize this ${langNames[language]} news article in ${maxSentences} sentences.
Write the summary in ${langNames[language]}.
Return ONLY the summary, no other text.

Article:
${text}`;

  const result = await model.generateContent(prompt);
  return result.response.text().trim();
}
