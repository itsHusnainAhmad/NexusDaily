import Groq from 'groq-sdk';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function translateWithGroq(
  text: string,
  from: 'ur' | 'en',
  to: 'ur' | 'en'
): Promise<string> {
  const langNames = { ur: 'Urdu', en: 'English' };
  
  const completion = await groq.chat.completions.create({
    model: 'llama-3.1-8b-instant',
    messages: [
      {
        role: 'system',
        content: `You are a professional Pakistani news translator. 
Translate accurately. Return ONLY the translation, no explanations.`
      },
      {
        role: 'user',
        content: `Translate from ${langNames[from]} to ${langNames[to]}:\n\n${text}`
      }
    ],
    max_tokens: 2000,
    temperature: 0.3,
  });
  
  return completion.choices[0].message.content?.trim() ?? '';
}

export async function summarizeWithGroq(
  text: string,
  language: 'ur' | 'en'
): Promise<string> {
  const langNames = { ur: 'Urdu', en: 'English' };
  
  const completion = await groq.chat.completions.create({
    model: 'llama-3.1-8b-instant',
    messages: [
      {
        role: 'system',
        content: `Summarize news articles in 2-3 sentences in ${langNames[language]}. Return only the summary.`
      },
      { role: 'user', content: text }
    ],
    max_tokens: 300,
    temperature: 0.3,
  });
  
  return completion.choices[0].message.content?.trim() ?? '';
}
